# LediGlow Finance — Backend

## Setup
1) Create `backend/.env` with `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, SMTP settings
2) Install deps: `npm i` (at repo root)
3) Push schema: `npm run db:push`
4) Dev: `npm run dev:backend`

## API Summary
- POST `/api/auth/register` { name, email, password }
- POST `/api/auth/login` { email, password } -> { accessToken, refreshToken }
- POST `/api/auth/verify-email` { token }
- POST `/api/auth/refresh-token` { refreshToken } -> { accessToken }

- GET `/api/users/me` (auth)
- PUT `/api/users/me` (auth)
- POST `/api/users/me/documents` (auth, multipart `file`, body: { type })

- POST `/api/loans` (auth) -> create application
- GET `/api/loans` (auth) -> list
- GET `/api/loans/:id` (auth) -> detail

- GET `/api/admin/applications` (admin) ?status=&q=
- GET `/api/admin/applications/:id` (admin)
- POST `/api/admin/applications/:id/decision` (admin) { decision: APPROVED|REJECTED, notes? }
- GET `/api/admin/analytics/summary` (admin)

Auth: Bearer token in `Authorization` header.

## Notes
- File upload stored under `backend/uploads/` for dev.
- Email sending is stubbed; replace with Nodemailer transport.
