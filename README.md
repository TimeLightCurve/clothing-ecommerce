This is a [Next.js](https://nextjs.org/) ecommerce project (currently themed for stones/watches), set up so you can refactor it for a **clothing shop**.

## Requirements

- **Node.js >= 18.17.0** (required by Next.js 14). If you use [nvm](https://github.com/nvm-sh/nvm), run `nvm use` in the project root (`.nvmrc` is set to 18).

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Environment variables**

   Copy `.env.example` to `.env` if needed, or ensure `.env` has:

   - `MONGO_URI` – MongoDB connection string
   - `NEXTAUTH_SECRET` – NextAuth secret
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` / `STRIPE_SECRET_KEY` – Stripe keys (for payments)
   - `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` – optional, for Google sign-in

3. **Run the development server** (use Node 18+ in this folder)

   ```bash
   nvm use    # if you use nvm (uses .nvmrc)
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000). If you see "EMFILE: too many open files" warnings, the app still runs; to reduce them, run `ulimit -n 10240` in the same terminal before `npm run dev`, or increase your system's file descriptor limit.

   For production build and run:

   ```bash
   npm run build
   npm start
   ```

## Refactoring for a clothing shop

The app is a full ecommerce stack (products, cart, checkout, orders, sellers, reviews). To adapt it for clothing:

- **Content & copy**: Replace stones/watches wording with clothing (e.g. homepage components like `BestSellingWatches`, `WatchOfTheMonth`).
- **Product model**: Add or adjust fields (e.g. size, color, material) in `utils/models/Product.js` and related APIs.
- **Categories/filters**: Use or extend brand/category logic for clothing categories (e.g. tops, bottoms, accessories).
- **UI/theme**: Update branding, imagery, and styles in `app/`, `components/`, and `app/globals.css`.

## Learn more

- [Next.js Documentation](https://nextjs.org/docs)
- [Next.js Deployment](https://nextjs.org/docs/deployment)
