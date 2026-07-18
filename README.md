# TypeRacer Clone - Real-time Multiplayer

A real-time multiplayer TypeRacer clone built with **Next.js**, **Zustand**, **Colyseus**, **Prisma**, and **SQLite**.
It uses **Bun** as the package manager and runtime.

## Features
- Real-time multiplayer racing with Colyseus.
- Dynamic random sentences generated per round.
- Live leaderboard showing WPM and accuracy.
- Persistent player statistics (Total Races, Best WPM) using SQLite.
- Fully end-to-end tested with Playwright.

## Getting Started

First, install dependencies using `bun`:

```bash
bun install
```

Next, generate the Prisma client and push the schema to SQLite:

```bash
bunx prisma db push
```

Then, run the development environment (this starts both the Next.js frontend and the Colyseus backend concurrently):

```bash
bun run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result. The backend WebSocket server runs on `ws://127.0.0.1:2567`.

## Running Tests

### End-to-End Tests (Playwright)

To ensure the frontend and backend interact correctly:

```bash
bunx playwright test
```

### Unit Tests (Vitest)

To run the Next.js frontend unit tests:

```bash
bun run test
```

## Built With
- **Next.js App Router**
- **Tailwind CSS**
- **Colyseus** (Multiplayer Engine)
- **Zustand** (Frontend State Management)
- **Prisma + SQLite** (Database)
- **Playwright** (E2E Testing)
- **Bun** (Runtime & Package Manager)
