# Verification evidence

The Node unit suite can be rerun with `npm test` (or `node --test`). It does not need the frontend dependencies installed. The source parse/import check and isolated Chromium checks were run with external verification tooling and an offline source-rendering harness. Those harness adapters are intentionally not part of the application.

These JSON/TAP reports are records, not a replacement for building the real dependency tree or testing the deployed API. No live credentials or font files are included. See ../VALIDATION.md for exact limitations. The change manifest compares current application/configuration/test files against the supplied Precision archive, excluding documentation and verification reports. SHA-256 hashes cover shipped application source, assets, tests, and root runtime configuration.
