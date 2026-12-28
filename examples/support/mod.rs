use aiwrapper::{Error, Provider, ProviderConfig, Result, Tool};
use serde_json::json;
use std::time::{SystemTime, UNIX_EPOCH};

pub fn env(name: &str) -> Option<String> {
    std::env::var(name).ok().filter(|v| !v.trim().is_empty())
}

// Host configuration only; the embeddable crate never reads the environment.
pub fn language_config(provider: Provider, model: String) -> Result<ProviderConfig> {
    let prefix = provider.as_str().replace('-', "_").to_uppercase();
    let mut config = ProviderConfig::new(provider, model);
    config.api_key = env(&format!("{prefix}_API_KEY"));
    if config.api_key.is_none()
        && !matches!(provider, Provider::Ollama | Provider::OpenaiCompatible)
    {
        return Err(Error::Invalid(format!(
            "{prefix}_API_KEY is not configured"
        )));
    }
    let base_url = env(&format!("{prefix}_BASE_URL")).or_else(|| match provider {
        Provider::Ollama => env("OLLAMA_URL"),
        _ => None,
    });
    if let Some(url) = base_url {
        config.base_url = url;
    }
    Ok(config)
}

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
