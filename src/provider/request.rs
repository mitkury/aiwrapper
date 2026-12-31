use super::*;
use crate::{Item, Role, messages::image_url};

// Only assistant turns can carry provider output for replay (e.g. signed reasoning).
fn assistant_output<'a>(message: &'a Message, key: &str) -> Option<&'a [Value]> {
    if message.role != Role::Assistant {
        return None;
    }
    let items = message.meta.as_ref()?.get(key)?.as_array()?;
    (!items.is_empty()).then_some(items)
}

pub(super) fn build(
    config: &ProviderConfig,
    conversation: &Conversation,
    options: &ChatOptions,
) -> Result<(String, Value)> {
    let p = config.provider;
    let catalog = crate::catalog::lookup(config, conversation).unwrap_or_default();
    // Size output from the catalog only when the caller sets no limit.
    let max_tokens = options.max_tokens.or(catalog.response_tokens);
    let mut body = json!({"model":config.model, "stream":true});
    let path = match p {
        Provider::Openai => {
            body["input"] = Value::Array(responses_input(conversation)?);
            body["store"] = json!(false);
            body["include"] = json!(["reasoning.encrypted_content"]);
            if !conversation.instructions.is_empty() {
                body["instructions"] = json!(conversation.instructions);
            }
            let mut tools: Vec<Value> = options
                .tool_definitions()
                .iter()
                .map(|tool| {
                    json!({
                        "type": "function",
                        "name": tool.name,
                        "description": tool.description,
                        "parameters": tool.parameters,
                        "strict": false,
                    })
                })
                .collect();
            tools.extend(options.built_in_tools.clone());
            if !tools.is_empty() {
                body["tools"] = Value::Array(tools);
            }
            if let Some(schema) = &options.schema {
                body["text"] = json!({"format":{"type":"json_schema","name":"response","schema":schema,"strict":true}});
            }
            if let Some(max) = options.max_tokens {
                body["max_output_tokens"] = json!(max);
            }
            // Reasoning parameters are rejected by models without reasoning, so
            // send them only to models the catalog marks as reasoning models.
            if catalog.can_reason {
                body["reasoning"] = json!({"effort":"medium","summary":"auto"});
            }
            "/responses".into()
        }
        Provider::Anthropic => {
            body["messages"] = Value::Array(anthropic_messages(conversation)?);
            body["max_tokens"] = json!(max_tokens.unwrap_or(4096));
            if let Some(schema) = &options.schema {
                body["output_config"] = json!({"format":{"type":"json_schema","schema":schema}});
            }
            if !conversation.instructions.is_empty() {
                body["system"] = json!(conversation.instructions);
            }
            let mut tools: Vec<Value> = options
                .tool_definitions()
                .iter()
                .map(|tool| {
                    json!({
                        "name": tool.name,
                        "description": tool.description,
                        "input_schema": tool.parameters,
                    })
                })
                .collect();
            tools.extend(options.built_in_tools.clone());
            if !tools.is_empty() {
                body["tools"] = Value::Array(tools);
            }
            "/messages".into()
        }
        Provider::Google => {
            body = json!({});
            body["contents"] = Value::Array(google_messages(conversation)?);
            if !conversation.instructions.is_empty() {
                body["systemInstruction"] = json!({"parts":[{"text":conversation.instructions}]});
            }
            let mut generation = json!({});
            if let Some(max) = max_tokens {
                generation["maxOutputTokens"] = json!(max);
            }
            if let Some(schema) = &options.schema {
                generation["responseMimeType"] = json!("application/json");
                generation["responseJsonSchema"] = schema.clone();
            }
            body["generationConfig"] = generation;
            let mut tools = options.built_in_tools.clone();
            if !options.tool_definitions().is_empty() {
                let declarations = options
                    .tool_definitions()
                    .iter()
                    .map(|tool| {
                        json!({
                            "name": tool.name,
                            "description": tool.description,
                            "parametersJsonSchema": tool.parameters,
                        })
                    })
                    .collect::<Vec<_>>();
                tools.push(json!({"functionDeclarations": declarations}));
            }
            if !tools.is_empty() {
                body["tools"] = Value::Array(tools);
            }
            // Escape slashes, colons and query characters in the model path component.
            let model: String = config
                .model
                .trim_start_matches("models/")
                .bytes()
                .map(|b| {
                    if b.is_ascii_alphanumeric() || b"-_.".contains(&b) {
                        (b as char).to_string()
                    } else {
                        format!("%{b:02X}")
                    }
                })
                .collect();
            format!("/models/{model}:streamGenerateContent?alt=sse")
        }
        Provider::Ollama => {
            reject_builtins(options)?;
            body["messages"] = Value::Array(ollama_messages(conversation)?);
            add_chat_tools(&mut body, options);
            if let Some(max) = max_tokens {
                body["options"] = json!({"num_predict":max});
            }
            if let Some(schema) = &options.schema {
                body["format"] = schema.clone();
            }
            "/api/chat".into()
        }
        _ => {
            reject_builtins(options)?;
            body["messages"] = Value::Array(chat_messages(conversation)?);
            add_chat_tools(&mut body, options);
            if let Some(max) = max_tokens {
                body["max_tokens"] = json!(max);
            }
            if let Some(schema) = &options.schema {
                body["response_format"] = if p == Provider::Cohere {
                    json!({"type":"json_object","schema":schema})
                } else {
                    json!({"type":"json_schema","json_schema":{"name":"response","schema":schema,"strict":true}})
                };
            }
            if p == Provider::Cohere {
                "/chat".into()
            } else {
                "/chat/completions".into()
            }
        }
    };
    for (key, value) in config.body.iter().chain(&options.body) {
        body[key] = value.clone();
    }
    if matches!(
        p,
        Provider::OpenaiCompatible
            | Provider::Groq
            | Provider::Deepseek
            | Provider::Kimi
            | Provider::Xai
            | Provider::Mistral
            | Provider::Openrouter
    ) && config.on_usage.is_some()
        && body.get("stream_options").is_none()
    {
        body["stream_options"] = json!({"include_usage":true});
    }
    // Streaming is required by this decoder. Reject overrides instead of silently misreading JSON.
    if p != Provider::Google && body.get("stream") != Some(&json!(true)) {
        return Err(Error::Invalid("stream must remain true".into()));
    }
    Ok((path, body))
}

