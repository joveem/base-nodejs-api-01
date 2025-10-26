# Agent Playbook

This document captures expectations for anyone (human or automated) performing work in this
repository. Update it whenever process changes.

## Environment
- Target runtime: Node.js 20.x
- Package manager: npm 10.x (lockfile should remain committed)
- Source language: start with JavaScript; migrate to TypeScript only after aligning with stakeholders

## Conventions
- Respect `.editorconfig` for spacing and trailing whitespace rules
- Prefer ESM modules; use CommonJS only if interoperability demands it
- Place application code under `src/` and tests under `tests/`
- Keep scripts idempotent so they run cleanly in CI and local environments

## Workflow Tips
- When scaffolding new features, add minimal integration tests that hit exposed HTTP endpoints
- Record non-obvious decisions in this file so future contributors have context
- Before merging, run the full test suite (`npm test`) and any lint commands you introduce

## Open Questions
- Framework selection (Express, Fastify, Hapi, etc.)
- Observability stack (logging, metrics, tracing)
- Authentication/authorization approach
