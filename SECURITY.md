# Security Policy

## Reporting a vulnerability

Do not publish exploitable vulnerability details, credentials, personal data, or customer information in public issues.

Report suspected security vulnerabilities privately to the repository owner through an appropriate private communication channel.

Include:
- A clear description of the issue
- Steps to reproduce it
- Potential impact
- Relevant logs or screenshots with secrets and personal data removed

## Security expectations

- Never commit credentials, tokens, private keys, or production environment files.
- Validate and authorize every API operation on the server.
- Enforce organization-level data isolation.
- Apply least-privilege access.
- Protect file uploads and document access.
- Keep dependencies and container images updated.
- Record security-relevant actions in audit logs.
- Test backup restoration and incident recovery.

## AI safety

AI-generated technical recommendations require appropriate human review. AI must not independently authorize safety-critical electrical operations or regulatory approvals.
