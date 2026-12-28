# Unsaid

Some feelings are better left unsigned.

A frontend prototype built with React, Vite, TypeScript, Tailwind CSS, Motion, Lucide and React Router. Open this folder in Antigravity. Use Node 22.16 or newer.

## Run

- Run `npm ci` on a fresh checkout, then `npm run dev`. In PowerShell you can use npm.cmd.
- Open the local URL from Vite. The footer links to the demo dashboard. Choose Maya or Risa June, or register a mock account. Use sample information only.
- Run `npm run build` to type-check and generate dist. Run `npm run preview -- --port 4179` to serve that build. Visit http://localhost:4179/ online once, then try offline navigation or use the browser install command. PWA features require HTTPS or localhost. Static hosting needs an index.html rewrite for client routes.
- With preview running on 4179 and Chrome installed, run `npm run smoke`, `node letters.cjs` and `node mobile.cjs`. The scripts use isolated headless profiles, simulated microphone input or denied permissions, and local sample data.

## Routes

- / and /#how — introduction and feature tour
- /login, /register, /forgot-password — simulated account flows
- /dashboard, /inbox, /saved — personal link, received and bookmarked letters
- /write, /to/:username — signed-in composer and personal link
- /letters, /random — public wall and stranger letters
- /profile, /settings — profile and preferences

## Code

src/main.tsx owns routes and shared state. src/layouts holds navigation. src/pages contains screens, src/components reusable letter and audio controls, src/data the demo catalog, and src/hooks the local state model. src/styles and src/assets contain styling and illustrations. public contains app icons and a synthesized sample voice note. vite.config.ts configures manifest generation and service worker precaching.

## Local data

Profiles, emails, letters, reactions and bookmarks use the unsaid.accounts.v2 localStorage key. Passwords are discarded. Use any password with a registered email. The app imports earlier data without treating old sender nicknames as dedication names. Clear site data to reset.

Visitors can browse and react. Sign in as Maya and send a letter with unsaid.app/to/risajune in the optional link field. Sign out in Settings, then select Risa June and check Inbox. The To field is just a dedication. An empty link publishes publicly in this browser. Inbox filtering is simulated and offers no security. There is no server or cross-device delivery. Recordings last until refresh.

Song search sends the query to Apple's iTunes Search API. Play lets you choose local audio the first time. Later plays use the selected file in this tab for the same profile. No audio is sent with a song dedication. Manual entry works offline.
