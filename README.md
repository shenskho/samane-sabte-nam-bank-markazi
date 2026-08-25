این پروژه از وسطاش به ما تحویل داده شد و طبق زمان و اتفاقاتی که افتاد فرصت بازنویسی از صفر نبود و باید هرجور که می شد پروژه ای که تقریبا دولوپر های قبلی فقط با هوش مصنوعی و بدون دانش فنی زده بودن و دیگر نمی تونستن توسعه بدهند رو برای ثبت نام هزاران کاربر در سراسر ایران آماده می کردیم.
# سامانه ثبت‌نام بانک مرکزی

یک اپلیکیشن Front-End مبتنی بر React برای پیاده‌سازی فرآیندهای ثبت‌نام، احراز هویت، تکمیل اطلاعات، مدیریت پروفایل و فرآیندهای مرتبط با آزمون و گزارش‌ها.

این پروژه با تمرکز بر ساختاردهی Componentها، ارتباط با REST API، مدیریت وضعیت احراز هویت، فرم‌های چندمرحله‌ای و تجربه کاربری فارسی توسعه داده شده است.

> **Note:** این Repository برای نمایش نمونه‌ای از معماری و پیاده‌سازی Front-End در یک سامانه سازمانی منتشر شده است. اطلاعات حساس، Credentialها و داده‌های واقعی کاربران نباید در نسخه Public پروژه قرار گیرند.

## ✨ Features

* 🔐 Login و مدیریت وضعیت Authentication
* 👤 مدیریت اطلاعات پروفایل کاربر
* 📝 فرم‌های ثبت‌نام و تکمیل اطلاعات
* 🔄 ویرایش اطلاعات ثبت‌نام
* 📋 نمایش و مدیریت اطلاعات آزمون
* 📊 فرم‌ها و گزارش‌های مرتبط
* 🔔 نمایش Notificationها
* 🔑 تغییر و بازیابی رمز عبور
* 📄 تولید و نمایش خروجی‌های PDF
* 📱 پشتیبانی از PWA
* 🧩 ساختار Component-based
* 🌐 ارتباط با REST API
* 🗺️ استفاده از داده‌های استان‌ها و شهرها
* 🎨 رابط کاربری فارسی و RTL

## 🛠️ Tech Stack

* React 19
* React Router
* Axios
* TanStack React Query
* React Hook Form
* Yup
* Material UI
* Bootstrap / React Bootstrap
* Framer Motion
* GSAP
* SweetAlert2
* React Icons
* React Multi Date Picker
* Moment Jalaali
* jsPDF
* html2canvas
* html2pdf.js
* CRACO

## 🏗️ Project Structure

```text
src/
├── api/
│   ├── auth.js
│   ├── urls.js
│   └── ...
├── components/
├── customHook/
├── jsonFiles/
├── pages/
├── styles/
├── App.js
├── AuthContext.jsx
├── apiService.js
└── index.js
```

### Architecture Overview

* `components/`
  Reusable UI components and feature-specific components.

* `pages/`
  Route-level pages and application screens.

* `api/`
  API-related modules and endpoint definitions.

* `customHook/`
  Reusable React hooks used across the application.

* `AuthContext.jsx`
  Authentication-related state and user session handling.

* `apiService.js`
  Axios instances and API communication configuration.

* `jsonFiles/`
  Static application data such as province and city information.

## 🔌 API Integration

The application uses Axios for communication with backend services and TanStack React Query for handling server-state related operations.

API endpoints are organized separately from UI components to keep network communication isolated from presentation logic.

For security reasons, production API credentials and private configuration values should be supplied through environment variables and must not be committed to the repository.

## 🔐 Authentication

Authentication is handled through a dedicated React Context.

The authentication layer is responsible for:

* Maintaining the current user
* Restoring the user session
* Storing authentication-related information
* Providing authentication state to application components

> For production environments, sensitive authentication data should be handled according to the backend security requirements and should never be hard-coded into the source code.

## 📱 Responsive & RTL UI

The application is designed for a Persian-speaking environment and includes RTL-oriented UI considerations.

The project also contains responsive layouts and reusable UI components for different application sections.

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/shenskho/samane-sabte-nam-bank-markazi.git
cd samane-sabte-nam-bank-markazi
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create an environment file based on the required configuration:

```bash
cp .env.example .env
```

Configure the required API endpoints and environment-specific values.

### 4. Start development server

```bash
npm start
```

The application will start in development mode.

### 5. Build for production

```bash
npm run build
```

## 🔒 Security

Never commit any of the following to the repository:

* API keys
* Access tokens
* Passwords
* Private keys
* Production credentials
* Real user information
* Private backend configuration

Use environment variables for environment-specific configuration.

## 📌 Project Notes

This repository demonstrates Front-End development patterns for an API-driven React application, including component architecture, authentication state, form handling, API integration and reusable UI development.

Backend services are not included in this repository.

## 👨‍💻 Author

**Shenskho**

GitHub: https://github.com/shenskho
