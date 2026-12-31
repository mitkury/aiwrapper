# Runtime architecture

| Component | Responsibility |
| --- | --- |
| Rust providers | Translate messages, options, tools and streams at the API boundary. Handle provider authentication with credentials supplied by the host. |
| Rust agents | `ChatAgent` owns conversation history and the model and tool loop. `LiveSession` carries media and events. `LiveAgent` adds tool execution. |
| Browser SDK | Connect to the host, capture media, play audio and report playback. For GPT-Live video the SDK owns the WebRTC peer and Rust negotiates with the provider. |
| Application host | Authorize users and tools, supply credentials and handlers, persist outcomes and expose the frontend transport. |
| Playground | Test the crate and SDK locally. SvelteKit runs the example processes. Keep simulator and inspection code here. |
| Computer examples | Capture screens and control test devices in the host. Keep OS dependencies out of the crate and SDK. |

Before changing message shapes, tool results, lifecycle events or exports,
inspect the affected providers, tests, documentation and playground. Check
cancellation, retries, partial output and tool/result pairing across those paths.
See [provider coverage](../../native.md#compatibility-and-remaining-work).

Support embedding and independent hosting through the same core. Keep executable
hosts separate from library code, and inject their services explicitly. Never
import a consuming application's API internals into the runtime.
