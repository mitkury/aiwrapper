use crate::{Error, Result};
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::collections::{HashMap, HashSet};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "kebab-case")]
pub enum Role {
    User,
    Assistant,
    ToolResults,
}

/// Content of a conversation message.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(tag = "type", rename_all = "kebab-case")]
pub enum Item {
    Text {
        text: String,
    },
    Reasoning {
        text: String,
    },
    Image {
        #[serde(default, skip_serializing_if = "Option::is_none")]
        url: Option<String>,
        #[serde(default, skip_serializing_if = "Option::is_none")]
        base64: Option<String>,
        #[serde(default, rename = "mimeType", skip_serializing_if = "Option::is_none")]
        mime_type: Option<String>,
    },
    Tool {
        #[serde(rename = "callId")]
        call_id: String,
        name: String,
        arguments: Value,
        #[serde(
            default,
            rename = "thoughtSignature",
            skip_serializing_if = "Option::is_none"
        )]
        thought_signature: Option<String>,
    },
    ToolResult {
        #[serde(rename = "callId")]
        call_id: String,
        name: String,
        result: Value,
    },
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct Message {
    pub role: Role,
    pub items: Vec<Item>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub meta: Option<Value>,
}

impl Message {
    pub fn new(role: Role, items: Vec<Item>) -> Self {
        Self {
            role,
            items,
            meta: None,
        }
    }
    pub fn text(role: Role, text: impl Into<String>) -> Self {
        Self::new(role, vec![Item::Text { text: text.into() }])
    }
    pub fn user(text: impl Into<String>) -> Self {
        Self::text(Role::User, text)
    }
    pub fn assistant(text: impl Into<String>) -> Self {
        Self::text(Role::Assistant, text)
    }
    pub(crate) fn text_parts(&self) -> impl Iterator<Item = &str> {
        self.items.iter().filter_map(|item| match item {
            Item::Text { text } => Some(text.as_str()),
            _ => None,
        })
    }

    pub fn answer(&self) -> String {
        let mut parts = self.text_parts();
        let mut answer = parts.next().unwrap_or_default().to_owned();
        for text in parts {
            answer.push_str("\n\n");
            answer.push_str(text);
        }
        answer
    }
    pub fn has_tools(&self) -> bool {
        self.items.iter().any(|i| matches!(i, Item::Tool { .. }))
    }

    /// Check the entire response before any tool can have side effects.
    pub(crate) fn validated_calls(
        &self,
        seen: &mut HashSet<String>,
    ) -> Result<Vec<(String, String, Value)>> {
        if self.role != Role::Assistant {
            return Err(Error::Protocol(
                "provider returned a non-assistant message".into(),
            ));
        }
        let mut calls = Vec::new();
        for item in &self.items {
            if let Item::Tool {
                call_id,
                name,
                arguments,
                ..
            } = item
            {
                if call_id.is_empty() || name.is_empty() || !arguments.is_object() {
                    return Err(Error::Protocol("invalid or duplicate tool call".into()));
                }
                if !seen.insert(call_id.clone()) {
                    return Err(Error::Protocol("model reused a tool call ID".into()));
                }
                calls.push((call_id.clone(), name.clone(), arguments.clone()));
            }
        }
        Ok(calls)
    }
}

/// Persist this value; handlers and credentials are deliberately not serializable.
#[derive(Clone, Debug, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Conversation {
    #[serde(default)]
    pub messages: Vec<Message>,
    #[serde(default, skip_serializing_if = "String::is_empty")]
    pub instructions: String,
    #[serde(default)]
    pub finished: bool,
    #[serde(default)]
    pub aborted: bool,
}

impl Conversation {
    pub fn new(prompt: impl Into<String>) -> Self {
        Self {
            messages: vec![Message::user(prompt)],
            ..Self::default()
        }
    }
    pub fn answer(&self) -> String {
        self.messages
            .iter()
            .rev()
            .find(|m| m.role == Role::Assistant)
            .map(Message::answer)
            .unwrap_or_default()
    }
    pub fn object(&self) -> Result<Value> {
        Ok(serde_json::from_str(&self.answer())?)
    }
    /// Reject incomplete/duplicate pairs instead of inventing successful tool outcomes.
    pub fn validate(&self) -> Result<()> {
        self.validated_tool_call_ids().map(|_| ())
    }

    pub(crate) fn validated_tool_call_ids(&self) -> Result<HashSet<&str>> {
        let mut pending = HashMap::new();
        let mut seen = HashSet::new();
        for message in &self.messages {
            if message.role == Role::ToolResults && message.items.is_empty() {
                return Err(Error::Invalid("tool result message is empty".into()));
            }
            if message.role != Role::ToolResults && !pending.is_empty() {
                return Err(Error::Invalid(
                    "unresolved tool calls before the next message".into(),
                ));
            }
            for item in &message.items {
                match item {
                    Item::Tool {
                        call_id,
                        name,
                        arguments,
                        ..
                    } => {
                        if message.role != Role::Assistant
                            || call_id.is_empty()
                            || name.is_empty()
                            || !arguments.is_object()
                            || !seen.insert(call_id.as_str())
                        {
                            return Err(Error::Invalid("invalid or duplicate tool call".into()));
                        }
                        pending.insert(call_id, name);
                    }
                    Item::ToolResult { call_id, name, .. } => {
                        if message.role != Role::ToolResults
                            || pending.remove(call_id) != Some(name)
                        {
                            return Err(Error::Invalid(
                                "tool result must match a pending call id and name".into(),
                            ));
                        }
                    }
                    _ if message.role == Role::ToolResults => {
                        return Err(Error::Invalid(
                            "tool result messages may contain only tool results".into(),
                        ));
                    }
                    Item::Image { url, base64, .. } if url.is_some() == base64.is_some() => {
                        return Err(Error::Invalid(
                            "image requires exactly one of url or base64".into(),
                        ));
                    }
                    _ => {}
                }
            }
        }
        if !pending.is_empty() {
            return Err(Error::Invalid(
                "unresolved tool calls; supply explicit results before resuming".into(),
            ));
        }
        Ok(seen)
    }
}

/// Write a streamed snapshot or final message at `index`, appending the first time.
pub(crate) fn put_message(messages: &mut Vec<Message>, index: usize, message: Message) {
    if messages.len() == index {
        messages.push(message);
    } else {
        messages[index] = message;
    }
}

pub(crate) fn image_url(
    url: &Option<String>,
    base64: &Option<String>,
    mime: &Option<String>,
) -> Result<String> {
    match (url, base64) {
        (Some(url), None) if !url.is_empty() => Ok(url.clone()),
        (None, Some(data)) if !data.is_empty() => Ok(format!(
            "data:{};base64,{data}",
            mime.as_deref().unwrap_or("image/png")
        )),
        _ => Err(Error::Invalid(
            "image requires a non-empty URL or base64 data".into(),
        )),
    }
}
