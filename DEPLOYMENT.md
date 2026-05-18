# WasteWise Nigeria Deployment Guide

## Recommended Portfolio Stack

- Frontend: Vercel or Netlify
- Backend: Render or Railway
- Database: Railway PostgreSQL, Render PostgreSQL, Supabase, or Neon
- Email: Gmail App Password or a transactional provider
- Payments: Paystack test keys first, live keys later

## Required Environment Variables

Backend:

```env
DATABASE_URL=
JWT_SECRET=
CLIENT_URL=
SERVER_PORT=
EMAIL_HOST=
EMAIL_PORT=
EMAIL_USER=
EMAIL_PASS=
EMAIL_FROM=
PAYSTACK_SECRET_KEY=
PAYSTACK_PUBLIC_KEY=
PAYSTACK_WEBHOOK_SECRET=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Frontend:

```env
VITE_API_URL=
VITE_SOCKET_URL=
VITE_PAYSTACK_PUBLIC_KEY=
VITE_WHATSAPP_NUMBER=
```

## Local Demo Accounts

Run:

```bash
npm run db:seed --workspace backend
```

Password for all seeded accounts:

```text
Password123
```

Accounts:

- demo.admin@wastewise.ng
- demo.resident@wastewise.ng
- demo.business@wastewise.ng
- demo.driver@wastewise.ng

## Payment Demo Mode

Until Paystack is configured, use the resident payment page's **Sandbox success** button. It marks the payment as successful, updates the pickup to paid, and feeds the admin revenue dashboard.

When Paystack is ready:

1. Create a Paystack account.
2. Copy test public and secret keys.
3. Add keys to backend/frontend env files.
4. Restart the app.
5. Use the Paystack button on pending payments.
