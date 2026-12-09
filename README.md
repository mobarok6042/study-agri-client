# Study Agri — Client

The web app for **Study Agri**, a farm management and animal nutrition platform. It has a public landing page that explains animal feeding, and a private dashboard where farmers record their farm, cattle, feed ingredients and concentrated feed recipes, and see the running cost of every animal.

This repository is the React front end. The API lives in [study-agri-server](https://github.com/mobarok6042/study-agri-server).

## Features

**Public site**
- Landing page with animal food guide, nutrition chart, mission and vision, and FAQ
- Contact form for complaints and opinions, delivered to email by the server through Brevo
- Email/password and Google sign-in, with a sign-in prompt for signed-out visitors
- Light and dark themes

**Farm dashboard** (requires sign-in)
- **Farm profile:** farm details, display photo, cover photo and a photo gallery
- **Cattle:** add cattle (cows and goats) with breed, buying price, weight and photo; view the list and each animal's detail page
- **Rations:** per-animal feed plans made of fodder, ingredients or concentrated feed, with a day-by-day cost that updates when the ration or the ingredient prices change
- **Weight log:** record weights over time; daily food cost follows the current weight
- **Sell cattle:** close an animal's record with a sale price
- **Ingredient prices:** dated price history per ingredient, with a chart
- **Concentrated feed calculator:** build and save concentrated feeds from granular and supplement ingredients (granular must total 100%; fodder is used in rations instead)

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | React 18, Vite 5 |
| Routing | React Router 7 |
| Styling | Tailwind CSS 4, shadcn/ui (Base UI), lucide-react icons |
| Auth | Better Auth client |
| Email | Brevo, sent by the server API |
| Hosting | Vercel |

## Project structure

```
src/
├── components/        Landing page sections, navbar, footer, dashboard layout and dialogs
│   └── ui/            shadcn/ui components
├── lib/               API helper, auth client, contact details, theme and formatting helpers
├── pages/             Home, sign in, sign up
│   └── dashboard/     Farm profile, cattle list and detail, ingredient prices, concentrated feed, sell cattle
├── App.jsx            Routes
└── main.jsx           Entry point
```

## Getting started

### Prerequisites

- Node.js 20 or newer
- The server running locally on port 4000 (see the [server README](https://github.com/mobarok6042/study-agri-server#readme)). The Vite dev server forwards `/api` requests to it.

### Install and run

```bash
npm install
npm run dev
```

The app opens at `http://localhost:5173`. The port is fixed so that the Google sign-in redirect URI keeps working.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with API proxying |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Serve the production build locally |

## Configuration

The client has no required environment variables. Email (contact form and password reset) is sent by the server through Brevo, so no email keys belong in the client. Configure them in the server's `.env` (see the server README).

Contact details shown on the site (email, phone, location) and the developer credit live in [`src/lib/contact-info.js`](src/lib/contact-info.js).

## Deployment

The client is a static site and deploys to Vercel with `vercel.json`:

- `npm run build` produces `dist/`.
- Requests to `/api/*` are forwarded to the API. The current destination is set in `vercel.json` under `rewrites`. Update it if the server URL changes.
- Every other path returns `index.html`, so client-side routes such as `/dashboard/cattle-list` work when reloaded.

Because `/api` is forwarded through the client's own domain, the sign-in session cookie stays same-origin. Set the server's `BETTER_AUTH_URL` to the client's public URL.

## Author

Developed by [Mobarok hossen](https://mhossen.dev).
