# How to code here

Apply the [shared code rules](../../airul/rules/how-to-code.md).

The browser SDK lives in `client/src/`. Keep relative imports ESM-compatible
with explicit `.js` extensions. Use browser APIs and keep Node dependencies
in development tools or the playground.

The Rust runtime lives in `src/`. Keep its public API async and embeddable.
Applications supply credentials, tools, persistence and frontend transport.
Use the existing cancellation and transport interfaces; keep servers and device
I/O in host adapters or examples. Run the [native checks](how-to-test.md) for
Rust changes.

Keep messages and tool results provider-neutral, with protocol fields at the
provider edge. Do not silently invent prompts, tool results or provider
capabilities. Preserve caller intent and return a specific error when a provider
cannot represent a feature.

Use lowercase, dash-separated names for new TypeScript files. Follow existing
Rust module names. Check the playground when changing the wire format.
