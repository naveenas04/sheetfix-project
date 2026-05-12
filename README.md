# 🎯 SheetFix — Smart Spreadsheet Corrector

[![Status](https://img.shields.io/badge/Status-Complete-success)]()
[![Django](https://img.shields.io/badge/Django-4.x-green)]()
[![React](https://img.shields.io/badge/React-18-blue)]()
[![License](https://img.shields.io/badge/License-MIT-yellow)]()

A full-stack application to validate, auto-correct, and download cleaned spreadsheet data.

**✅ Project Status: 100% Complete & Ready to Use!**

---

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [SETUP_GUIDE.md](SETUP_GUIDE.md) | Complete installation and setup instructions |
| [TESTING_GUIDE.md](TESTING_GUIDE.md) | Comprehensive testing checklist |
| [FEATURES.md](FEATURES.md) | Detailed feature documentation |
| [QUICK_REFERENCE.md](QUICK_REFERENCE.md) | Quick reference card for common tasks |
| [PROJECT_COMPLETE.md](PROJECT_COMPLETE.md) | Project completion summary |

---

## ✨ What's Included

### ✅ Fully Implemented Features
- ✅ User authentication (JWT)
- ✅ CSV/Excel upload & validation
- ✅ Smart auto-correction engine
- ✅ Manual null-filling
- ✅ Download corrected files (CSV/XLSX)
- ✅ Feedback system
- ✅ Admin panel
- ✅ Dark/Light theme
- ✅ Responsive design
- ✅ 13+ column types
- ✅ 50+ validation rules
- ✅ Intelligent marks extraction
- ✅ Phone validation with country codes
- ✅ Complete documentation

---

## 🎯 Quick Start (30 Seconds)

### Option 1: One-Click Start (Windows)
```bash
# Double-click this file:
START_ALL.bat
```

### Option 2: Manual Start

**Terminal 1 - Backend:**
```bash
cd backend
python manage.py migrate  # First time only
python manage.py runserver
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm install  # First time only
npm run dev
```

**Then open:** http://localhost:3000

**Login with:** `admin` / `admin123`

---

## 🧪 Test It Out

1. Upload the included `sample_data.csv` file
2. View the validation report with detected issues
3. Click "Auto Correct" to fix safe issues
4. Fill remaining null values manually
5. Download the corrected file

---

## 👨‍💻 For Developers

### 1. Backend (Django)

```bash
cd backend

# Install dependencies
pip install django djangorestframework djangorestframework-simplejwt \
            django-cors-headers polars pandas openpyxl odfpy

# Run migrations (first time only)
python manage.py migrate

# Create admin user (first time only)
python manage.py shell -c "
from api.models import User
User.objects.create_superuser('admin','admin@sheetfix.com','admin123',role='admin')
"

# Start server
python manage.py runserver
```

Backend runs on **http://localhost:8000**

### 2. Frontend (React + Vite)

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

Frontend runs on **http://localhost:3000**

---

## 🔐 Default Login

| Role  | Username | Password  |
|-------|----------|-----------|
| Admin | admin    | admin123  |

> Change the password after first login!

---

## 📁 Project Structure

```
sheetfix/
├── backend/
│   ├── api/
│   │   ├── models.py          # User, CSVSession, Feedback
│   │   ├── views.py           # All API endpoints
│   │   ├── serializers.py     # DRF serializers
│   │   ├── urls.py            # URL routing
│   │   └── utils/
│   │       └── csv_processor.py   # Smart validation engine
│   ├── config/
│   │   ├── settings.py
│   │   └── urls.py
│   └── manage.py
│
└── frontend/
    └── src/
        ├── pages/
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   ├── Dashboard.jsx  # Upload, Correct, Download, Feedback tabs
        │   └── Admin.jsx      # Admin panel
        ├── context/
        │   └── AuthContext.jsx
        ├── utils/
        │   └── api.js         # Axios with JWT interceptors
        └── index.css          # Full design system
```

---

## 🧠 Smart Validation Rules

| Column Type | What's Checked | Auto-Fix? |
|-------------|---------------|-----------|
| **name**    | Digit-only values, phone/email in name field | ❌ Never |
| **email**   | Format validation, uppercase | ✅ Lowercase |
| **phone**   | Country code, digit count, invalid chars | ❌ Never |
| **course**  | MCA/BCA/MBA etc. whitelisted, typos | ✅ Common typos |
| **city**    | Trichy/Madurai etc. whitelisted, misplaced data | ✅ Formatting |
| **state**   | "Tamilnadu" → "Tamil Nadu" style fixes | ✅ Yes |
| **gender**  | Standardize M/F/Male/Female | ✅ Yes |
| **date**    | ISO format check | ❌ Flag only |
| **marks**   | Negative values, non-numeric | ❌ Flag only |
| **hobby**   | City/phone entered in hobby field | ❌ Flag only |

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login/` | Login |
| POST | `/api/auth/register/` | Register |
| POST | `/api/auth/logout/` | Logout |
| GET/PATCH | `/api/auth/profile/` | Profile |
| POST | `/api/csv/upload/` | Upload & validate |
| POST | `/api/csv/auto-correct/` | Auto-correct |
| POST | `/api/csv/fill-null/` | Fill a null cell |
| POST | `/api/csv/download/` | Download CSV/XLSX |
| POST | `/api/feedback/` | Submit feedback |
| GET | `/api/admin/users/` | List users (admin) |
| DELETE | `/api/admin/users/<id>/delete/` | Delete user (admin) |
| GET | `/api/admin/feedbacks/` | List feedbacks (admin) |
| GET | `/api/admin/stats/` | Dashboard stats (admin) |

---

## 🛠 Tech Stack

- **Backend**: Django 4 + Django REST Framework + SimpleJWT + Polars + Pandas
- **Frontend**: React 18 + Vite + React Router + Recharts + React Dropzone + Lucide Icons
- **Database**: SQLite (easily switchable to PostgreSQL)
