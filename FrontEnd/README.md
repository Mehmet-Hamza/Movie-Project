# Movie Project: frontend

Next.js 16 app for the movie site. See the [main README](../README.md) for the full picture.

```bash
npm install
npm run dev      # http://localhost:3000, expects the API on :4000
npm run build    # production build, same as what Vercel runs
```

Settings go in `.env.local` (see `.env.example`).

A few pointers:

- All UI text is in `lib/i18n.js`. When adding a string, add it to both the `tr` and `en` blocks.
- Server components get translations with `getTranslations()` from `lib/i18n-server.js`, client components use the `useLanguage()` hook.
- The featured slider clips are mapped by movie slug in `lib/featuredVideos.js`.
