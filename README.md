# 💘 BeMine

**Ask the question. Let them decide. Make it memorable.**

BeMine is a website for proposing to (or teasing) your partner or crush. You write a question, pick a vibe, and get a private link to share. The recipient opens a sealed envelope, sees your question with a GIF, and can press **No** as many times as they like. Each No reveals your next line and a more dramatic GIF while the **Yes** button quietly grows.

Inspired by the ending of [ValentineWebsite](https://github.com/Souvik8426/ValentineWebsite).

---

## Table of Contents

- [How It Works](#-how-it-works)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [API](#-api)
- [Local Development](#-local-development)
- [Deploy to Netlify](#-deploy-to-netlify)
- [Credits](#-credits)

## 💌 How It Works

1. **Write** your question and up to 8 "No" lines.
2. **Pick a vibe**: 💖 Romantic or 😏 Tease.
3. **Share** the private link (copy, WhatsApp, native share sheet, or QR code).
4. **Watch the results** on your private results page.

On the recipient's side:

- They open the sealed envelope and see the question with a GIF.
- Each **No** shows your next line and a more dramatic GIF, while **Yes** grows.
- Once the lines run out, the **No** button runs away from the cursor or finger. After 3 escapes it turns into a second **Yes**.
- **Yes** triggers a confetti celebration and your message.

---

## ✨ Features

### 🎨 Two Complete Themes

| Theme | Mood | Look |
| --- | --- | --- |
| 💖 **Romantic**, "Velvet Night" | Soft and dreamy | Animated WebGL mesh-gradient background, glass cards, Instrument Serif type |
| 😏 **Tease**, "Candy Chaos" | Playful and cheeky | Dotted cream background, sticker cards with hard shadows, Bricolage Grotesque type |

Switching themes uses a circular View Transition reveal.

### 📱 Live Preview

- A playable phone-mockup preview updates while you write. Try the game before you send it.
- On mobile, the preview lives in a drawer.

### 🧩 Writing Tools

- Up to **8 "No" lines**, reorderable by drag and drop.
- 🎲 **Idea suggestions** when you're stuck.
- **Per-step GIF shuffle** if the first pick doesn't land.

### 🎞️ Smart GIF Matching

GIFs are matched automatically to the energy of each line, using:

- **Theme mood**: Romantic or Tease.
- **Escalation step**: ask → unsure → pleading → dramatic → begging → celebrate.
- **Keywords** in the text, for example `dinner` → date, `please` → please, `😭` → crying.

Matching happens when the link is created and the chosen GIFs are stored with it, so **opening a link costs zero GIPHY calls**.

GIPHY is accessed through a server-side proxy with a `pg-13` rating. If no API key is set, built-in animated emoji art is used instead.

> **Note:** Tenor's API was shut down in June 2026, which is why BeMine uses GIPHY.

### 🔐 Links

- **Link IDs** are 10 random characters from `A–Z a–z 0–9`, generated with `crypto.getRandomValues` and rejection sampling. That gives roughly **8 × 10¹⁷** possibilities.
- **Links expire after 48 hours.** Expiry is checked on every read (the server returns `410` and deletes the record), and an hourly scheduled cleanup function removes anything left behind.

### 📊 Private Results Page

Your results link (`/r/<id>?s=<secret>`) shows:

- Whether the recipient has opened the link
- Whether they said yes
- How many times they pressed No
- How long they took to decide

The page auto-refreshes every 15 seconds. The secret is compared in constant time.

### 🔗 Sharing

- Copy the link, share to **WhatsApp**, open the **native share sheet**, or show a **QR code**.
- Link previews use a card image (`og.jpg`) that **doesn't reveal the question**.

### 🛡️ Safety

- **Strict server-side validation**: length limits, and only `https` media URLs from `*.giphy.com` are accepted.
- **Rate limiting**: 20 links per hour per IP. IPs are stored only as a salted SHA-256 hash.
- **Security headers**: a Content Security Policy plus standard hardening headers.
- **Privacy**: link pages are marked `noindex`.
- **Accessibility**: honours `prefers-reduced-motion`.

---

## 🧰 Tech Stack

**Frontend**

- React 18, Vite 7, TypeScript
- Tailwind CSS v4
- Motion (framer-motion) for animation
- Radix UI primitives, shadcn-style components built with class-variance-authority
- `@paper-design/shaders-react` for the WebGL background
- `canvas-confetti` for celebrations
- `sonner` for toasts, `vaul` for drawers
- `qrcode.react` for QR codes, `lucide-react` for icons

**Backend**

- Netlify Functions (v2)
- Netlify Blobs for storage

**Why Netlify Blobs?** It's free, built into Netlify with no extra account, and it never pauses for inactivity (unlike some free database tiers, such as Supabase). Records are tiny JSON documents, which is all BeMine needs.

---

## 🗂️ Project Structure

```text
BeMine-/
├── shared/
│   └── types.ts              # Types and limits shared by frontend and backend
├── netlify/
│   ├── functions/
│   │   ├── api.ts            # All /api/* routes
│   │   └── cleanup.ts        # Hourly scheduled cleanup
│   └── lib/
│       ├── handlers.ts       # Route handlers and router
│       ├── store.ts          # Netlify Blobs (or local .data/ folder in dev)
│       ├── validate.ts       # Input validation
│       └── ids.ts            # Link ID generation
├── src/
│   ├── pages/
│   │   ├── Create.tsx        # Write and preview a proposal
│   │   ├── Proposal.tsx      # The recipient's experience
│   │   ├── Result.tsx        # Private results page
│   │   └── Gone.tsx          # Expired or missing link
│   ├── components/
│   │   ├── ProposalGame.tsx  # The Yes/No game
│   │   ├── Envelope.tsx      # Sealed envelope intro
│   │   ├── GifView.tsx       # GIF or emoji-art display
│   │   ├── create/           # Builder UI pieces (preview, theme picker, share view, ...)
│   │   ├── effects/          # Background, sparkles, rolling numbers
│   │   └── ui/               # Base UI primitives
│   └── lib/
│       ├── gifQuery.ts       # Energy-based GIF matching
│       ├── presets.ts        # Default lines per theme
│       ├── theme.tsx         # Theme provider and switch
│       ├── gifStore.ts       # GIF state handling
│       └── api.ts            # Frontend API client
├── netlify.toml              # Build, functions, redirects and headers
└── package.json
```

---

## 🔌 API

| Method | Path | What |
| --- | --- | --- |
| `POST` | `/api/create` | Body is a `ProposalInput`. Returns `201 {id, resultSecret, expiresAt}`. Errors: `400` invalid, `413` too large, `429` rate limited |
| `GET` | `/api/p/:id` | Public proposal. Errors: `404 not_found`, `410` expired |
| `POST` | `/api/p/:id/answer` | Body `{noCount}`. Records the first Yes |
| `GET` | `/api/r/:id?s=secret` | Results for the creator |
| `GET` | `/api/gif?q=&mood=` | GIPHY search proxy. Returns `{gifs:[], configured:false}` when no key is set |

---

## 🛠️ Local Development

```bash
npm install
npm run dev
```

Then open **http://localhost:5173**.

The Vite dev server serves `/api/*` with the same handlers used in production, and stores data in a local `.data/` folder. You don't need the Netlify CLI.

**Optional:** get real GIFs locally by passing your GIPHY key:

```bash
GIPHY_API_KEY=your_key npm run dev
```

### Other Scripts

| Command | What it does |
| --- | --- |
| `npm run typecheck` | Type-checks the app, the Node config and the Netlify functions |
| `npm run build` | Type-checks, then builds the site into `dist/` |
| `npm run preview` | Serves the production build locally |

---

## 🚀 Deploy to Netlify

1. **Get a free API key** at [developers.giphy.com](https://developers.giphy.com). Create an app and copy its API key.
2. **Import the site** in Netlify: *Add new site* → *Import from Git* → pick this repo. Build settings come from `netlify.toml` (build `npm run build`, publish `dist`).
3. **Add the key**: *Site configuration* → *Environment variables* → add `GIPHY_API_KEY`.
4. **Deploy.** Netlify Blobs and the hourly cleanup function work automatically. There's nothing else to configure.

---

## 🙌 Credits

Built by [Souvik Ruhidas](https://github.com/Souvik8426).

GIFs powered by GIPHY.