fn role(role: Role) -> &'static str {
    match role {
        Role::Assistant => "assistant",
        Role::User => "user",
        Role::ToolResults => "tool",
    }
}
fn reject_builtins(options: &ChatOptions) -> Result<()> {
    if !options.built_in_tools.is_empty() {
        return Err(Error::Unsupported(
            "built-in tools for this provider".into(),
        ));
    }
    Ok(())
}
fn add_chat_tools(body: &mut Value, options: &ChatOptions) {
    if !options.tool_definitions().is_empty() {
        body["tools"] = Value::Array(
            options
                .tool_definitions()
                .iter()
                .map(|tool| {
                    json!({
                        "type": "function",
                        "function": {
                            "name": tool.name,
                            "description": tool.description,
                            "parameters": tool.parameters,
                        }
                    })
                })
                .collect(),
        );
    }
}
pub(super) fn inline_image(
    url: &Option<String>,
    base64: &Option<String>,
    mime: &Option<String>,
) -> Result<(String, String)> {
    if let (None, Some(data)) = (url, base64) {
        return Ok((
            mime.clone().unwrap_or_else(|| "image/png".into()),
            data.clone(),
        ));
    }
    if let (Some(url), None) = (url, base64)
        && let Some(data) = url.strip_prefix("data:")
        && let Some((mime, data)) = data.split_once(";base64,")
    {
        return Ok((mime.into(), data.into()));
    }
    Err(Error::Unsupported(
        "this provider requires base64 image bytes, not a remote URL".into(),
    ))
}
fn parts(result: &Value) -> Option<&Vec<Value>> {
    if result["type"] == "tool-content" {
        result["content"].as_array()
    } else {
        None
    }
}
fn plain_tool_output(result: &Value) -> Result<String> {
    if let Some(parts) = parts(result) {
        if parts.iter().any(|p| p["type"] != "text") {
            return Err(Error::Unsupported(
                "image tool results for this provider".into(),
            ));
        }
        return Ok(parts
            .iter()
            .filter_map(|p| p["text"].as_str())
            .collect::<Vec<_>>()
            .join("\n"));
    }
    Ok(output_text(result))
}
fn part_image(part: &Value) -> Result<(Option<String>, Option<String>, Option<String>)> {
    let url = part["url"].as_str().map(str::to_owned);
    let base64 = part["base64"].as_str().map(str::to_owned);
    let mime = part["mimeType"].as_str().map(str::to_owned);
    image_url(&url, &base64, &mime)?;
    Ok((url, base64, mime))
}
fn response_tool_output(result: &Value) -> Result<Value> {
    match parts(result) {
        None => Ok(json!(output_text(result))),
        Some(parts) => Ok(json!(
            parts
                .iter()
                .map(|p| {
                    if p["type"] == "text" {
                        return Ok(json!({"type":"input_text","text":p["text"]}));
                    }
                    let (url, data, mime) = part_image(p)?;
                    Ok(json!({"type":"input_image","image_url":image_url(&url,&data,&mime)?}))
                })
                .collect::<Result<Vec<_>>>()?
        )),
    }
}
fn responses_input(conversation: &Conversation) -> Result<Vec<Value>> {
    let mut input = vec![];
    for message in &conversation.messages {
        if let Some(raw) = assistant_output(message, "openaiOutput") {
            input.extend_from_slice(raw);
            continue;
        }
        let mut content = vec![];
        for item in &message.items {
            match item {
                Item::Text { text } => {
                    let kind = if message.role == Role::Assistant {
                        "output_text"
                    } else {
                        "input_text"
                    };
                    content.push(json!({"type": kind, "text": text}));
                }
                Item::Image {
                    url,
                    base64,
                    mime_type,
                } => content.push(json!({
                    "type": "input_image",
                    "image_url": image_url(url, base64, mime_type)?,
                })),
                Item::Tool {
                    call_id,
                    name,
                    arguments,
                    ..
                } => input.push(json!({
                    "type": "function_call",
                    "call_id": call_id,
                    "name": name,
                    "arguments": arguments.to_string(),
                })),
                Item::ToolResult {
                    call_id, result, ..
                } => input.push(json!({
                    "type": "function_call_output",
                    "call_id": call_id,
                    "output": response_tool_output(result)?,
                })),
                Item::Reasoning { .. } => {}
            }
        }
        if !content.is_empty() {
            let mut turn = json!({"role": role(message.role)});
            turn["content"] = Value::Array(content);
            input.push(turn);
        }
    }
    Ok(input)
}

