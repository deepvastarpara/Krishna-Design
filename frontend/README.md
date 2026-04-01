# MERN Auth — TypeScript + JWT

A professional full-stack authentication system built with **MongoDB, Express, React, Node.js** and **TypeScript**, featuring a complete JWT access/refresh token rotation flow.

---

## ✨ Features

- **Register** — first name, last name, email, password
- **Login** — email + password → JWT tokens
- **Protected Home Page** — only accessible when authenticated
- **Logout** — clears tokens from DB and cookies
- **Access Token** (15 min) + **Refresh Token** (7 days) rotation
- HttpOnly cookies for refresh token security
- Zod validation on both frontend and backend
- Global error handler with typed error codes
- Clean, responsive dark UI

---

## 📁 Project Structure

```
mern-auth/
├── backend/
│   └── src/
│       ├── @types/          # Custom Express types (AuthRequest)
│       ├── config/
│       │   ├── app.config.ts     # Centralized app config
│       │   ├── db.config.ts      # MongoDB connection
│       │   └── http.config.ts    # HTTP status codes
│       ├── controllers/
│       │   └── auth.controller.ts
│       ├── enums/
│       │   └── error-code.enums.ts   # All error codes
│       ├── middlewares/
│       │   ├── auth.middleware.ts     # JWT authentication guard
│       │   ├── error.middleware.ts    # Global error handler
│       │   └── validate.middleware.ts # Zod request validator
│       ├── models/
│       │   └── user.model.ts
│       ├── routes/
│       │   └── auth.routes.ts
│       ├── seeders/
│       │   └── user.seeder.ts
│       ├── services/
│       │   └── auth.service.ts   # Business logic
│       ├── utils/
│       │   ├── appError.ts       # Custom AppError class
│       │   ├── apiResponse.ts    # Standardized response helper
│       │   ├── asyncHandler.ts   # Async route wrapper
│       │   ├── getEnv.ts         # Safe env variable accessor
│       │   └── jwt.ts            # Sign/verify JWT tokens
│       ├── validation/
│       │   └── auth.validation.ts   # Zod schemas
│       └── index.ts              # App entry point
│
└── frontend/
    └── src/
        ├── components/
        │   └── ProtectedRoute.tsx  # Route guards
        ├── context/
        │   └── AuthContext.tsx     # Global auth state
        ├── pages/
        │   ├── LoginPage.tsx
        │   ├── RegisterPage.tsx
        │   └── HomePage.tsx
        ├── services/
        │   ├── api.ts             # Axios instance + interceptors
        │   └── auth.service.ts
        ├── styles/
        │   └── global.css
        ├── types/
        │   └── index.ts
        ├── App.tsx
        └── main.tsx
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### Backend Setup

```bash
cd backend
npm install
cp .env .env.local     # Update values as needed
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

---

## 🔌 API Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/v1/auth/register` | ❌ | Register new user |
| POST | `/api/v1/auth/login` | ❌ | Login user |
| POST | `/api/v1/auth/refresh-token` | ❌ (cookie) | Rotate tokens |
| POST | `/api/v1/auth/logout` | ✅ | Logout user |
| GET | `/api/v1/auth/me` | ✅ | Get current user |

---

## 🔒 JWT Token Flow

```
1. User logs in
   └──► Server creates accessToken (15min) + refreshToken (7d)
        ├── accessToken returned in JSON body + cookie
        └── refreshToken stored in DB + set as httpOnly cookie

2. Authenticated request
   └──► Client sends accessToken via Authorization header or cookie
        └── Server verifies → allows access

3. Token refresh (automatic via Axios interceptor)
   └──► On 401 response → client calls /refresh-token
        └── Server verifies refreshToken cookie → issues new pair (rotation)

4. Logout
   └──► Server clears refreshToken from DB
        └── Client clears cookies + localStorage
```

---

## 🛡️ Security Practices

- Passwords hashed with **bcrypt** (salt rounds: 12)
- Refresh tokens stored **hashed** and rotated on each use
- HttpOnly, Secure, SameSite=Strict cookies
- Zod schema validation on all inputs
- Sensitive fields excluded from DB queries by default (`select: false`)
- Unified error format prevents information leakage
- `AppError` class separates operational vs programming errors

---

## 📦 Key Dependencies

### Backend
| Package | Purpose |
|---------|---------|
| `express` | HTTP server |
| `mongoose` | MongoDB ODM |
| `jsonwebtoken` | JWT sign/verify |
| `bcryptjs` | Password hashing |
| `zod` | Schema validation |
| `cookie-parser` | Parse HttpOnly cookies |
| `cors` | Cross-origin requests |

### Frontend
| Package | Purpose |
|---------|---------|
| `react-router-dom` | Client-side routing |
| `axios` | HTTP client with interceptors |
| `react-hook-form` | Form state management |
| `zod` + `@hookform/resolvers` | Client-side validation |

---

## 🌱 Seed Data

Run seed to create test users:

```bash
cd backend
npm run seed
```

Test credentials:
- `john@example.com` / `Password123`
- `jane@example.com` / `Password123`