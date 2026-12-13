# Cinemane

*Your house of movies.*

A movie discovery site where you can browse films, filter them by genre, year and rating, leave reviews, rate films out of 10 and keep a personal watchlist. The UI is in Turkish and English.

It's two apps in one repo:

- **`FrontEnd/`**: Next.js 16 (App Router) and React 19
- **`backend/`**: a REST API built with Express that stores everything in JSON files

## What's in it

- Home page with a featured slider that plays a short clip for each film and crossfades between them, plus rows for popular, newest and top rated films
- Movie list with search, multi-genre filter, year and rating ranges, sorting and pagination. Filters are kept in the URL, so a filtered list can be shared as a link.
- Movie pages with a rating breakdown chart, likes, favorites, a watchlist button, threaded comments with spoiler hiding, and similar movies
- Profile page with your stats and recommendations based on the genres you like
- Turkish / English switch in the navbar. The choice is stored in a cookie, so pages are rendered on the server in the right language, including movie overviews and genre names.
- New accounts pick their language when signing up. The first login shows a short "Welcome" screen in that language, and each page gets a one-time guided tour that highlights the important parts. Both are remembered per account, so they never come back, even on another device.
- Profile photos can be uploaded from a computer or a phone gallery. The image is cropped and resized in the browser (about 30 KB) before it's saved.
- SEO: readable URLs (`/movie/drive-2011`), per-page metadata, canonical links, `sitemap.xml`, `robots.txt`, and JSON-LD for movies and breadcrumbs

## Running it locally

You need Node 18 or newer.

```bash
# 1. API (http://localhost:4000)
cd backend
npm install
npm start

# 2. Site (http://localhost:3000), in a second terminal
cd FrontEnd
npm install
npm run dev
```

The backend ships with seeded data in `backend/data/` (85 films, 23 genres, 40 accounts, comments and ratings). If that folder is empty when the server starts, it seeds itself.

The API also has its own docs once it's running:

- http://localhost:4000/docs: a quick reference with a "try it" console
- http://localhost:4000/swagger: the full OpenAPI spec

## Accounts

There's one `admin` account and 39 regular ones (`elif`, `mert`, `zeynep`, ...). Passwords are **not** in the repo. Running `npm run reset` in `backend/` rebuilds the data and prints a fresh random password for every account, once. To choose them yourself:

```bash
SEED_ADMIN_PASSWORD='...' SEED_USER_PASSWORD='...' npm run reset
```

Note that `reset` wipes everything, including accounts registered through the site.

## Environment variables

Both apps have a `.env.example`. Nothing is required locally, the defaults point at `localhost`.

**FrontEnd**

| Variable | Example | |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `https://your-api.onrender.com/api` | where the API lives |
| `NEXT_PUBLIC_SITE_URL` | `https://your-app.vercel.app` | optional: canonical URLs and the sitemap. On Vercel it defaults to the project's production domain, so it's only needed for a custom domain. |

`NEXT_PUBLIC_*` values are baked in at build time, so redeploy after changing them.

**backend**

| Variable | |
|---|---|
| `NODE_ENV` | set to `production` when deployed |
| `JWT_SECRET` | long random string. The server refuses to start in production without one. |
| `CORS_ORIGIN` | the site's URL (comma separated for more than one) |
| `JWT_EXPIRES_IN` | optional, defaults to `7d` |

## Deploying

The setup I use is the site on **Vercel** and the API on **Render**, both connected to this repo, so a push to `main` redeploys both.

1. **Render**: New > Blueprint, pick this repo. `render.yaml` sets up the service (root directory, build and start commands, health check), and Render generates `JWT_SECRET` on its own. The only thing it asks for is `CORS_ORIGIN`; put `*` for now.
2. **Vercel**: import the repo with root directory `FrontEnd` and set `NEXT_PUBLIC_API_URL` to the Render URL plus `/api`.
3. Once you have the Vercel URL, set `CORS_ORIGIN` on Render to it (no trailing slash).

A couple of things to know about Render's free plan:

- The service sleeps after 15 minutes without traffic, so the first request after that takes a while.
- The disk isn't persistent. Anything written after a deploy or restart (new users, comments, likes) is gone, and the data goes back to what's in git. That's fine for a demo. For real use, move the data layer to a database (`backend/src/db/` is the only place that touches files).

## Security notes

- Passwords are hashed with bcrypt. New passwords need at least 8 characters.
- Login and sign-up are rate limited per IP: 10 logins per 15 minutes, 10 sign-ups per hour.
- In production the API won't start with the default JWT secret, and it ignores `?token=` in the URL.
- Both apps send the usual hardening headers (`nosniff`, `X-Frame-Options`, HSTS, and so on).
- Login, profile and watchlist pages are `noindex`.
- One known trade-off: the auth token lives in a regular cookie that client code reads in order to call the API, so it isn't `httpOnly`.

## Project layout

```
FrontEnd/
  app/            pages (home, movie list, movie/[slug], login, register, profile, watchList)
  components/     navbar, home page, language switcher, welcome screen and page tours (onboarding/)
  lib/            site config, translations (i18n.js), featured video map
  public/         featured slider clips
backend/
  src/            routes, controllers, services, middleware, JSON file db
  scripts/        seed script and source data
  data/           the "database"
```

## Credits

Film titles, cast, overviews and posters come from Wikipedia. Ratings, comments and users are generated. Trailer clips belong to their studios and are only used here as part of a non-commercial student project.
