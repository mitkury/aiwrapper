//! GPT-Live has a continuous media timeline. Delegated Responses run independently.
use super::*;
use tokio::time::Instant;

pub(super) const ENDPOINT: &str = "wss://api.openai.com/v1/live/sessions";

pub(super) fn matches(model: &str) -> bool {
    matches!(model, "gpt-live-1" | "gpt-live-1.1" | "gpt-live-1.2")
}

#[derive(Clone, Copy, PartialEq)]
pub(super) enum Media {
    Pcm,
    WebRtc,
}

pub(super) fn setup(config: &LiveConfig, media: Media) -> Result<Value> {
    let mut session = json!(config.settings);
    for option in [
        "/audio",
        "/audio/output",
        "/delegation",
        "/delegation/responses",
    ] {
        if session
            .pointer(option)
            .is_some_and(|v| !v.is_object() && !v.is_null())
        {
            return Err(Error::Invalid(format!(
                "GPT-Live {option} must be an object"
            )));
        }
    }
    session["model"] = json!(config.model);
    session["instructions"] = json!(config.instructions);
    session["audio"]["output"]["voice"] = json!(config.voice);
    if media == Media::Pcm {
        session["audio"]["format"] = json!({"type":"audio/pcm","rate":24000});
    } else {
        if !session["audio"]["format"].is_null() {
            return Err(Error::Invalid(
                "WebRTC negotiates the audio format via SDP".into(),
            ));
        }
        // Browser media only. Commands, tools and events belong to the host.
        session["client"] = json!({"data_channel":{
            "allowed_client_events":[], "allowed_server_events":[]
        }});
    }
    if !config.tools.is_empty() {
        if config.tools.iter().any(|t| t.silent) {
            return Err(Error::Unsupported("GPT-Live manages silence itself".into()));
        }
        let delegation = &mut session["delegation"];
        if !delegation["type"].is_null() && delegation["type"] != "responses" {
            return Err(Error::Invalid(
                "GPT-Live tools require Responses delegation".into(),
            ));
        }
        delegation["type"] = json!("responses");
        let backend = &mut delegation["responses"];
        if backend["model"].is_null() {
            backend["model"] = json!("gpt-6-luna");
        }
        backend["tools"] = config.function_tools();
    }
    Ok(json!({"type":"session.start","session":session}))
}

// Retry only attachment to the existing session, never the paid POST.
pub(super) async fn attach(
    transport: &dyn LiveTransport,
    url: &str,
    headers: &BTreeMap<String, String>,
) -> Result<LiveSocket> {
    for delay in [100, 250, 500] {
        match transport.connect(url.to_owned(), headers.clone()).await {
            Err(Error::Http {
                status: 502..=504, ..
            }) => tokio::time::sleep(Duration::from_millis(delay)).await,
            result => return result,
        }
    }
    transport.connect(url.to_owned(), headers.clone()).await
}

// Reject unusable tracks before creating a billable session. Check that the
// H.264 payload is actually offered by the video section that declares it.
fn validate_offer(offer: &str) -> Result<()> {
    let mut sections = offer.split("\nm=");
    let default_direction = sections.next().and_then(direction).unwrap_or("a=sendrecv");
    let mut audio = false;
    let mut video = false;
    for section in sections {
        let mut lines = section.lines();
        let mut media = lines.next().unwrap_or_default().split_ascii_whitespace();
        let kind = media.next();
        if matches!(media.next(), None | Some("0")) {
            continue;
        }
        let direction = direction(section).unwrap_or(default_direction);
        match kind {
            Some("audio") if direction == "a=sendrecv" => audio = true,
            Some("video") if matches!(direction, "a=sendonly" | "a=sendrecv") => {
                // Skip the transport, then match H.264 against advertised payload IDs.
                let payloads = media.skip(1);
                video |= lines
                    .filter_map(h264_payload)
                    .any(|id| payloads.clone().any(|p| p == id));
            }
            _ => {}
        }
    }
    if !audio {
        return Err(Error::Invalid(
            "GPT-Live requires two-way audio in the offer".into(),
        ));
    }
    if !video {
        return Err(Error::Invalid(
            "GPT-Live requires an H.264 video sender in the offer".into(),
        ));
    }
    Ok(())
}

