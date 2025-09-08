# Imageboard - NIGGA SCIENCE

A minimal imageboard-style site with pinned posts on top, user posts below, editable theme and branding, and a site-wide music player. Built with Express and a static frontend (no DB, JSON files only).

## Features

- Pinned posts always shown first; new user posts appear below
- Create, edit, delete posts; pin/unpin posts
- Dark 4chan-inspired theme with neon accents
- Board branding with logo and editable title
- Site-wide music player (URL, autoplay, loop, volume)
- Theme customization (primary color, background color)

## Tech Stack

- Backend: Node.js + Express
- Storage: JSON files in `data/`
- Frontend: HTML/CSS/JS (no framework)

## Getting Started

1) Install Node.js LTS
2) Install dependencies and run the server

```powershell
cd backend
npm install
npm start
```

3) Open the site:

```
http://localhost:3000
```

## Project Structure

```
.
├─ backend/
│  ├─ package.json
│  └─ server.js
├─ public/
│  ├─ index.html
│  ├─ styles.css
│  ├─ app.js
│  ├─ logo.svg
│  └─ bg.gif               # put your background GIF here
└─ data/
   ├─ posts.json           # pinned + user posts
   └─ settings.json        # theme, board name, site audio
```

## How It Works

- The server serves static files from `public/` and exposes JSON APIs:
  - `GET /api/posts` → `{ pinned: Post[], user: Post[] }`
  - `POST /api/posts` → create a user post: `{ title?, content?, imageUrl? }`
  - `PUT /api/posts/:id` → update a post
  - `DELETE /api/posts/:id` → delete a post
  - `POST /api/posts/:id/pin` → move from user → pinned
  - `POST /api/posts/:id/unpin` → move from pinned → user
  - `GET /api/settings` → current settings
  - `PUT /api/settings` → update settings (theme, boardName, siteAudio)

- Storage: `data/posts.json` and `data/settings.json` are read/written on every change.

## Customization

### Board Title

- Change in the UI header field and click Save Theme
- Or edit `data/settings.json`: `{"boardName": "Your Title"}`

### Colors (Theme)

- Use the color pickers in the header and click Save Theme
- Or edit `data/settings.json` under `theme`:

```json
{
  "theme": {
    "primary": "#79ffa8",
    "background": "#15181c"
  }
}
```

### Fonts

- Headings use Space Grotesk; body uses Inter.
- Imports are in `public/index.html`. To change, adjust the Google Fonts link and update CSS vars `--font-heading` and `--font-body` in `public/styles.css`.

### Logo

- Replace `public/logo.svg` with your own brand image.

### Background GIF + Overlay

- Put your file at `public/bg.gif`. It is centered and covers the viewport.
- Overlay opacity controlled in `public/styles.css` at `body::before` (`rgba(0,0,0,0.5)`).

### Site-wide Music

- Bottom-right panel: set URL, Autoplay/Loop, Volume, then Save Audio.
- Saved to `data/settings.json` under `siteAudio`:

```json
{
  "siteAudio": {
    "url": "https://example.com/track.mp3",
    "autoplay": true,
    "loop": false,
    "volume": 0.5
  }
}
```

Note: Browsers may restrict autoplay without user gesture. Clicking Save Audio attempts playback.

## Posting & Moderation

- Create a post in the composer. You can include a title, text, and an image URL.
- Use Pin/Unpin on a card to move posts between sections.
- Edit/Delete per card. All changes persist to `data/posts.json`.

## Deploying

- Behind a reverse proxy (nginx/Caddy), point to the Node server (port 3000 by default).
- For production, consider moving from JSON files to a database and adding auth for moderation actions.

## Troubleshooting

- Node not found: install Node.js LTS and restart your terminal.
- Port in use: set `PORT=8080` (or any free port) before starting.
- CORS errors: the server enables CORS by default; if hosting frontend separately, ensure origins are allowed.

## License

MIT
