# WedPlan — Role-Based Wedding Planning Platform

**WedPlan** is a full-stack, role-based wedding planning platform connecting **Customers**, **Wedding Vendors**, and **Administrators**. Couples can discover curated wedding services, filter by category/location/price, and track booking requests; vendors can publish services, manage inquiries, and upgrade to Premium via Stripe Checkout; and administrators oversee users, moderate listings, and audit verified transactions.

## Links

- **Live Website:** `[LIVE_WEBSITE_URL — replace after Vercel deployment]`
- **Live API:** `[LIVE_API_URL — replace after Vercel deployment]`
- **Client Repository:** https://github.com/sazzad-hossen9/wedplan-client
- **Server Repository:** https://github.com/sazzad-hossen9/wedplan-server

## Important Features

- **Role-Based Authentication (Better Auth + JWT):** Email/password registration with password strength validation, Google OAuth, customer/vendor role selection (admin accounts are never publicly registrable), and automatic JWT forwarding to the Express API.
- **Public Marketplace & Advanced Browse:** Animated botanical Home page with featured approved services, 6 wedding categories, Why Choose WedPlan, and Testimonials; public Browse Services page with keyword search, category filter, location filter, and ascending/descending price sorting.
- **Protected Service Details & Booking System:** Multi-image gallery, vendor profile with conditional Premium badge, and authenticated customer booking form with server-side duplicate prevention, anti-self-booking, and anti-admin-booking rules.
- **Customer Dashboard:** Overview KPIs (Total, Pending, Accepted, Rejected), My Bookings table with details modal and pending-only cancellation, and Profile Settings with server-side ImgBB photo upload.
- **Vendor Dashboard:** Overview KPIs (Total Services, Active Services, Pending Requests, Accepted Bookings, Subscription Plan), Add Service with ImgBB multi-image upload, My Services with edit/delete/availability toggle and server-enforced Free plan limit (max 3 active services), Booking Requests with one-time Accept/Reject, and Stripe Checkout Subscription management.
- **Admin Dashboard:** Overview KPIs (Total Users, Vendors, Customers, Services, Pending Services, Transactions), Manage Users with search/role filter/details/instant block & unblock, Manage Services with approve/reject/delete, and read-only Transactions ledger.
- **Verified Stripe Subscriptions:** Recurring monthly Premium upgrade via Stripe Checkout; Premium access activates **exclusively** after verified Stripe webhook events.

## Technology Stack

- **Frontend:** Next.js 16 (App Router, TypeScript), React 19, Tailwind CSS v4, shadcn/ui (Base UI), Motion, Sonner toasts, Lucide Icons
- **Authentication:** Better Auth (`@better-auth/mongo-adapter`, `jwt` plugin, Google OAuth)
- **Backend API:** Express.js 5, MongoDB, `jose` (JWKS JWT verification)
- **Payments:** Stripe Checkout & Webhooks (Test Mode)
- **Image Hosting:** ImgBB via server-side Next.js Route Handler (`/api/upload`)

## Environment Variables

Create a `.env` file in the client root (see `.env.example`). Never commit `.env` or secret values.

| Variable | Description |
|---|---|
| `BETTER_AUTH_SECRET` | Secret key used by Better Auth to sign cookies and tokens |
| `BETTER_AUTH_URL` | Base URL of the Next.js app (e.g., `http://localhost:3000` locally, production Vercel URL in prod) |
| `DB_URI` | MongoDB connection string (shared database with the Express backend) |
| `DB_NAME` | MongoDB database name (default `wedplan`) |
| `NEXT_PUBLIC_API_URL` | Base URL of the Express backend API (e.g., `http://localhost:5000`) |
| `IMGBB_API_KEY` | Server-side ImgBB API key read by `/api/upload` (not exposed to browser bundle) |
| `GOOGLE_CLIENT` | Google OAuth Client ID |
| `GOOGLE_SE` | Google OAuth Client Secret |

## Installation & Running Locally

```bash
# 1. Clone the repository
git clone https://github.com/sazzad-hossen9/wedplan-client.git
cd wedplan-client

# 2. Install dependencies
npm install

# 3. Copy .env.example to .env and configure your credentials
cp .env.example .env

# 4. Run the development server (with wedplan-server running on port 5000)
npm run dev
```

Open `http://localhost:3000` in your browser.

### Production Build & Lint

```bash
npm run lint
npm run build
npm start
```

## Deployment Checklist (Vercel)

1. Deploy `wedplan-server` first and copy its live HTTPS URL.
2. Deploy `wedplan-client` with `NEXT_PUBLIC_API_URL` pointing to the live server URL and `BETTER_AUTH_URL` pointing to the live client URL.
3. Update `CLIENT_URL` and `BETTER_AUTH_URL` on `wedplan-server` to the live client URL.
4. Add `https://<your-client-domain>/api/auth/callback/google` to **Authorized redirect URIs** in Google Cloud Console.
5. Add `https://<your-server-domain>/api/webhooks/stripe` in Stripe Dashboard Webhooks (`checkout.session.completed`, `invoice.paid`, `invoice.payment_failed`, `customer.subscription.updated`, `customer.subscription.deleted`) and set its signing secret as `STRIPE_WEBHOOK_SECRET` on the server.
