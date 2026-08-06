# Nexeon WhatsApp CRM — Deployment Guide

This document outlines deployment options for production environments using Docker Compose, Vercel, Render, Railway, or VPS (DigitalOcean/AWS).

---

## Option 1: Full Docker Compose Production Deployment

The repository includes a ready-to-use production Docker setup with Nginx reverse proxying and PostgreSQL database.

### Command
```bash
docker-compose -f docker-compose.prod.yml up -d --build
```

### Services Started:
- **`nexeon_postgres_prod`**: Production PostgreSQL database
- **`nexeon_redis_prod`**: Redis cache/queue server
- **`nexeon_server_prod`**: Express backend on port 5000
- **`nexeon_nginx`**: Nginx web server handling SSL, static asset serving, and reverse proxying

---

## Option 2: Deploying to Vercel (Frontend) & Render / Railway (Backend)

### Deploying Frontend to Vercel:
1. Import the `client/` directory in Vercel.
2. Set Build Command: `npm run build`
3. Set Output Directory: `dist`
4. Add Environment Variable:
   - `VITE_API_URL`: `https://your-backend-api.onrender.com/api`

### Deploying Backend to Render / Railway:
1. Connect the `server/` directory.
2. Build Command: `npm install && npx prisma generate && npx prisma db push`
3. Start Command: `npm start`
4. Environment Variables:
   - `DATABASE_URL`: Managed PostgreSQL Connection String
   - `JWT_SECRET`: Random 32+ character string
   - `ENCRYPTION_KEY`: Random 32+ character string
   - `CLIENT_URL`: `https://your-frontend-app.vercel.app`

---

## Post-Deployment Checklist

1. Verify DB Connection: Test `/api/health`
2. Create first User Account via `/register`
3. Elevate first user to ADMIN role in PostgreSQL:
   ```sql
   UPDATE users SET role = 'ADMIN' WHERE email = 'your-email@company.com';
   ```
4. Enter Meta Access Token & Phone Number ID under **Settings** and run "Test WhatsApp Connection".
