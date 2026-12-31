use aiwrapper::{ChatOptions, Conversation, Item, Message, Role};
use serde::Deserialize;
use serde_json::json;

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Task {
    goal: String,
    apps: std::collections::BTreeMap<String, String>,
    previous_device: Option<String>,
    scope: Scope,
}

#[derive(Deserialize)]
#[serde(rename_all = "lowercase")]
enum Scope {
    Linux,
    Android,
    Transfer,
    Workspace,
    Auto,
}

const TRANSFER: &str = r#"Plan the user's task on two independent screens. Return only the steps requested.
Read the user's request, then choose actions in order. The focused app names are context only.
linux_to_android copies one visible value from Linux into the focused Android field.
android_to_linux copies one visible value from Android into the focused Linux field.
Each transfer already includes reading AND typing. Its task is only the field name. Never invent data. Do not add a read step when copying.
Use read_linux or read_android for questions, tap for one button, launch_linux for browser, editor or calculator, control for other goals on one device.
Examples:
Copy the app title from Android to the Linux editor.
{"steps":[{"action":"android_to_linux","task":"app title"}]}
Read the name on Linux, paste it into Android, tap Find on Android, then read the result on Android and paste it back into Linux.
{"steps":[{"action":"linux_to_android","task":"name"},{"action":"tap_android","task":"Find"},{"action":"android_to_linux","task":"result"}]}
Copy a code from the desktop to the phone.
{"steps":[{"action":"linux_to_android","task":"code"}]}"#;

pub fn request(task: Task) -> (Conversation, ChatOptions) {
    let (instructions, actions, limit) = match task.scope {
        Scope::Android => (
            "Choose one Android action. For a visible question choose read_android. \
            Only use tap_android if explicitly asked to tap a named control once. \
            For all other goals, including opening apps, use control_android with the entire request.",
            json!(["read_android", "tap_android", "control_android"]),
            1,
        ),
        Scope::Linux => (
            "Choose one desktop action. Use read_linux to answer questions about the screen. \
            For requests to open a single app use launch_linux with task browser, calculator or editor. \
            Only use tap_linux for a single click. Use control_linux for other requests.",
            json!(["read_linux", "tap_linux", "launch_linux", "control_linux"]),
            1,
        ),
        Scope::Transfer => (
            TRANSFER,
            json!([
                "linux_to_android",
                "android_to_linux",
                "tap_android",
                "tap_linux"
            ]),
            3,
        ),
        Scope::Workspace | Scope::Auto => (
            r#"Select the screen and action the user asked for. Each screen is independent. Use focused app names to resolve the target. Use last device for a follow-up only.
Open Firefox -> {"steps":[{"action":"launch_linux","task":"browser"}]}
Open the text editor -> {"steps":[{"action":"launch_linux","task":"editor"}]}
Open calculator -> {"steps":[{"action":"launch_linux","task":"calculator"}]}
Open Settings -> {"steps":[{"action":"control_android","task":"Open Settings"}]}
Click Edit in Mousepad -> {"steps":[{"action":"tap_linux","task":"Edit"}]}
Tap Search on the phone -> {"steps":[{"action":"tap_android","task":"Search"}]}
Use read for a visible answer. Use control_linux or control_android for navigation."#,
            json!([
                "read_linux",
                "read_android",
                "tap_linux",
                "tap_android",
                "launch_linux",
                "control_linux",
                "control_android"
            ]),
            if matches!(task.scope, Scope::Auto) {
                1
            } else {
                3
            },
        ),
    };
    let text = format!(
        "Focused apps: {}\nLast device: {}\nRequest: {}",
        json!(task.apps),
        task.previous_device.as_deref().unwrap_or("none"),
        task.goal
    );
    let schema = json!({
        "type":"object","additionalProperties":false,"required":["steps"],
        "properties":{"steps":{"type":"array","minItems":1,"maxItems":limit,"items":{
            "type":"object","additionalProperties":false,"required":["action","task"],
            "properties":{
                "action":{"enum":actions},
                "task":{"type":"string"}
            }
        }}}
    });
    (
        Conversation {
            instructions: instructions.into(),
            messages: vec![Message::new(Role::User, vec![Item::Text { text }])],
            ..Default::default()
        },
        ChatOptions {
            schema: Some(schema),
            max_tokens: Some(400),
            max_retries: 0,
            ..Default::default()
        },
    )
}
