# Class Worlds

[![CI](https://github.com/jasirjaleel/class-worlds/actions/workflows/ci.yml/badge.svg)](https://github.com/jasirjaleel/class-worlds/actions/workflows/ci.yml)

A classroom reward game for UAE schools. The teacher gives points from their phone, and the class's blocky 3D world grows on the big screen. One game, six worlds, no student accounts.

**Live site:** https://class-worlds.vercel.app · **Try the demo, no sign-up:** https://class-worlds.vercel.app/play/demo

![The landing page](docs/images/landing.png)

## What it does

| On the big screen | On the teacher's phone |
|---|---|
| ![Dino Eggs on the class screen](docs/images/dino-eggs.png) | <img src="docs/images/remote-phone.png" alt="The remote on a phone" width="260"> |

- **Points with a reason.** The teacher picks why (homework, reading, hard work, kindness or helping), then taps a student. The class screen names the effort, not just "+1".
- **Everyone has a place.** Each student owns their own part of the world: an egg, a building, a balloon, a rocket.
- **One class goal.** All points fill one shared bar in four steps, and the whole class gets a moment when a step is finished.
- **Live in seconds.** A point given on the phone shows on the big screen within a few seconds. If a school network blocks the live connection, screens check every 10 seconds instead.
- **Progress page.** Each student's points this week, last week and in total, with this week's reasons.
- **Undo and Start fresh.** Take back a point given by mistake, or start the class from zero while keeping its history.
- **Demo class.** Anyone can try it at `/play/demo` with made-up students. The demo lives only in the visitor's browser and never touches the database.

## The six worlds

| World | Points start again | Class goal |
|---|---|---|
| Space Fleet | Every week | Reach it to discover Pluto |
| Hot Air Balloons | Every week | Reach it to paint a rainbow |
| Dino Eggs | Every week | Reach it to wake the volcano |
| Garden | Until Start fresh | Reach it to bring the butterflies |
| Build the City | Until Start fresh | Reach it to light up the city |
| Ship Voyage | Every week | Reach it to sail to Zanzibar |

Points are kept whatever world is showing, so a teacher can switch worlds at any time.

| Space Fleet | Build the City |
|---|---|
| ![Space Fleet](docs/images/space-fleet.png) | ![Build the City](docs/images/build-the-city.png) |

Screenshots show the demo class, with made-up names.

## Privacy

- Nicknames or player numbers only. Who is behind each one stays with the teacher, on paper.
- No student accounts, no ads, no tracking.
- Only invited teachers can sign in, and each teacher sees only their own classes.
- Class data is stored in Supabase in Frankfurt, Germany.
- Sound effects only, no music.

The full text is on the [privacy page](https://class-worlds.vercel.app/privacy).

## For teachers

See the [teacher guide](docs/teacher-guide.md): setting up a class, using the remote, and what Progress, Undo and Start fresh do.

## Set up

1. Create a Supabase project. In **Authentication > Sign In / Providers**, turn off **Allow new users to sign up**. Teachers are added by command instead.
2. Copy `.env.example` to `.env.local` and fill it in from the project.
3. Install and create the tables:

   ```bash
   npm install
   npm run db:migrate
   ```

4. Add a teacher. The temporary password is printed in your terminal, and nothing is emailed. They choose their own password at first sign-in.

   ```bash
   npm run add-teacher -- teacher@school.ae
   ```

5. Run it:

   ```bash
   npm run dev
   ```

## Everyday commands

| Command | What it does |
|---|---|
| `npm run add-teacher -- email` | Adds a teacher and prints a temporary password |
| `npm run add-teacher -- email --reset` | Gives a teacher who forgot their password a new temporary one |
| `npm run seed-demo -- email` | Adds a sample class to that teacher's account, for showing the game to someone |
| `npm run db:generate` | Creates a migration after changing `db/schema.ts` |
| `npm test` | Runs the tests, using an in-memory database |

Every push to GitHub runs the type check, lint, tests and a production build.

## How it fits together

Built with Next.js, Three.js, Supabase (login, Postgres, live updates) and Vercel.

- **Points are the truth and worlds are the skin.** `point_events` drives everything, so switching world keeps every student's points.
- **Permissions:** every class request goes through `lib/server/access.ts`, which checks that the signed-in teacher owns the class. The browser can't read the tables directly.
- **Live updates:** after each change the server sends "something changed" on a private Supabase Realtime channel. Screens then fetch the class from our API. If a school network blocks the live channel, screens fetch every 10 seconds instead, and rewards still play.
- **Demo class:** `lib/demoClass.ts` copies what the server does, and `lib/store.ts` keeps the demo in `localStorage`, shared between tabs, so the API is never called for it.
