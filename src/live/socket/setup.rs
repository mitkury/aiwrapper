//! Live session setup and protocol acknowledgements.
use super::*;

impl LiveConfig {
    pub fn new(
        provider: LiveProvider,
        model: impl Into<String>,
        api_key: impl Into<String>,
    ) -> Self {
        let model = model.into();
        let (voice, endpoint) = match Protocol::for_model(provider, &model) {
            Protocol::Duplex => ("Fola", duplex::ENDPOINT),
            Protocol::Gemini => (
                "Kore",
                "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent",
            ),
            Protocol::GptLive(_) => ("marin", gpt_live::ENDPOINT),
            Protocol::Realtime => ("marin", "wss://api.openai.com/v1/realtime"),
        };
        Self {
            provider,
            model,
            api_key: api_key.into(),
            voice: voice.into(),
            endpoint: endpoint.into(),
            instructions: String::new(),
            tools: vec![],
            settings: BTreeMap::new(),
            headers: BTreeMap::new(),
            cancellation: CancellationToken::new(),
            connect_timeout: Duration::from_secs(15),
            resumption: None,
            ephemeral: false,
            on_usage: None,
        }
    }
    fn protocol(&self) -> Protocol {
        Protocol::for_model(self.provider, &self.model)
    }

    /// Whether this Google model requires continuous audio via Live Interactions.
    pub fn is_duplex(&self) -> bool {
        self.protocol() == Protocol::Duplex
    }

    /// Whether this model uses the OpenAI Live API.
    pub fn is_gpt_live(&self) -> bool {
        self.protocol().is_gpt_live()
    }

    pub async fn connect(self) -> Result<LiveSession> {
        self.connect_with(&WebSocketTransport).await
    }

    /// Exchange a host's H.264 WebRTC offer and attach server-side controls.
    /// Apply the returned answer on the same peer. Both media tracks stay on that peer.
    pub async fn connect_webrtc(self, offer: &str) -> Result<(LiveSession, String)> {
        if !self.is_gpt_live() || self.model != "gpt-live-1.2" {
            return Err(Error::Unsupported(
                "WebRTC video requires gpt-live-1.2".into(),
            ));
        }
        self.connect_inner(&WebSocketTransport, Some(offer)).await
    }

    pub async fn connect_with(self, transport: &dyn LiveTransport) -> Result<LiveSession> {
        self.connect_inner(transport, None)
            .await
            .map(|(session, _)| session)
    }

