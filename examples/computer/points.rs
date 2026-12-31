//! Reuse one model client across frames. Each observation is independent.
use aiwrapper::{ChatOptions, Conversation, Item, Lang, Message, Result, Role};
use serde::Deserialize;
use serde_json::json;
use std::io::{BufRead, Read, Write, stdin, stdout};

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Frame {
    instruction: String,
    png: String,
}

pub async fn serve(lang: Lang) -> Result<()> {
    let options = ChatOptions {
        schema: Some(json!({
            "type": "object",
            "properties": {
                "point_2d": {
                    "type": "array",
                    "items": {"type":"integer"},
                    "minItems": 2, "maxItems": 2
                }
            },
            "required": ["point_2d"], "additionalProperties": false
        })),
        max_tokens: Some(48),
        max_retries: 0,
        ..Default::default()
    };
    let io_error = |e: std::io::Error| aiwrapper::Error::Invalid(e.to_string());
    let mut reader = stdin().lock();
    loop {
        let mut line = String::new();
        let len = reader
            .by_ref()
            .take(2_000_001)
            .read_line(&mut line)
            .map_err(io_error)?;
        if len == 0 {
            return Ok(());
        }
        if len > 2_000_000 {
            return Err(aiwrapper::Error::Invalid("frame too large".into()));
        }
        let frame: Frame = serde_json::from_str(&line)?;
        let mut conversation = Conversation {
            messages: vec![Message::new(
                Role::User,
                vec![
                    Item::Image {
                        base64: Some(frame.png),
                        mime_type: Some("image/png".into()),
                        url: None,
                    },
                    Item::Text {
                        text: format!(
                            "{} Point to the center of the requested circle. Output its point_2d coordinates in JSON format.",
                            frame.instruction
                        ),
                    },
                ],
            )],
            ..Default::default()
        };
        lang.chat(&mut conversation, &options, &mut |_| {}).await?;
        println!("{}", conversation.object()?);
        stdout().flush().map_err(io_error)?;
    }
}
