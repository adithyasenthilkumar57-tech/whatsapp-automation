# Nexeon WhatsApp CRM — Installation Guide

This guide covers local environment setup, configuration, and verification for running Nexeon WhatsApp CRM.

---

## Prerequisites

- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **PostgreSQL**: v14.0 or higher
- **Git**: Installed on your system

---

## Step-by-Step Installation

### Step 1: Clone Repository
```bash
git clone https://github.com/adithyasenthilkumar57-tech/whatsapp-automation.git
cd whatsapp-automation
```

### Step 2: Environment Configuration
Copy the provided `.env.example` to `.env` in the root and server directory:
```bash
cp .env.example .env
```
Fill in the values:
```env
PORT=5000
DATABASE_URL=postgresql://user:password@localhost:5432/nexeon_crm
JWT_SECRET=your_jwt_secret_key_at_least_32_characters
JWT_REFRESH_SECRET=your_refresh_token_secret_key
ENCRYPTION_KEY=32_byte_secret_hex_key_for_api_tokens
CLIENT_URL=http://localhost:5173
```

### Step 3: Install Backend Dependencies & Database Setup
```bash
cd server
npm install
npx prisma db push
npx prisma generate
```

### Step 4: Install Frontend Dependencies
```bash
cd ../client
npm install
```

### Step 5: Run Development Servers
In terminal 1 (Backend):
```bash
cd server
npm run dev
```

In terminal 2 (Frontend):
```bash
cd client
npm run dev
```

Open your browser to `http://localhost:5173`.
