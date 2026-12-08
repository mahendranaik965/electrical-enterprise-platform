# Contributing

Thank you for helping improve the Electrical Enterprise Platform.

## Development principles

- Keep changes focused and reviewable.
- Follow the existing application architecture.
- Use TypeScript and Python type checking where applicable.
- Validate incoming API data.
- Enforce authentication, authorization, and organization isolation.
- Add or update tests for behavior changes.
- Document significant architectural decisions.
- Never commit secrets, private customer data, or production data.

## Branch strategy

- `main`: stable integration branch
- `feature/<short-description>`: new functionality
- `fix/<short-description>`: bug fixes
- `docs/<short-description>`: documentation changes

## Pull requests

A pull request should explain:

1. What changed?
2. Why is the change needed?
3. How was it tested?
4. Are database migrations required?
5. Are configuration or security implications introduced?

Do not merge untested changes into the stable branch.
