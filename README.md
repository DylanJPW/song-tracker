# SongTracker

[![Tests](https://github.com/DylanJPW/song-tracker/actions/workflows/tests.yml/badge.svg)](https://github.com/DylanJPW/song-tracker/actions/workflows/tests.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A full-stack web app for keeping track of the songs you're learning to play on guitar. Find any song through Spotify, sort it into **Want to learn**, **Learning** or **Learned**, log your practice, and see at a glance what to pick up next.

<!-- TODO: add a screenshot or short GIF of the dashboard here, e.g.
![SongTracker dashboard](docs/screenshots/dashboard.png)
-->

## Features

- **Search any song** via the Spotify Web API, with as-you-type suggestions and your recent searches. Fully usable from the keyboard.
- **Three learning lists**: Want to learn, Learning, and Learned. Move songs between them from the song page.
- **Practice tracking**: mark a song as practised today with one click. The dashboard shows what you practised most recently, the song you haven't touched in longest, your newest addition, and how many songs you've practised this month and in the last 30 days.
- **Per-song details**: capo position, difficulty, last practised, and date added.
- **Accounts**: registration and login with BCrypt-hashed passwords and stateless JWT authentication. When a session expires, the app logs you out cleanly instead of failing.

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, TanStack Query, React Router, React Hook Form, Valibot, Tailwind CSS 4 |
| Backend | Java 21, Spring Boot 4, Spring Security, Spring Data JPA, Bean Validation, jjwt |
| Database | PostgreSQL (Supabase); H2 for local development |
| External API | Spotify Web API (client credentials flow) |
| Testing | JUnit 5, Mockito, MockMvc, Vitest, Testing Library, Playwright |
| Tooling | GitHub Actions, JaCoCo, Biome (linting), Prettier (formatting) |

## Architecture

```mermaid
flowchart LR
    Browser["React SPA<br/>(Vite, TanStack Query)"] -- "REST + JWT" --> API["Spring Boot API"]
    API -- "JPA" --> DB[("PostgreSQL<br/>(Supabase)")]
    API -- "Search & track lookup" --> Spotify["Spotify Web API"]
```

- The **frontend** is a single-page app. API responses are validated at runtime with Valibot, so a backend change that breaks the contract fails loudly instead of rendering bad data.
- The **backend** is a stateless REST API. A JWT filter authenticates each request. When a song is saved, its details are copied from Spotify into the database, so your lists and dashboard load without calling Spotify.
- **Errors** are mapped centrally: invalid input → 400 with per-field messages, wrong credentials or expired session → 401, duplicate saves → 409, unknown track → 404, Spotify outage → 502.

<details>
<summary>API endpoints</summary>

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/api/users/register` | – | Create an account |
| POST | `/api/users/login` | – | Log in and receive a JWT |
| GET | `/api/users/currentUser` | ✓ | The logged-in user |
| GET | `/api/spotify/search?query=` | – | Search Spotify for tracks |
| GET | `/api/spotify/tracks/{spotifyId}` | – | A single track's details |
| GET | `/api/user-songs` | ✓ | Your saved songs |
| GET | `/api/user-songs/dashboard` | ✓ | Dashboard summary |
| POST | `/api/user-songs` | ✓ | Save a song to your lists |
| PATCH | `/api/user-songs/{id}` | ✓ | Update status, capo, difficulty or last practised |

</details>

## Running locally

**Prerequisites:** Java 21, Node.js 22+, pnpm 10+, and a [Spotify developer app](https://developer.spotify.com/dashboard) for API credentials.

**1. Backend** (runs on http://localhost:8080)

```bash
cd song-tracker-backend
cp .env.example .env   # then fill in your Spotify credentials and a JWT key
./mvnw spring-boot:run # on Windows: mvnw.cmd spring-boot:run
```

With no database settings, the backend uses a local H2 file database, so there's nothing else to install. To use PostgreSQL, set the `SPRING_DATASOURCE_*` variables in `.env`.

**2. Frontend** (runs on http://localhost:5173)

```bash
cd song-tracker-frontend
pnpm install
pnpm dev
```

The Vite dev server proxies `/api` requests to the backend.

## Testing

```bash
# Backend: unit, MockMvc and integration tests; fails below 80% coverage (JaCoCo)
cd song-tracker-backend && ./mvnw test

# Frontend: unit and component tests with coverage
cd song-tracker-frontend && pnpm test:ci

# Frontend: end-to-end tests (Playwright)
cd song-tracker-frontend && pnpm test:e2e
```

Every pull request and every push to `master` runs the backend tests and the frontend tests, lint, type check and format check in GitHub Actions.

## Roadmap

- [ ] Edit capo position and difficulty from the song page (already supported by the API)
- [ ] Full practice history (each session, not just the latest), shown as a graph across the year
- [ ] Goals, e.g. learn a set number of songs per month or year
- [ ] Import songs from your own Spotify playlists (Spotify login)
- [ ] Built-in guitar tuner using the microphone

## License

[MIT](LICENSE). The frontend was bootstrapped from the [Vitamin](https://github.com/wtchnm/Vitamin) template (MIT).