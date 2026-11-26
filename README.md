# GiveHope – All-in-One Multi-Tier Donation Platform

![GiveHope Banner](frontend/src/assets/hero.png)

[![Django](https://img.shields.io/badge/Django-5.x-092E20?logo=django)](https://www.djangoproject.com/)
[![React](https://img.shields.io/badge/React-18.x-61DAFB?logo=react)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-7.x-646CFF?logo=vite)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4.x-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**GiveHope** is an enterprise-grade, end-to-end community giving and relief ecosystem that bridges individual donors, verified non-governmental organizations (NGOs), corporate partners, and blood recipients into one transparent, real-time platform.

---

## 🌟 Key Highlights & Modules

### 1. 📦 Multi-Category Item Donations
- **Categories Supported:** Food, Medicine, Clothes, Animal Food, Education Supplies, General Goods.
- **Expiry & Preparation Tracking:** Food and perishable items include prep timestamps, shelf-life expiry warnings, batch numbers, and quantity measurements.
- **Geo-Location Enabled:** Latitude/longitude tracking with map view for local pickup routing.
- **Lifecycle & Auditing:** Real-time state progression (`AVAILABLE` ➔ `CLAIMED` ➔ `SCHEDULED` ➔ `COMPLETED`) backed by immutable event logs (`ItemDonationLog`).

### 2. 🩸 Emergency Blood Donation & Donor Network
- **Smart Compatibility Engine:** Built-in ABO/Rh blood group matching engine mapping compatible donor and recipient blood types.
- **NGO Blood Requests:** NGOs post urgent requests with required units, hospital location, and urgency levels (`NORMAL`, `URGENT`, `EMERGENCY`).
- **Donor Registry & Appointments:** Donors register profiles, filter active emergencies nearby, submit availability responses, and book scheduled donation appointments.

### 3. 💳 Verified Direct Financial Giving (Money Donations)
- **UPI QR Code & Bank Transfers:** Instant scan-and-pay powered by configurable dynamic payment credentials.
- **Admin Reconciliation Workflow:** Donors submit payment references and transaction proofs; admins inspect and verify/reject submissions with automated email notifications.
- **Audit Trails:** Every status transition is logged with administrative actor timestamps and remarks.

### 4. 🏢 Verified NGO Onboarding & Governance
- **Multi-Document Verification:** NGOs submit government credentials (PAN, GST, 80G/12A certificates, registration proofs).
- **Admin Verification Dashboard:** Staff review uploaded documentation via secure, authenticated file streams and approve, reject (with feedback), or suspend accounts.
- **Strict Role-Based Access Control (RBAC):** Verified NGOs gain campaign management and claim privileges only after admin approval.

### 5. 🔒 Enterprise Security Architecture
- **Object-Level Authorization (BOLA/IDOR Protection):** Strict ownership enforcement ensures only the creating donor or NGO can modify listings or campaigns.
- **Secure Protected Media Stream:** Private verification certificates and payment proofs cannot be accessed unauthenticated or through direct directory traversal.
- **Hardened Cryptography & Rate Limiting:** Password reset protected with single-use SHA-256 hashed OTPs, attempt limits, and lockout mechanisms.
- **Magic-Byte Upload Validation:** Deep inspection of file signatures ensures only genuine PDF and image formats can be uploaded.

---

## 🏗️ Architecture & Tech Stack

```
DONATION/
├── backend/
│   ├── core/                  # Authentication, custom User model, NGO profiles, OTP reset
│   ├── core_project/          # Django settings, WSGI/ASGI, base routing, secure media view
│   ├── donations/             # Campaigns, physical donations, money donations, blood network
│   ├── manage.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/        # Reusable UI widgets, ProtectedRoute, Navbar, Modals
│   │   ├── context/           # AuthContext & session state management
│   │   ├── layouts/           # AdminLayout, MainLayout
│   │   ├── pages/             # Donor, NGO, Corporate, and Admin dashboards and portals
│   │   └── services/          # Axios interceptors with auto JWT refresh & error handling
│   ├── package.json
│   └── vite.config.js
└── README.md
```

### Backend
- **Framework:** Python 3.11+ / Django 5 / Django REST Framework (DRF)
- **Authentication:** JWT via `djangorestframework-simplejwt` with token rotation and blacklisting
- **Database:** MySQL / MariaDB (or SQLite for development)
- **Documentation:** Swagger / OpenAPI via `drf-yasg` at `/swagger/`

### Frontend
- **Framework:** React 18 / Vite 7
- **Routing:** React Router v6
- **Styling:** Tailwind CSS, Lucide React icons, Framer Motion animations
- **State Management:** Custom React Context + persistent storage synchronization

---

## 🚀 Quickstart Guide

### Prerequisites
- **Python:** 3.11 or higher
- **Node.js:** 18.x or higher (with npm)
- **MySQL / MariaDB:** Local instance running on port 3306 (or configured remote database)

---

### Step 1: Clone Repository
```bash
git clone https://github.com/sudiptamaity12/all-in-one-donation.git
cd all-in-one-donation
```

---

### Step 2: Backend Setup

1. **Create and activate a virtual environment:**
   ```bash
   cd backend
   python -m venv .venv
   
   # Windows:
   .venv\Scripts\activate
   # macOS / Linux:
   source .venv/bin/activate
   ```

2. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Configure Environment Variables:**
   Create a `.env` file in the `backend/` directory:
   ```env
   DB_NAME=donation_platform
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_HOST=127.0.0.1
   DB_PORT=3306

   DJANGO_SECRET_KEY=your-secure-random-secret-key
   DJANGO_DEBUG=True
   DJANGO_ALLOWED_HOSTS=127.0.0.1,localhost

   CORS_ALLOW_ALL_ORIGINS=False
   CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173

   JWT_ACCESS_TOKEN_LIFETIME_MINUTES=60
   JWT_REFRESH_TOKEN_LIFETIME_DAYS=7

   EMAIL_HOST_USER=your_email@gmail.com
   EMAIL_HOST_PASSWORD=your_app_specific_password
   ```

4. **Run Database Migrations:**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

5. **Create Superuser (Admin):**
   ```bash
   python manage.py createsuperuser
   ```

6. **Start the Django Development Server:**
   ```bash
   python manage.py runserver 127.0.0.1:8000
   ```
   API is accessible at `http://127.0.0.1:8000/api/` and Swagger UI at `http://127.0.0.1:8000/swagger/`.

---

### Step 3: Frontend Setup

1. **Open a new terminal and navigate to `frontend`:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Create a `.env` file in the `frontend/` directory:
   ```env
   VITE_API_BASE_URL=http://127.0.0.1:8000/api
   ```

4. **Start the Frontend Development Server:**
   ```bash
   npm run dev
   ```
   The client application will start at `http://localhost:5173/`.

---

## 🧪 Running Tests

### Backend Unit & Integration Tests
```bash
cd backend
python manage.py test core.tests
```

### Frontend Production Build
```bash
cd frontend
npm run build
```

---

## 🛡️ Security & Responsible Disclosure

This platform incorporates comprehensive security controls:
- **RBAC & Object Ownership:** Strict authorization on all write endpoints prevents IDOR/BOLA attacks.
- **Document Protection:** Sensitive credentials (PAN, GST, tax certificates) are served exclusively via authenticated, permission-checked streams.
- **Input & File Sanitization:** Multi-byte validation verifies that uploads are genuine PDFs/images rather than malicious executables.
- **Cryptographic OTPs:** One-time passwords for password recovery are hashed in the database using SHA-256 and subject to rate limits and temporary lockouts.

---

## 📄 License
This project is open-source under the [MIT License](LICENSE).