    async fn connect_inner(
        mut self,
        transport: &dyn LiveTransport,
        offer: Option<&str>,
    ) -> Result<(LiveSession, String)> {
        self.cancellation = self.cancellation.child_token();
        if self.model.trim().is_empty() {
            return Err(Error::Invalid("live model is required".into()));
        }

        let protocol = match offer {
            Some(_) => Protocol::GptLive(gpt_live::Media::WebRtc),
            None => self.protocol(),
        };
        let mut url = self.authenticated_endpoint(protocol)?;
        let initial_handle = self
            .settings
            .get("sessionResumption")
            .and_then(|v| v["handle"].as_str())
            .map(str::to_owned);
        let setup = match protocol {
            Protocol::Gemini => self.gemini_setup(),
            Protocol::Duplex => duplex::setup(&self)?,
            Protocol::Realtime => self.realtime_setup(),
            Protocol::GptLive(media) => gpt_live::setup(&self, media)?,
        };
        let resumed_calls = match self.resumption {
            Some(state)
                if protocol == Protocol::Gemini
                    && initial_handle.as_ref() == Some(&state.handle) =>
            {
                state.calls
            }
            Some(_) => {
                return Err(Error::Invalid(
                    "resumption state requires its original Gemini handle".into(),
                ));
            }
            None => BTreeMap::new(),
        };
        let model = setup["setup"]["model"]
            .as_str()
            .unwrap_or(&self.model)
            .trim_start_matches("models/")
            .to_string();
        let transcription_model = setup["session"]["audio"]["input"]["transcription"]["model"]
            .as_str()
            .map(str::to_owned);

        let open = async {
            if let Some(sdp) = offer {
                let answer =
                    gpt_live::negotiate(&mut url, &self.headers, &setup["session"], sdp).await?;
                let socket = gpt_live::attach(transport, url.as_str(), &self.headers).await?;
                Ok::<_, Error>((socket, answer))
            } else {
                let socket = transport.connect(url.to_string(), self.headers).await?;
                Ok((socket.start(protocol, setup).await?, String::new()))
            }
        };
        let (socket, answer) = tokio::select! {
            biased;
            _ = self.cancellation.cancelled() => return Err(Error::Cancelled),
            result = tokio::time::timeout(self.connect_timeout, open) => {
                result.map_err(|_| Error::Protocol("live setup timed out".into()))??
            }
        };
        let connection = Arc::new(LiveConnection {
            protocol,
            resumed_from: initial_handle.clone(),
            state: Mutex::new(LiveState {
                captions: Default::default(),
                status: SocketStatus::Open(socket.sender),
                phase: ResponsePhase::Idle,
                next_response: NextResponse::None,
                silent_tools: self
                    .tools
                    .iter()
                    .filter(|t| t.silent)
                    .map(|t| t.name.clone())
                    .collect(),
                calls: resumed_calls,
                transcripts: BTreeMap::new(),
                resume_handle: initial_handle,
                events: VecDeque::new(),
                model,
                transcription_model,
                on_usage: self.on_usage,
            }),
            cancellation: self.cancellation,
            changed: Notify::new(),
        });
        let sender = SocketSender {
            connection: connection.clone(),
        };
        let receiver = SocketReceiver {
            receiver: socket.receiver,
            connection,
            processing: None,
        };
        Ok((
            LiveSession::from_socket(sender, receiver, self.tools),
            answer,
        ))
    }

    fn authenticated_endpoint(&mut self, protocol: Protocol) -> Result<reqwest::Url> {
        let mut url = reqwest::Url::parse(&self.endpoint)
            .map_err(|_| Error::Invalid("invalid live endpoint".into()))?;
        if !matches!(url.scheme(), "ws" | "wss") {
            return Err(Error::Invalid("live endpoint must be ws or wss".into()));
        }
        match protocol {
            Protocol::Gemini => {
                if self.ephemeral
                    && url.host_str() == Some("generativelanguage.googleapis.com")
                    && url.path().ends_with(".BidiGenerateContent")
                {
                    url.set_path(&format!("{}Constrained", url.path()));
                }
                let key = if self.ephemeral {
                    "access_token"
                } else {
                    "key"
                };
                url.query_pairs_mut().append_pair(key, &self.api_key);
            }
            Protocol::Duplex if self.ephemeral => {
                url.query_pairs_mut()
                    .append_pair("auth_token", &self.api_key);
            }
            Protocol::Duplex => {
                self.headers
                    .insert("x-goog-api-key".into(), std::mem::take(&mut self.api_key));
            }
            Protocol::Realtime | Protocol::GptLive(_) => {
                if self.ephemeral {
                    return Err(Error::Invalid(
                        "ephemeral mode applies only to Gemini; OpenAI uses bearer credentials"
                            .into(),
                    ));
                }
                if protocol == Protocol::Realtime {
                    url.query_pairs_mut().append_pair("model", &self.model);
                }
                self.headers
                    .insert("authorization".into(), format!("Bearer {}", self.api_key));
            }
        }
        Ok(url)
    }

    pub(super) fn function_tools(&self) -> Value {
        Value::Array(
            self.tools
                .iter()
                .map(|t| {
                    json!({
                        "type": "function",
                        "name": t.name,
                        "description": t.description,
                        "parameters": t.parameters
                    })
                })
                .collect(),
        )
    }

