# Modern SaaS Dashboard (Auth + Payments)

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-19-blue?logo=react)
![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![NestJS](https://img.shields.io/badge/NestJS-11-red?logo=nestjs)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma)
![Stripe](https://img.shields.io/badge/Stripe-Payments-6772E5?logo=stripe)

A comprehensive, production-ready SaaS starter kit built with a modern tech stack. This repository features a powerful NestJS backend and a sleek Next.js frontend, integrated with Stripe for subscription management and Passport for secure authentication.

## 🚀 Features

- **🔐 Robust Authentication**
  - JWT-based authentication with secure cookie storage.
  - Social Login: Google & GitHub OAuth integration.
  - Email verification and password reset flows.
  - Role-based access control (RBAC).

- **💳 Subscription Management**
  - Complete Stripe integration for multi-tier plans.
  - Automated webhook handling for subscription lifecycle.
  - User billing portal for managing payments and invoices.

- **📊 Modern Dashboard**
  - Interactive charts using ApexCharts and Recharts.
  - Fully responsive UI built with Tailwind CSS 4.
  - Dark/Light mode support.

- **👥 Team & Project Management**
  - Create and manage projects.
  - Team collaboration with invitation systems.
  - Activity logging for audit trails.

- **✉️ Transactional Emails**
  - Integration with Resend/SMTP for automated emails.
  - Beautifully designed email templates.

- **🛠️ Developer Experience**
  - Type-safe development with TypeScript.
  - Swagger API documentation.
  - Prisma ORM for easy database management (PostgreSQL/SQLite support).
  - Docker-ready for easy deployment.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS 4, Framer Motion, Lucide Icons
- **State Management**: Zustand, SWR, TanStack Query
- **Forms**: React Hook Form + Zod

### Backend
- **Framework**: NestJS 11
- **Database**: Prisma ORM (supports PostgreSQL, SQLite)
- **Security**: Passport.js, JWT, Bcrypt, Helmet
- **Documentation**: Swagger UI
- **Mailing**: NestJS Mailer + Resend/Nodemailer

---

## 🏁 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or pnpm
- Docker (optional, for PostgreSQL)

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd saas-dashboard-project
```

### 2. Backend Setup
```bash
cd backend
npm install
```
- Create a `.env` file based on `.env.example` (or use the one provided).
- Initialize the database:
```bash
npx prisma generate
npx prisma db push
```
- Start the backend:
```bash
npm run start:dev
```

### 3. Frontend Setup
```bash
cd ..
npm install
```
- Start the frontend:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to see the dashboard.

---

## ⚙️ Environment Variables

### Backend (`/backend/.env`)
| Variable | Description |
| :--- | :--- |
| `DATABASE_URL` | Prisma database connection string |
| `JWT_SECRET` | Secret key for signing tokens |
| `STRIPE_SECRET_KEY` | Stripe API Secret Key |
| `STRIPE_WEBHOOK_SECRET` | Stripe Webhook Secret for local testing |
| `MAIL_HOST` | SMTP server host |
| `MAIL_USER` | SMTP username |
| `MAIL_PASS` | SMTP password |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID |
| `GITHUB_CLIENT_ID` | GitHub OAuth Client ID |

---

## 📜 Available Commands

### Root (Frontend)
- `npm run dev`: Start Next.js in development mode.
- `npm run build`: Build the application for production.
- `npm run start`: Start the production server.
- `npm run lint`: Run ESLint.

### Backend
- `npm run start:dev`: Start NestJS in watch mode.
- `npm run build`: Build the backend.
- `npm run test`: Run unit tests.
- `npm run test:e2e`: Run end-to-end tests.
- `npx prisma studio`: Open Prisma GUI to manage data.
- `npx prisma db push`: Sync schema with database.

---

## 📁 Project Structure

```text
├── backend/                # NestJS Backend
│   ├── src/                # Source code
│   ├── prisma/             # Database schema & migrations
│   └── test/               # E2E tests
├── src/                    # Next.js Frontend
│   ├── components/         # UI Components (Radix UI)
│   ├── app/                # Next.js App Router pages
│   ├── lib/                # Utilities and constants
│   └── store/              # State management (Zustand)
├── public/                 # Static assets
└── docker-compose.yml      # Infrastructure configuration
```

---

## 📄 License
This project is licensed under the MIT License.

## 🤝 Contributing
Contributions are welcome! Please feel free to submit a Pull Request.
