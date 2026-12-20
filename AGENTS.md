# AIWrapper

AIWrapper provides an embeddable Rust crate and a small browser SDK in `client/`.

Start with:

- [README.md](README.md) and the [documentation index](docs/README.md)
- [AIRul rules](docs/airul/README.md#rules)
- [Local development rules](docs/dev/rules/README.md): AIWrapper-specific guidance
- The user and development docs relevant to the task

Read the relevant shared and local rules before working. Local rules take
precedence over shared defaults. For requested [AIRul actions](docs/airul/README.md#actions),
choose checks from the [testing guide](docs/dev/rules/how-to-test.md).

If the shared docs are missing, initialize their pinned submodule from the repo
root:

```sh
git submodule update --init docs/airul
```

Keep detailed guidance in the appropriate documentation file instead of
expanding this entry point.
