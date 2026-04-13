# Meta Developer Dashboard

Full-stack MERN application for mastering Meta Platform APIs.

## Monorepo Layout

```
meta-dev-dashboard/      ← single .git here (monorepo root)
├── client/              ← React 18 + Vite + TypeScript + Tailwind
│   └── src/
│       ├── components/
│       ├── context/
│       ├── hooks/
│       ├── pages/
│       ├── services/
│       ├── types/
│       └── utils/
├── server/              ← Node.js + Express + TypeScript + Mongoose
│   └── src/
│       ├── config/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── services/
│       ├── types/
│       └── utils/
├── docs/
├── .gitignore           ← one file covers both client/ and server/
├── package.json         ← root workspace scripts
└── README.md
```

> **One `.git` at root** — standard monorepo pattern.
> `/client` and `/server` share one commit history.

## Quick Start

```bash
npm run install:all
cp server/.env.example server/.env
cp client/.env.example client/.env
npm run dev
```

## Branch Strategy

```
main      — stable releases only (tagged)
develop   — integration branch
chore/*   — tooling, setup
feat/*    — new features
fix/*     — bug fixes
```
