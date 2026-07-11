# Security Policy

Travel Map is pre-release software and does not yet accept public production data.

## Reporting a vulnerability

Do not open a public issue for a suspected vulnerability. Contact the repository owner privately through their GitHub profile and include:

- the affected version or commit;
- clear reproduction steps;
- expected and observed impact;
- any suggested mitigation.

Never include real travel records, booking documents, credentials, access tokens, or private media in a report.

## Current security boundaries

- The React renderer is treated as untrusted.
- Privileged database and filesystem operations belong in Rust.
- Tauri capabilities and CSP remain narrowly scoped.
- Secrets must not use `VITE_*` variables.
- Local single-profile data is not described as encrypted at rest unless encryption is explicitly implemented and verified.
- Public Windows builds will require code signing before distribution.
