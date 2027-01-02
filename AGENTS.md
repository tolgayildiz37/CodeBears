# CodeBears agent instructions

- Read `PROJECT-STATUS.md`, the relevant stage README, `docs/governance/SOURCE-REGISTER.md` and applicable approved sources first. Verify decisions from other conversations against dated sources.
- Follow the user's current instruction and approved roadmap scope. Consult the stage README for the 05/06 handoff.
- Preserve approved catalogs. Changes require a new version, rationale, diff and appropriate acceptance record. Treat `archive/` as historical evidence.
- Distinguish proposals, approvals, observed results, implementation and certification. Preserve human authority, least privilege, independent verification and fail-closed behavior.
- Record work and observed verification in files; update project status and handoff links.
- Write new skills, system prompts, source identifiers and code comments in English. Keep skills concise and load detailed references only as needed. Communicate in the user's language.
- Keep user-facing UI and terminal text in `product/locales/en.json` and `tr.json` under stable keys; update both for new or changed text. Preserve commands, IDs and structured output schemas.
- Keep English as the default README and interface language. Maintain the Turkish README, matching release entries and language choices. Add one concise entry per version to both changelogs, run `npm run docs:generate` from `product/`, and keep the latest three releases in READMEs. Move extended details to linked documentation.
- Enable the tracked pre-push hook with `git config core.hooksPath .githooks` in the repository. Before pushing or releasing, run `npm run verify:local` from `product/` with Docker available, or use `npm run push:verified -- origin <branch>` to verify the clean commit before opening the push connection. The pre-push hook requires the exact commit verification record. CI runs the same documentation, Docker product and networkless integration gate; offline release preparation enforces documentation and localization checks.

- Develop on `staging`; use pull requests from the repository staging branch to `main`. Never push directly to main. Wait for the main PR’s required `verify` check to succeed before merging; staging and main push checks use the distinct `verify-branch` name. The CI and local gate share the Bake build definition. Reuse stable images only when their input key matches; run both isolated integration groups and the product suite on every verification.
