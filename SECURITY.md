# Security Policy

## Reporting a vulnerability

Do not open a public issue or pull request for a security problem. Use **Security → Report a vulnerability** on [decolua/9router](https://github.com/decolua/9router/security/advisories/new). Include the affected version, component or route, and reproduction steps.

Private reporting lets a fix ship before attack details become public.

## Supported versions

Only the latest release receives security fixes. Re-test against the current release before reporting.

## Scope

In scope: gateway, dashboard, CLI launcher, and published Docker image.

Priority areas include authentication and authorization, client-IP trust, SSRF, credential exposure, and command execution through plugin or installer features.

## Deployment hardening

- Change the default dashboard password.
- Leave `JWT_SECRET` unset to use the generated secret, or configure a unique random value.
- Keep login and API-key requirements enabled for network-reachable instances.
- Expose dashboard access through a tunnel only when needed.

## CI security gates

The repository CI runs deterministic security regression tests, a production dependency audit, dependency review when the dependency graph is enabled, and CodeQL analysis. Add a regression test to `tests/security-suite.txt` for each confirmed security fix.
