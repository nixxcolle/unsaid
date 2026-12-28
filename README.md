# Unsaid

Some feelings are better left unsigned.

A frontend prototype built with React, Vite, TypeScript, Tailwind CSS, Motion, Lucide and React Router. Open this folder in Antigravity. Use Node 22.16 or newer.

## Run

- Run `npm ci` on a fresh checkout, then `npm run dev`. In PowerShell you can use npm.cmd.
- Open the local URL from Vite. The footer links to the demo dashboard. Log in with any sample email and password, or register a mock profile.
- Run `npm run build` to type-check and generate dist. Run `npm run preview -- --port 4179` to serve that build. Visit http://localhost:4179/ online once, then try offline navigation or use the browser install command. PWA features require HTTPS or localhost. Static hosting needs an index.html rewrite for client routes.
- With preview running on 4179 and Chrome installed, run `npm run smoke` and `node mobile.cjs`. The scripts use isolated headless profiles, simulated microphone input or denied permissions, and local sample data.

## Routes

- / and /#how — introduction and feature tour
- /login, /register, /forgot-password — simulated account flows
- /dashboard, /inbox, /saved — personal link, received and bookmarked letters
- /write, /to/:username — composer and public recipient form
- /letters, /random — public wall and stranger letters
- /profile, /settings — profile and preferences

## Code

src/main.tsx owns routes and shared state. src/layouts holds navigation. src/pages contains screens, src/components reusable letter and audio controls, src/data the demo catalog, and src/hooks the local state model. src/styles and src/assets contain styling and illustrations. public contains app icons and a synthesized sample voice note. vite.config.ts configures manifest generation and service worker precaching.

## Local data

One browser-local demo profile is shared across mock sign-ins. Passwords and email addresses are discarded. Preferences, profile, bookmarks, read status, deletions and reactions use the unsaid localStorage key. Logout retains this demo state. Reset by clearing site data. Sample letters are bundled. /write posts to the browser-local wall, /to/:username stores private demo letters separately by username, and stranger sends are simulated. Voice notes are kept in memory until refresh. There is no server delivery or access control. The waveform is decorative. Song searches use the credential-free iTunes Search API for metadata, with remote artwork and a store link. Coverage and availability vary. Manual title and artist entry works offline. No message content is sent to the catalog.
