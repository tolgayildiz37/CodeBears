# CodeBears

[English](README.md) · [Türkçe](README.tr.md)

A local AI-assisted development workstation for planning, implementation, independent review and human acceptance across Codex and OpenCode.

## Installation

Requires Node.js 24+ and Git. CodeBears is distributed as a private npm package. Install the supplied package (replace `VERSION` with its version), or build from the repository.

```sh
npm install -g ./codebears-local-workstation-VERSION.tgz
# Or, from product/
npm ci
npm run build
npm link
```

## Quick start

```sh
codebears init --scope user
codebears --scope user add-project /path/to/project
codebears install-host-skills
codebears --scope user dashboard
codebears help
```

Use `codebears --lang tr help` for Turkish or `--lang en` for English. Set `CODEBEARS_LANG=tr` in your shell to persist the CLI preference. The dashboard has its own language selector.

## Usage

1. Select a user or workspace profile.
2. Register a Git project and configure stage routes.
3. Create a PRD, design and independently testable stories with the host skills.
4. Run a story or hand off stages manually, verify the artifact and review results, then record human acceptance.

Live model execution requires explicit cost, network, write and test permissions.

## Recent releases

<!-- recent-releases:start -->
- **0.14.0-private** — Bilingual English/Turkish dashboard and CLI, concise READMEs, generated recent releases and CI/release checks.
- **0.13.0-private** — Token efficiency: focused context, bounded repository excerpts, stage budgets and token reports.
- **0.12.0-private** — Signed review: two Ed25519 keys for artifact and review verification.
<!-- recent-releases:end -->

[All releases](product/CHANGELOG.md)

## Development checks

With Docker available, run `npm run verify:local` from `product/` before pushing, or `npm run push:verified -- origin <branch>` to verify and push the current clean commit. GitHub CI runs the same gate with build caching. Develop on `staging` and merge into `main` only through a green pull request.

Enable the tracked pre-push hook once from the repository root with `git config core.hooksPath .githooks`.

## Documentation

- [Detailed usage in Turkish](product/USAGE.tr.md)
- [Detailed historical notes](product/RELEASE-HISTORY.tr.md)
- [Project status and roadmap](PROJECT-STATUS.md)
- [Product requirements](docs/product/PRD.md)
- [Source register](docs/governance/SOURCE-REGISTER.md)
- [Product source](product/README.md)
