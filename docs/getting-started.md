# Getting started

[Documentation](README.md) › Getting started

How to run the app on your computer, and work on it.

## Contents

1. [Requirements](#requirements)
2. [Installing](#installing)
3. [First run](#first-run)
4. [Developing](#developing)
5. [Tests](#tests)
6. [Linting](#linting)
7. [With an AI agent](#with-an-ai-agent)

## Requirements

- [Node.js](https://nodejs.org/), a current LTS release
- [Yarn](https://yarnpkg.com/)
- [anahita-services](https://github.com/anahitasocial/anahita-services),
  running on your computer: see its
  [getting started](https://github.com/anahitasocial/anahita-services/blob/main/docs/getting-started.md).
  Its nginx gateway answers at `http://localhost`. Its CORS rules allow
  `http://localhost:3000`, where this app runs.

## Installing

Install the packages, and make your `.env` file:

```sh
yarn install
cp .env.example .env
```

In `.env`, set the address of the local API:

```sh
REACT_APP_API_BASE_URL=http://localhost
```

For local development, the other values in `.env.example` work as they
are. [Configuration](configuration.md) describes every variable.

## First run

Start the app:

```sh
yarn start
```

The app opens at `http://localhost:3000`.

When you sign in, the app sends you to auth-service's sign-in page.
auth-service then sends you back to `http://localhost:3000/oauth/callback`.
anahita-services registers that address for the `anahita-web` OAuth client
when it seeds its clients, so you do not need to set it up. If sign-in
fails with a redirect error, check that the app is on port 3000. Then check
that nobody changed the client's seed.

The server's `REGISTRATION_MODE` decides whether the **Create account**
button shows. Nothing in this app decides it.

## Developing

`yarn start` runs the development server on port 3000, with hot reload.

In development, the Redux store also runs `redux-logger`, which logs every
action to the browser console. It also connects to the Redux DevTools
browser extension, if you installed it. A production build has neither.

The development server reads the `REACT_APP_*` values when it starts. After
you change `.env`, restart `yarn start`.

## Tests

```sh
yarn test          # run once
yarn test:watch    # again at every change
```

Each test is in a `__tests__` directory next to what it tests, and
[Vitest](https://vitest.dev) runs them. Most tests check plain modules, and
do not render components. For example, `src/containers/actors/Settings/__tests__/`
checks the settings tabs and the permission rules as data. That is why
several of those modules contain no JSX.

`src/__tests__/docsLinks.test.js` checks the links between the docs. It
fails on a link to a page that is not there, or to a `#heading` that the
page does not have.

## Linting

The code follows the Airbnb style guide (`.eslintrc.json`), with a few
changes. The change you see most: arrow functions always have a block body
(`arrow-body-style: always`).

Run the linter:

```sh
yarn lint
```

## With an AI agent

Anahita's MCP server gives the AI agent you use these docs and the API
reference. The agent then answers from them, not from memory. In Claude
Code, add it with one of these commands:

```sh
claude mcp add --transport http anahita https://mcp.anahita.io/mcp   # hosted
claude mcp add anahita -- npx -y anahita-mcp                          # on your computer
```

For Claude Desktop, Gemini, Cursor, VS Code and other agents, see
[Anahita MCP](https://github.com/anahitasocial/anahita-services/blob/main/docs/ai-agents.md).
