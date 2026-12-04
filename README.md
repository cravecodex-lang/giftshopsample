# Lina's Mr & Mrs Gifts

Responsive React storefront with contact-enquiry, catalog, and commerce APIs backed by MongoDB.

## Setup

1. Copy `.env.example` to `.env`.
2. Set `MONGODB_URI` to a MongoDB database you control.
3. Set a private `ADMIN_EMAIL` and `ADMIN_PASSWORD` (at least 12 characters) for the initial super administrator. Do not commit the `.env` file.
4. Add the real business contact values and URLs to the `VITE_CONTACT_*` variables. Leave unknown details blank; the site shows that they are not configured.
5. Install dependencies with `npm install`.
6. Run the website and API together with `npm run dev`.

If the Node.js DNS resolver rejects MongoDB Atlas SRV lookups on a local network, set `MONGODB_DNS_SERVERS` in `.env` to reachable DNS server addresses (for example, `8.8.8.8,1.1.1.1`). Leave it unset when the system resolver works.

The Vite development server proxies `/api` requests to the Express API on port `5000`. To run only the frontend, use `npm run dev:client`. To run the API separately, use `npm run server`.

## Customer Google sign-in

Create a Google OAuth **Web application** client ID in Google Cloud Console. Add `http://localhost:5173` and the deployed storefront origin to its authorized JavaScript origins, then set `GOOGLE_CLIENT_ID` in the local `.env` file and in the Render API environment. The frontend loads this public client ID from the API; no Google client secret is needed. Google sign-in verifies the ID token on the server and stores the account in `customerlogin` and the admin `customers` collection.

## Contact enquiries

`POST /api/contact` validates and stores contact messages in the `ContactEnquiry` MongoDB collection. Enquiries contain the customer name, email, phone, subject, and message. Authorized administrators can review these messages in the `/admin26/` workspace.

The contact form requires the API and MongoDB to be available. The API returns a clear service-unavailable response when `MONGODB_URI` is missing or MongoDB cannot be reached.

## Admin workspace

The `/admin26/` route provides database-backed administrator sign-in, session management, administrator roles, contact enquiries, products, categories, inventory, orders, customers, discounts, reviews, and store settings. The dashboard date picker filters enquiry counts and paid revenue for the selected range (up to 366 days). The first `super_admin` account is created in the `adminlogin` collection when the API connects to MongoDB if `ADMIN_EMAIL` and `ADMIN_PASSWORD` are configured. Passwords are stored as scrypt hashes, not plaintext. Use a password with at least 12 characters; keep these values private in `.env` locally and in the deployment platform's environment settings.

The admin API supports login, logout, session inspection/revocation, profile and password changes, administrator account management for super admins, and paginated enquiry search. Built-in products and categories are imported into their MongoDB collections at local API startup or on the first admin API request, using insert-only upserts so existing records and edits are preserved. Product edits are stored as MongoDB records; new products are saved to Collection products and automatically flagged for the New Arrivals storefront section. Product/category deletion is a reversible storefront hide. Order creation validates current server-side prices, reserves tracked stock, records customer and coupon aggregates, and supports cash on delivery. Razorpay Checkout is available only when `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` are configured with test credentials; otherwise online payment is explicitly unavailable. Submitted reviews stay private until an administrator approves them. The API uses hashed passwords and opaque, HttpOnly session cookies. Password recovery by email still needs an email provider. When the frontend is deployed on Vercel and the API on Render, `vercel.json` rewrites same-origin `/api/*` requests to the Render API; local development uses the Express server and Vite `/api` proxy.

## Render deployment

## Deploy the backend to Render with the Vercel frontend

1. In Render, create a **Blueprint** from this repository and apply the included `render.yaml`. It creates a Node Web Service with `npm ci`, `npm start`, and `/health` health checks.
2. Set the prompted Render variables: `MONGODB_URI`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`. Use the MongoDB Atlas connection string and a private admin password of at least 12 characters. Keep credentials in Render's environment settings; never commit them. Set `GOOGLE_CLIENT_ID` to enable Google sign-in. Optionally add `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` if online payments are needed.
3. Wait for the Render service to deploy and for `/health` to report healthy. Copy the service's origin, for example `https://giftshopsample-api.onrender.com` (do not add `/api`).
4. Commit and push the Vercel rewrite in `vercel.json` to the branch used by the Vercel project, then redeploy the frontend. The rewrite keeps browser requests same-origin, so no Vercel API URL environment variable or CORS configuration is needed.

The Vercel rewrite forwards API requests and admin session cookies to Render, so frontend calls remain same-origin. Allow Render to connect to MongoDB Atlas using the database network-access settings. The Render server starts only after MongoDB connects successfully. Free Render services may sleep when idle, so the first request after inactivity can take longer.

Commerce records are created only by real admin actions or customer submissions; the application does not seed demo products, orders, customers, coupons, or reviews. Do not test order placement against a database shared with production.

For a frontend-only dashboard preview during local development, open `/admin26/preview`. It uses sample data, does not authenticate, and does not call the admin API. The preview route is unavailable in production; real admin sign-in still requires MongoDB and configured administrator credentials.

## Build

- `npm run build` creates the production frontend bundle.
- `npm run lint` runs Oxlint.