    fn gemini_setup(&mut self) -> Value {
        let mut setup = json!({
            "model": format!("models/{}", self.model.trim_start_matches("models/")),
            "generationConfig": {
                "responseModalities": ["AUDIO"],
                "speechConfig": {"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":self.voice}}}
            },
            "systemInstruction": {"parts":[{"text":self.instructions}]},
            "inputAudioTranscription": {},
            "outputAudioTranscription": {}
        });
        if !self.tools.is_empty() {
            let declarations: Vec<_> = self.tools.iter().map(|t| {
                let mut declaration = json!({
                    "name":t.name, "description":t.description, "parametersJsonSchema":t.parameters
                });
                if t.silent {
                    declaration["behavior"] = json!("NON_BLOCKING");
                }
                declaration
            }).collect();
            setup["tools"] = json!([{"functionDeclarations":declarations}]);
        }
        for (key, value) in std::mem::take(&mut self.settings) {
            setup[key] = value;
        }
        json!({"setup":setup})
    }

    fn realtime_setup(&mut self) -> Value {
        let format = json!({"type":"audio/pcm","rate":24000});
        let mut session = json!({
            "type": "realtime",
            "output_modalities": ["audio"],
            "instructions": self.instructions,
            "tools": self.function_tools(),
            "audio": {
                "input": {
                    "format": format,
                    "transcription": {"model":"gpt-4o-mini-transcribe"},
                    "turn_detection": {"type":"server_vad","create_response":true,"interrupt_response":true}
                },
                "output": {"format":format, "voice":self.voice}
            }
        });
        for (key, value) in std::mem::take(&mut self.settings) {
            session[key] = value;
        }
        json!({"type":"session.update","session":session})
    }
}

const SETUP_CLOSED: &str = "live connection closed before setup acknowledgement";

fn setup_error(value: &Value) -> Error {
    let error = value.get("error").map(Value::to_string);
    let reason = error
        .as_deref()
        .or_else(|| value["reason"].as_str())
        .unwrap_or_default();
    // Authentication failures may echo credentials. Never include the raw close reason.
    let reason = reason.to_ascii_lowercase().replace('_', " ");
    let mut message = if [
        "api key not valid",
        "invalid api key",
        "api key invalid",
        "api key is invalid",
    ]
    .iter()
    .any(|phrase| reason.contains(phrase))
    {
        "The service rejected the configured API key.".to_owned()
    } else {
        error.unwrap_or_else(|| SETUP_CLOSED.to_owned())
    };
    if let Some(code) = value["code"].as_u64() {
        message.push_str(&format!(" (close code {code})"));
    }
    Error::Protocol(message)
}

impl LiveSocket {
    /// Preserve events received before the provider acknowledges our setup.
    async fn start(mut self, protocol: Protocol, setup: Value) -> Result<Self> {
        let mut queued = Vec::new();
        self.sender.send(setup).await?;
        while let Some(message) = self.receiver.next().await {
            let value = message?;
            if value.get("error").is_some()
                || value["__closed"] == true
                || (protocol.is_gpt_live() && value["type"] == "session.closed")
            {
                return Err(setup_error(&value));
            }
            let ready = match protocol {
                Protocol::Duplex => value["event_type"] == "interaction.created",
                Protocol::Gemini => value.get("setupComplete").is_some(),
                Protocol::GptLive(_) => value["type"] == "session.started",
                Protocol::Realtime => value["type"] == "session.updated",
            };
            if ready {
                if !queued.is_empty() {
                    self.receiver = futures_util::stream::iter(queued)
                        .chain(self.receiver)
                        .boxed();
                }
                return Ok(self);
            }
            if queued.len() >= 128 {
                return Err(Error::Protocol(
                    "too many events before setup acknowledgement".into(),
                ));
            }
            queued.push(Ok(value));
        }
        Err(Error::Protocol(SETUP_CLOSED.into()))
    }
}
