mod config;
pub use config::{env, language_config};

use aiwrapper::{Error, Tool};
use serde_json::json;
use std::time::{SystemTime, UNIX_EPOCH};

pub fn add() -> Tool {
    Tool::new(
        "add",
        "Add two numbers",
        json!({
            "type":"object",
            "properties":{"a":{"type":"number"},"b":{"type":"number"}},
            "required":["a","b"],
            "additionalProperties":false
        }),
        |args, _| async move {
            let number = |key: &str| {
                args[key]
                    .as_f64()
                    .ok_or_else(|| Error::Tool(format!("Expected a number for {key}")))
            };
            Ok(json!(number("a")? + number("b")?))
        },
    )
}

pub fn get_time() -> Tool {
    Tool::new(
        "get_time",
        "Get the current Unix time",
        json!({"type":"object","properties":{},"additionalProperties":false}),
        |_, _| async {
            let elapsed = SystemTime::now()
                .duration_since(UNIX_EPOCH)
                .map_err(|error| Error::Tool(error.to_string()))?;
            Ok(json!({"unixSeconds":elapsed.as_secs()}))
        },
    )
}
