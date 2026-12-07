# GameVault

A full-stack app for tracking the games you play. Import games from the RAWG catalog, rate and review them, and keep a personal backlog of what you want to play, are playing, have completed or dropped.

**Live demo:** https://game-vault-lilac-one.vercel.app

> This is a portfolio demo. Please don't sign up with a real email or a password you use elsewhere. Data may be reset at any time.

![The GameVault games page](docs/screenshot.jpg)

## Features

- **Game library:** browse and search every game in the vault, with average ratings and review counts.
- **RAWG import:** search the [RAWG](https://rawg.io/apidocs) catalog and import a game with one click. Each game can only be imported once.
- **Reviews:** rate a game from 1 to 5 stars, with an optional comment. One review per user per game, which you can edit or delete.
- **Personal backlog:** mark games as Wishlist, Playing, Completed or Dropped.
- **Accounts:** sign up and log in with JWT authentication. Passwords are hashed with bcrypt.

## Tech stack

| Part | Tools |
|---|---|
| Frontend | React, TypeScript, Vite, React Router, Tailwind CSS |
| Backend | Node.js, Express, TypeScript, Zod (validation), JWT |
| Database | PostgreSQL, Prisma ORM |
| Testing | Vitest, Supertest |
| Hosting | Vercel (frontend), Railway (API), Neon (database) |

## Credits

Game data and images are provided by [RAWG](https://rawg.io). GameVault is not affiliated with RAWG or any game publisher. Game titles and cover art belong to their respective owners.
