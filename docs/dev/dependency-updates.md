# Dependency updates

AIModels is a pinned Git submodule whose compiled catalog ships inside
AIWrapper. Shared agent guidance is pinned separately under `docs/airul/`.
Runtime dependencies use the npm and Cargo manifests and lockfiles.

## Shared agent guidance

The [airul repository](https://github.com/mitkury/airul) supplies shared rules
and actions through the `docs/airul/` submodule. Local conventions live in
[development rules](rules/README.md) and take precedence. Keep repository-specific
guidance there instead of editing the shared checkout.

Initialize the recorded revision from the repository root:

```sh
git submodule update --init docs/airul
```

To adopt a newer upstream revision, first check that the submodule has no local
changes, then update and review it:

```sh
git -C docs/airul status --short
git submodule update --remote docs/airul
git diff --submodule=log -- docs/airul
```

Reconcile changed guidance with the local rules, verify documentation links, and
commit the new submodule pointer with any local documentation changes. Ordinary
checkout and initialization use the recorded commit, not the latest upstream
revision. Documentation updates do not require a package release.

## Catalog automation

[update-aimodels.yml](../../.github/workflows/update-aimodels.yml) checks upstream
`main` hourly, on manual runs, and on `aimodels-updated` or legacy
`aimodels-package-updated` notifications. A notification's `sha` selects an
exact commit; a legacy `version` only wakes the main-branch check.

The updater skips repeated, older, and documentation-only revisions. Dirty or
diverged submodules stop the update. Changes to catalog data, runtime, build
inputs or license advance the pin and regenerate `src/aimodels/`. The workflow
runs the Rust catalog test, package checks and playground checks before pushing
a commit to the default branch. A concurrent push causes the update to fail.
Rerun it against the new head. The workflow needs contents write permission.

Catalog updates leave the package version unchanged. Follow the
[publishing rules](rules/how-to-publish.md) for an npm release.
