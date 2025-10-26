# Base Node.js API Starter

This repository is the seed for a lightweight Node.js REST API service. It is intentionally
minimal so you can plug in frameworks such as Express, Fastify, or Hapi and build from there.

## Prerequisites
- Node.js 20.x or newer
- npm 10.x (feel free to swap for pnpm or yarn if the team standard changes)

## Getting Started
1. Install dependencies: `npm install`
2. Create the application entry point under `src/` (for example `src/index.js` or `src/index.ts`)
3. Add a start script in `package.json`, e.g. `"start": "node src/index.js"`
4. Run the service locally: `npm start`

## Development Guidelines
- Follow the formatting rules enforced by `.editorconfig`
- Prefer small, focused modules and pure functions
- Add tests alongside any new behavior (Jest or Vitest are common choices)
- Document noteworthy architectural decisions in `AGENTS.md`

## Next Steps
- Decide on the HTTP framework (Express/Fastify/etc.)
- Add linting/formatting tooling (ESLint, Prettier)
- Configure CI pipelines for tests and static analysis
