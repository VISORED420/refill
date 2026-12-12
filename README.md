# RE:FILL

An independent RE:FILL landing page built with Next.js, TypeScript, Tailwind, Framer Motion, and React Three Fiber. The bottle is modeled in code. The background, product grid, and WebGL fallback use generated concept imagery in `public/media`.

## Run locally

Use Node.js 22.13 or newer.

```sh
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Run `npm run build` to check and compile the production build, then `npm start` to serve it.

## Configure the storefront

Copy `.env.example` to `.env.local` and enter the official priority number, support email, four shop locations, social URLs, and verified durability rating. Replace concept images with official photography in `public/media` and update the product entries in `app/catalog.ts` for any changes to the catalog or SKUs.

`REFILL_INVENTORY_URL` is a server-side URL for a feed with a top-level `quantities` object keyed by the catalog SKUs. `REFILL_INVENTORY_TOKEN` is an optional bearer token. The page requests current quantities on load, on window focus, and every 30 seconds. Counts from one through five display as low stock. Without a feed, the page labels its sample inventory.

Feedback, bulk inquiries, and newsletter signups are saved to `submissions.sqlite` in `REFILL_DATA_DIR` (default `.data`). The `submissions` table has `kind`, `email`, `payload` (JSON), and `created_at` columns. Use a Node server with a persistent writable disk. Submissions stay in that database until a team member exports them or connects a mail or mailing-list service.