fn h264_payload(line: &str) -> Option<&str> {
    let mut fields = line.strip_prefix("a=rtpmap:")?.split_ascii_whitespace();
    let id = fields.next()?;
    fields
        .next()?
        .eq_ignore_ascii_case("H264/90000")
        .then_some(id)
}

fn direction(section: &str) -> Option<&str> {
    section.trim_end().lines().find(|line| {
        matches!(
            *line,
            "a=sendrecv" | "a=sendonly" | "a=recvonly" | "a=inactive"
        )
    })
}

pub(super) async fn negotiate(
    url: &mut reqwest::Url,
    headers: &BTreeMap<String, String>,
    session: &Value,
    offer: &str,
) -> Result<String> {
    validate_offer(offer)?;
    let mut endpoint = url.clone();
    endpoint
        .set_scheme(if url.scheme() == "wss" {
            "https"
        } else {
            "http"
        })
        .map_err(|_| Error::Invalid("invalid Live URL".into()))?;
    let mut request = reqwest::Client::new().post(endpoint);
    for (key, value) in headers {
        request = request.header(key, value);
    }
    let response = request
        .header("content-type", "application/json")
        .body(json!({"session":session,"transport":{"type":"webrtc","sdp":offer}}).to_string())
        .send()
        .await?;
    let status = response.status();
    let body = response.text().await?;
    if !status.is_success() {
        return Err(Error::Http {
            status: status.as_u16(),
            body,
        });
    }
    let result: Value = serde_json::from_str(&body)?;
    let id = result["session"]["id"]
        .as_str()
        .filter(|s| !s.is_empty())
        .ok_or_else(|| Error::Protocol("missing Live session ID".into()))?;
    let answer = result["transport"]["sdp"]
        .as_str()
        .filter(|s| !s.is_empty())
        .ok_or_else(|| Error::Protocol("missing WebRTC answer".into()))?;
    url.path_segments_mut()
        .map_err(|_| Error::Invalid("invalid Live path".into()))?
        .pop_if_empty()
        .push(id)
        .push("attach");
    Ok(answer.into())
}

// No item IDs or turn-final events. Use media time for gaps and a wall-clock
// deadline for the final fragment, even if the audio stream keeps sending silence.
const GAP: Duration = Duration::from_millis(1000);
#[derive(Default)]
pub(super) struct Captions {
    input: Option<Fragment>,
    output: Option<Fragment>,
    sequence: u64,
}
struct Fragment {
    id: String,
    end_ms: Option<u64>,
    deadline: Instant,
}

impl Captions {
    fn speaker(&mut self, input: bool) -> &mut Option<Fragment> {
        if input {
            &mut self.input
        } else {
            &mut self.output
        }
    }

    pub(super) fn deadline(&self) -> Option<Instant> {
        self.input
            .iter()
            .chain(&self.output)
            .map(|c| c.deadline)
            .min()
    }
}

impl LiveState {
    fn finish_caption(&mut self, input: bool) {
        if let Some(fragment) = self.captions.speaker(input).take() {
            self.events.push_back(LiveEvent::Transcript {
                input,
                text: String::new(),
                final_result: true,
                id: Some(fragment.id),
                text_output: false,
            });
            if !input {
                self.events.push_back(LiveEvent::ResponseEnded);
            }
        }
    }

    pub(super) fn flush_captions(&mut self, all: bool) {
        let now = Instant::now();
        for input in [true, false] {
            if all
                || self
                    .captions
                    .speaker(input)
                    .as_ref()
                    .is_some_and(|c| c.deadline <= now)
            {
                self.finish_caption(input);
            }
        }
    }

