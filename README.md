# WasteWise Nigeria

WasteWise Nigeria is a full-stack waste management platform for Nigerian households, businesses, drivers, and administrators. It supports pickup booking, live driver tracking, business locations, recurring schedules, payments, complaints, revenue analytics, and admin operations.

## Features

- Public marketing pages with responsive UI, animations, pricing, FAQ, blog, contact, Leaflet map, and WhatsApp CTA
- Role-based authentication for Resident, Business, Driver, and Admin users
- Email verification, password reset, JWT auth with httpOnly cookies
- Resident dashboard for booking pickups, tracking drivers, payments, receipts, and complaints
- Business dashboard for multiple locations, recurring pickup schedules, and bulk pickup requests
- Driver portal for assigned jobs, completion updates, and live GPS sharing via Socket.io
- Admin dashboard for users, businesses, jobs, drivers, zones, revenue, complaints, and blog posts
- Sandbox payment flow for portfolio demos, with Paystack-ready backend integration
- PostgreSQL database managed with Prisma migrations

## Tech Stack

**Frontend:** React, Vite, Tailwind CSS, Framer Motion, React Router, Axios, Leaflet, Recharts, React Hook Form, Zod, React Hot Toast

**Backend:** Node.js, Express, PostgreSQL, Prisma, JWT, Bcrypt, Socket.io, Nodemailer, Paystack-ready payments, Cloudinary-ready uploads

## Demo Accounts

Password for all seeded demo accounts:

```txt
Password123
```

```txt
Admin:    demo.admin@wastewise.ng
Resident: demo.resident@wastewise.ng
Business: demo.business@wastewise.ng
Driver:   demo.driver@wastewise.ng
```

## Local Setup

Install dependencies:

```bash
npm install
```

Create environment files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Update `backend/.env` with your local PostgreSQL password and secrets.

Generate Prisma client and run migrations:

```bash
npm run prisma:generate --workspace backend
npm run prisma:migrate --workspace backend
```

Seed demo users and business data:

```bash
npm run db:seed --workspace backend
```

Check the database:

```bash
npm run db:check --workspace backend
```

Start the app:

```bash
npm run free:ports
npm run dev
```

Frontend:

```txt
http://localhost:5173
```

Backend:

```txt
http://localhost:5000
```

## Environment Variables

Backend:

```txt
DATABASE_URL
JWT_SECRET
CLIENT_URL
SERVER_PORT
PAYSTACK_SECRET_KEY
PAYSTACK_WEBHOOK_SECRET
CLOUDINARY_CLOUD_NAME
CLOUDINARY_API_KEY
CLOUDINARY_API_SECRET
EMAIL_HOST
EMAIL_PORT
EMAIL_USER
EMAIL_PASS
EMAIL_FROM
```

Frontend:

```txt
VITE_API_URL
VITE_SOCKET_URL
VITE_PAYSTACK_PUBLIC_KEY
VITE_WHATSAPP_NUMBER
```

## Notes

This project is portfolio-ready locally. For production deployment, use a hosted PostgreSQL database, configure real SMTP credentials, add Paystack test/live keys, and move image uploads to Cloudinary.