fn ollama_messages(conversation: &Conversation) -> Result<Vec<Value>> {
    let mut messages = vec![];
    if !conversation.instructions.is_empty() {
        messages.push(json!({"role":"system","content":conversation.instructions}));
    }
    for m in &conversation.messages {
        if m.role == Role::ToolResults {
            for item in &m.items {
                if let Item::ToolResult { name, result, .. } = item {
                    messages.push(json!({"role":"tool","tool_name":name,"content":plain_tool_output(result)?}));
                }
            }
            continue;
        }
        let mut value = json!({"role":role(m.role),"content":m.answer()});
        let mut images = vec![];
        let mut calls = vec![];
        for item in &m.items {
            match item {
                Item::Image {
                    url,
                    base64,
                    mime_type,
                } => images.push(inline_image(url, base64, mime_type)?.1),
                Item::Tool {
                    name, arguments, ..
                } => calls.push(json!({"function":{"name":name,"arguments":arguments}})),
                _ => {}
            }
        }
        if !images.is_empty() {
            value["images"] = json!(images);
        }
        if !calls.is_empty() {
            value["tool_calls"] = Value::Array(calls);
        }
        messages.push(value);
    }

    Ok(messages)
}

fn chat_messages(conversation: &Conversation) -> Result<Vec<Value>> {
    let mut out = vec![];
    if !conversation.instructions.is_empty() {
        out.push(json!({"role":"system","content":conversation.instructions}));
    }
    for m in &conversation.messages {
        if m.role == Role::ToolResults {
            for item in &m.items {
                if let Item::ToolResult {
                    call_id, result, ..
                } = item
                {
                    out.push(json!({"role":"tool","tool_call_id":call_id,"content":plain_tool_output(result)?}));
                }
            }
            continue;
        }
        let mut content = vec![];
        let mut calls = vec![];
        for item in &m.items {
            match item {
                Item::Text { text } => content.push(json!({"type":"text","text":text})),
                Item::Image {
                    url,
                    base64,
                    mime_type,
                } => content.push(json!({
                    "type": "image_url",
                    "image_url": {"url": image_url(url, base64, mime_type)?},
                })),
                Item::Tool {
                    call_id,
                    name,
                    arguments,
                    ..
                } => calls.push(json!({
                    "id": call_id,
                    "type": "function",
                    "function": {"name": name, "arguments": arguments.to_string()},
                })),
                _ => {}
            }
        }
        let mut value = json!({"role": role(m.role), "content": null});
        if !content.is_empty() {
            value["content"] = Value::Array(content);
        }
        if !calls.is_empty() {
            value["tool_calls"] = Value::Array(calls);
        }
        out.push(value);
    }
    Ok(out)
}
fn anthropic_image(
    url: &Option<String>,
    base64: &Option<String>,
    mime: &Option<String>,
) -> Result<Value> {
    let source = if let Some(url) = url.as_ref().filter(|u| !u.starts_with("data:")) {
        json!({"type":"url","url":url})
    } else {
        let (mime, data) = inline_image(url, base64, mime)?;
        json!({"type":"base64","media_type":mime,"data":data})
    };
    Ok(json!({"type":"image","source":source}))
}
fn anthropic_messages(conversation: &Conversation) -> Result<Vec<Value>> {
    let mut out = vec![];
    for m in &conversation.messages {
        if let Some(blocks) = assistant_output(m, "anthropicContent") {
            out.push(json!({"role":"assistant","content":blocks}));
            continue;
        }
        let mut content = vec![];
        for item in &m.items {
            match item {
                Item::Text { text } => content.push(json!({"type":"text","text":text})),
                Item::Image {
                    url,
                    base64,
                    mime_type,
                } => content.push(anthropic_image(url, base64, mime_type)?),
                Item::Tool {
                    call_id,
                    name,
                    arguments,
                    ..
                } => content
                    .push(json!({"type":"tool_use","id":call_id,"name":name,"input":arguments})),
                Item::ToolResult {
                    call_id, result, ..
                } => {
                    let result_content = match parts(result) {
                        None => json!(output_text(result)),
                        Some(parts) => json!(
                            parts
                                .iter()
                                .map(|p| {
                                    if p["type"] == "text" {
                                        return Ok(p.clone());
                                    }
                                    let (url, data, mime) = part_image(p)?;
                                    anthropic_image(&url, &data, &mime)
                                })
                                .collect::<Result<Vec<_>>>()?
                        ),
                    };
                    content.push(json!({
                        "type": "tool_result",
                        "tool_use_id": call_id,
                        "content": result_content,
                        "is_error": result.get("error").is_some(),
                    }));
                }
                _ => {}
            }
        }
        let mut turn =
            json!({"role": if m.role == Role::Assistant { "assistant" } else { "user" }});
        turn["content"] = Value::Array(content);
        out.push(turn);
    }
    Ok(out)
}
fn google_messages(conversation: &Conversation) -> Result<Vec<Value>> {
    let mut out = vec![];
    for m in &conversation.messages {
        if let Some(parts) = assistant_output(m, "googleParts") {
            out.push(json!({"role":"model","parts":parts}));
            continue;
        }
        let mut content = vec![];
        for item in &m.items {
            match item {
                Item::Text { text } => content.push(json!({"text":text})),
                Item::Image {
                    url,
                    base64,
                    mime_type,
                } => {
                    let (mime, data) = inline_image(url, base64, mime_type)?;
                    content.push(json!({"inlineData":{"mimeType":mime,"data":data}}));
                }
                Item::Tool {
                    call_id,
                    name,
                    arguments,
                    thought_signature,
                } => {
                    let mut part =
                        json!({"functionCall":{"id":call_id,"name":name,"args":arguments}});
                    if let Some(signature) = thought_signature {
                        part["thoughtSignature"] = json!(signature);
                    }
                    content.push(part);
                }
                Item::ToolResult {
                    call_id,
                    name,
                    result,
                } => {
                    let mut response = google_function_response(call_id, name, result);
                    if let Some(parts) = parts(result) {
                        let mut texts = vec![];
                        let mut images = vec![];
                        for part in parts {
                            if part["type"] == "text" {
                                texts.push(part["text"].clone());
                            } else {
                                let (url, data, mime) = part_image(part)?;
                                let (mime, data) = inline_image(&url, &data, &mime)?;
                                images.push(json!({"inlineData":{"mimeType":mime,"data":data}}));
                            }
                        }
                        response["response"] = json!({"result":texts});
                        if !images.is_empty() {
                            response["parts"] = json!(images);
                        }
                    }
                    content.push(json!({"functionResponse":response}));
                }
                _ => {}
            }
        }
        let mut turn = json!({"role": if m.role == Role::Assistant { "model" } else { "user" }});
        turn["parts"] = Value::Array(content);
        out.push(turn);
    }
    Ok(out)
}
