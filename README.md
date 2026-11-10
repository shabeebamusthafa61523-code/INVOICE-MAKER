# DESTIN CABS — TRIP VOUCHER MANAGEMENT SYSTEM

A premium, production-ready Trip Voucher Management Web Application purpose-built for **DESTIN CABS** (A Division of **DESTIN PRIVATE LIMITED**).

---

## 🏢 Corporate Identity & Official Details

- **Brand:** DESTIN CABS
- **Company Legal Name:** DESTIN PRIVATE LIMITED
- **Registered Office:** Suite No.1067, 2nd, Kc Arcade, 24/1701, near TV Centre, P.O, CSEZ, Kakkanad, Kochi, Keralam 682037
- **Helpline / Contact:** +91 95268 86600
- **Service Pillars:** SAFE • COMFORTABLE • ON TIME
- **Design System — Pure White Corporate Theme:**
  - **Main Background:** `#FFFFFF`
  - **Card Background:** `#FFFFFF`
  - **Secondary Background:** `#F8F9FA`
  - **Primary Text:** `#222222`
  - **Secondary Text:** `#666666`
  - **Borders:** `#E5E5E5`
  - **Input Background:** `#FFFFFF`
  - **Button Background:** `#FFFFFF`
  - **Button Text:** `#222222`
  - **Hover Background:** `#F5F5F5`
  - **Divider:** `#EEEEEE`
  - **Logo Preservation:** The official DESTIN CABS vector logo is strictly preserved in its original Deep Forest Green (`#003D2F`) and Radiant Lime (`#D8EB29`) brand colors as the sole colored emblem.

---

## ⚡ Architecture & Technology Stack

- **Frontend:** React 18 + Vite 6 (JavaScript only, zero TypeScript)
- **Styling:** Tailwind CSS 3.4 with custom `@media print` A4 portrait optimization
- **Icons:** Lucide React
- **Signatures:** Touch-friendly HTML5 Canvas Signature Pad (Guest & Driver)
- **PDF Pipeline:** jsPDF + html2canvas with multi-tier image verification and single-page A4 auto-fit
- **Backend:** Node.js + Express.js 4 (Modular routes, controllers, middleware)
- **Database:** MongoDB Atlas (Cloud) / Local MongoDB via Mongoose 8
- **Security:** Helmet, strict dynamic CORS, Express-Rate-Limit, server-side recalculation & validation

---

## 📁 Repository Structure

```text
destin-cabs/
├── backend/                  # Express.js Backend Service
│   ├── src/
│   │   ├── config/db.js      # MongoDB Atlas connection with credential masking
│   │   ├── controllers/      # Voucher business logic & CRUD handlers
│   │   ├── middleware/       # Error handler & input validators
│   │   ├── models/           # Mongoose Voucher Schema
│   │   ├── routes/           # REST API routes (/api/vouchers)
│   │   └── utils/            # Server calculations (KM, hours, billing)
│   ├── tests/                # Automated test suites
│   ├── .env.example          # Backend environment template
│   ├── package.json          # Node dependencies (engines: >=18.0.0)
│   └── server.js             # Root backend entry point (listens on 0.0.0.0)
│
├── frontend/                 # Vite + React Frontend Application
│   ├── public/               # Official vector logo assets (SVG, PDF)
│   ├── src/
│   │   ├── components/       # UI components (Header, Form, Preview, Modals)
│   │   ├── services/api.js   # Centralized API client supporting VITE_API_URL
│   │   ├── utils/            # PDF generator, image processor, formatters
│   │   ├── App.jsx           # Master application component
│   │   └── main.jsx          # React DOM entry point
│   ├── .env.example          # Frontend environment template
│   ├── vercel.json           # Vercel SPA routing & asset cache rules
│   ├── vite.config.js        # Vite build & local proxy configuration
│   └── package.json          # React dependencies & build scripts
│
├── render.yaml               # Optional Render Infrastructure-as-Code blueprint
├── .gitignore                # Comprehensive secrets protection
├── package.json              # Monorepo development scripts
└── README.md                 # Complete documentation & deployment guide
```

---

## 🚀 Production Deployment Guide

Target Architecture:
- **Frontend:** Vercel
- **Backend:** Render (Web Service)
- **Database:** MongoDB Atlas

---

### STEP 1: Set Up MongoDB Atlas

1. Log in to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create or select a Cluster (Free M0 or higher).
3. Under **Security → Database Access**:
   - Create a database user (e.g. `destin_admin`) with password.
   - Assign `Read and write to any database` privileges.
4. Under **Security → Network Access**:
   - Click **Add IP Address**.
   - Select **Allow Access from Anywhere (`0.0.0.0/0`)** so Render cloud instances can connect.
5. Under **Deployments → Databases → Connect**:
   - Select **Drivers** (Node.js).
   - Copy your connection string:
     ```text
     mongodb+srv://<username>:<password>@cluster0.abcde.mongodb.net/destin_cabs?retryWrites=true&w=majority
     ```
   - Replace `<username>` and `<password>` with your database user credentials.

---

### STEP 2: Deploy Backend on Render

1. Log in to your [Render Dashboard](https://dashboard.render.com/).
2. Click **New +** → **Web Service**.
3. Connect your GitHub repository.
4. Configure service:
   - **Root Directory:** `backend`
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Under **Environment Variables**, add:
   - `PORT`: `5000`
   - `NODE_ENV`: `production`
   - `MONGODB_URI`: (Your Atlas connection string)
   - `CORS_ORIGIN`: (Your Vercel frontend URL or `*` for initial setup)
6. Click **Deploy Web Service**.
7. Note down your Render backend URL (e.g. `https://destin-cabs-backend.onrender.com`).

---

### STEP 3: Deploy Frontend on Vercel

1. Log in to your [Vercel Dashboard](https://vercel.com/).
2. Click **Add New...** → **Project**.
3. Import your GitHub repository.
4. Configure project:
   - **Framework Preset:** `Vite`
   - **Root Directory:** Click Edit and select `frontend`
5. Under **Environment Variables**, add:
   - `VITE_API_URL`: (Your Render backend URL, e.g. `https://destin-cabs-backend.onrender.com/api`)
6. Click **Deploy**.
