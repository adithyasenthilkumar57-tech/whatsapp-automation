# Nexeon WhatsApp CRM

Production-ready SaaS WhatsApp CRM and messaging platform designed for businesses to manage contacts, automate bulk template messaging, track delivery analytics, and manage campaigns via the official Meta WhatsApp Cloud API.

---

## Key Features

- 🔐 **Authentication & Security** — JWT authentication, password hashing (bcrypt), email verification, password reset, rate limiting, and AES-256 encrypted Meta tokens.
- 📊 **Analytics Dashboard** — Real-time metrics for total contacts, sent messages, delivery failures, success rates, and interactive delivery trend charts.
- 📇 **Contact Management** — CSV/XLS/XLSX file upload with column mapping, automatic duplicate detection, number validation, tag management, search, and CSV export.
- 💬 **Template Engine** — Dynamic variable substitution (`{{name}}`, `{{business}}`, `{{city}}`, `{{email}}`), live WhatsApp chat previewer, and category organization.
- 🚀 **Campaign System** — Multi-step campaign creation wizard, scheduled or instant launch, pause/resume/stop controls, and per-contact delivery logs.
- ⚙️ **WhatsApp Integration** — Official Meta WhatsApp Cloud API integration with token storage and connection diagnostics.
- 🛡️ **Admin Panel** — User role management (User/Admin), system audit logs, and global platform statistics.
- 🌙 **Modern Design** — Fully responsive dark/light mode UI built with Tailwind CSS, Framer Motion, and Lucide icons.
- 🚫 **No Seed/Fake Data** — Starts completely clean out of the box.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React (Vite), Tailwind CSS, Framer Motion, Zustand, Recharts, Axios, Lucide Icons |
| **Backend** | Node.js, Express.js, Prisma ORM, PostgreSQL |
| **Integrations** | Meta WhatsApp Cloud API, Redis (optional queue/cache), Nodemailer |
| **Deployment** | Docker, Nginx, Vercel (Frontend), Render/Railway/DigitalOcean (Backend) |

---

## Project Structure

```
whatsapp-automation/
├── client/              # React + Vite Frontend
│   ├── src/
│   │   ├── api/         # Axios API clients
│   │   ├── components/  # Layout & common reusable UI components
│   │   ├── pages/       # Dashboard, Contacts, Templates, Campaigns, Settings, Admin
│   │   └── store/       # Zustand auth & UI state stores
├── server/              # Node.js + Express Backend
│   ├── prisma/          # Database schema (PostgreSQL)
│   ├── src/
│   │   ├── config/      # App & Database config
│   │   ├── controllers/ # API request handlers
│   │   ├── middleware/  # JWT auth, rate limiting, error handling
│   │   ├── routes/      # Express API route endpoints
│   │   ├── services/    # Business logic & Meta API integration
│   │   └── utils/       # Encryption, JWT, phone validator, file parsers
│   └── swagger/         # OpenAPI / Swagger documentation
├── docker/              # Nginx & Dockerfiles for deployment
└── docker-compose.yml   # Multi-container orchestration
```

---

## Quick Start (Development)

### Prerequisites
- Node.js >= 18.x
- PostgreSQL database server
- (Optional) Redis server

### 1. Database Setup
Ensure PostgreSQL is running and create a database named `nexeon_crm`.

### 2. Backend Setup
```bash
cd server
npm install
cp ../.env.example .env
# Configure DATABASE_URL in .env
npx prisma db push
npm run dev
```

### 3. Frontend Setup
```bash
cd client
npm install
npm run dev
```
Access the application at `http://localhost:5173`. Access API Documentation at `http://localhost:5000/api/docs`.

---

## Documentation

- [Installation Guide](file:///c:/Users/Spurge/whatsapp-automation/whatsapp-automation/INSTALLATION.md)
- [Deployment Guide](file:///c:/Users/Spurge/whatsapp-automation/whatsapp-automation/DEPLOYMENT.md)