    fn caption(&mut self, input: bool, value: &Value) {
        let Some(delta) = value["delta"].as_str().filter(|s| !s.is_empty()) else {
            return;
        };
        if let (Some(end), Some(start)) = (
            self.captions.speaker(input).as_ref().and_then(|c| c.end_ms),
            value["start_ms"].as_u64(),
        ) && Duration::from_millis(start.saturating_sub(end)) >= GAP
        {
            self.finish_caption(input);
        }
        let deadline = Instant::now() + GAP;
        let end_ms = value["end_ms"].as_u64();
        let id = if let Some(current) = self.captions.speaker(input) {
            current.deadline = deadline;
            current.end_ms = end_ms;
            current.id.clone()
        } else {
            self.captions.sequence += 1;
            let id = format!("live-{}", self.captions.sequence);
            self.events.push_back(if input {
                LiveEvent::SpeechStarted {
                    id: Some(id.clone()),
                }
            } else {
                LiveEvent::ResponseStarted
            });
            *self.captions.speaker(input) = Some(Fragment {
                id: id.clone(),
                end_ms,
                deadline,
            });
            id
        };
        self.events.push_back(LiveEvent::Transcript {
            input,
            text: delta.into(),
            final_result: false,
            id: Some(id),
            text_output: false,
        });
    }

    pub(super) fn gpt_event(&mut self, value: Value, media: Media) -> Result<()> {
        match value["type"].as_str().unwrap_or_default() {
            "session.input_transcript.delta" => self.caption(true, &value),
            "session.output_transcript.delta" => self.caption(false, &value),
            "session.output_audio.delta" if media == Media::Pcm => {
                let data = value["delta"]
                    .as_str()
                    .ok_or_else(|| Error::Protocol("missing GPT-Live audio".into()))?;
                self.audio(data, &value)?;
            }
            "error"
                if value["error"]["type"] == "invalid_request_error"
                    || value["error"]["code"] == "responses_validation_failed" =>
            {
                self.events.push_back(LiveEvent::ProviderState {
                    state: json!({"kind":"live-error","error":value["error"],"client_event_id":value["client_event_id"]}),
                });
            }
            "error" => return Err(Error::Protocol(value["error"].to_string())),
            "response.event" => {
                let event = &value["event"];
                let item = &event["item"];
                if event["type"] == "response.output_item.done" && item["type"] == "function_call" {
                    self.call(
                        item["call_id"].as_str().unwrap_or_default(),
                        item["name"].as_str().unwrap_or_default(),
                        serde_json::from_str(item["arguments"].as_str().unwrap_or_default())?,
                    )?;
                } else if event["type"] == "response.failed" {
                    self.events.push_back(LiveEvent::ProviderState {
                        state: json!({"kind":"live-error","error":event["response"]["error"],"delegation_id":value["delegation_id"]}),
                    });
                }
            }
            "session.usage.updated" => self.events.push_back(LiveEvent::ProviderState {
                state: json!({"kind":"live-usage","usage":value["usage"]}),
            }),
            _ => {}
        }
        Ok(())
    }

    pub(super) fn finish_gpt(&mut self, value: &Value) {
        self.flush_captions(true);
        if value["__closed"] == true {
            self.events.push_back(LiveEvent::ProviderState {
                state: json!({"kind":"live-finalization-incomplete"}),
            });
            self.status = SocketStatus::Closed;
        } else {
            self.status = SocketStatus::Finalized;
        }
    }

    pub(super) async fn gpt_results(
        &mut self,
        results: &[&LiveToolResult],
        is_error: bool,
        cancellation: &CancellationToken,
    ) -> Result<()> {
        if results.iter().any(|r| !r.images.is_empty()) {
            return Err(Error::Unsupported(
                "GPT-Live tool results require JSON".into(),
            ));
        }
        for result in results {
            let output = if is_error {
                json!({"error":result.result}).to_string()
            } else {
                crate::provider::output_text(&result.result)
            };
            self.send(
                json!({"type":"response.item.create","item":{
                    "type":"function_call_output","call_id":result.call_id,"output":output
                }}),
                cancellation,
            )
            .await?;
            self.calls.insert(result.call_id.clone(), ToolState::Sent);
        }
        if !self
            .calls
            .values()
            .any(|call| matches!(call, ToolState::Pending(_)))
        {
            self.send(json!({"type":"response.create"}), cancellation)
                .await?;
        }
        Ok(())
    }
}
