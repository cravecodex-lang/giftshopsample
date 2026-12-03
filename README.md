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

## Contact enquiries

`POST /api/contact` validates and stores contact messages in the `ContactEnquiry` MongoDB collection. Enquiries contain the customer name, email, phone, subject, and message. Authorized administrators can review these messages in the `/admin26/` workspace.

The contact form requires the API and MongoDB to be available. The API returns a clear service-unavailable response when `MONGODB_URI` is missing or MongoDB cannot be reached.

## Admin workspace

The `/admin26/` route provides database-backed administrator sign-in, session management, administrator roles, contact enquiries, products, categories, inventory, orders, customers, discounts, reviews, and store settings. The dashboard date picker filters enquiry counts and paid revenue for the selected range (up to 366 days). The first `super_admin` account is created in the `adminlogin` collection when the API connects to MongoDB if `ADMIN_EMAIL` and `ADMIN_PASSWORD` are configured. Passwords are stored as scrypt hashes, not plaintext. Use a password with at least 12 characters; keep these values private in `.env` locally and in the deployment platform's environment settings.

The admin API supports login, logout, session inspection/revocation, profile and password changes, administrator account management for super admins, and paginated enquiry search. Built-in products and categories are imported into their MongoDB collections at local API startup or on the first admin API request, using insert-only upserts so existing records and edits are preserved. Product edits are stored as MongoDB records; new products are saved to Collection products and automatically flagged for the New Arrivals storefront section. Product/category deletion is a reversible storefront hide. Order creation validates current server-side prices, reserves tracked stock, records customer and coupon aggregates, and supports cash on delivery. Razorpay Checkout is available only when `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` are configured with test credentials; otherwise online payment is explicitly unavailable. Submitted reviews stay private until an administrator approves them. The API uses hashed passwords and opaque, HttpOnly session cookies. Password recovery by email still needs an email provider. On Vercel, the API is served by `api/[...path].js`; local development uses the Express server and Vite `/api` proxy.

## Render deployment

Create a Render Web Service for this repository with `npm install` as the build command and `npm start` as the start command. Add `MONGODB_URI`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` as Render environment variables; optionally set `ADMIN_NAME`. Add Razorpay test credentials only if online test checkout is needed. Use a reachable MongoDB connection string and configure the database provider's network access to allow connections from Render. The server will only start listening after MongoDB connects successfully.

Commerce records are created only by real admin actions or customer submissions; the application does not seed demo products, orders, customers, coupons, or reviews. Do not test order placement against a database shared with production.

For a frontend-only dashboard preview during local development, open `/admin26/preview`. It uses sample data, does not authenticate, and does not call the admin API. The preview route is unavailable in production; real admin sign-in still requires MongoDB and configured administrator credentials.

## Build

- `npm run build` creates the production frontend bundle.
- `npm run lint` runs Oxlint.
