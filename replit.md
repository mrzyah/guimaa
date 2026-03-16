# Tool lấy mã otp garena

A professional React/Express web tool for sending OTP verification codes to Garena accounts via email. Dev by nhayy.

## Architecture

- **Frontend**: React + TypeScript + Vite, TanStack Query, shadcn/ui, Tailwind CSS
- **Backend**: Express.js (TypeScript) serving both the API and the Vite frontend
- **Theme**: Dark gaming theme — deep navy background, Garena orange primary, teal accent

## Key Features

1. **Trang Lấy Mã** (`/`): Enter email → send OTP via Garena API
2. **Trang Cài Cookie** (`/cookie`): Manage Datadome cookie (24h lifetime) for Garena API auth

## Business Logic

- Calls `https://sso.garena.com/api/send_register_code_email` with `username: "nhayycte0017"`
- Datadome cookie stored in `cookie_data.json` at project root with 24h expiry
- 403 response = DataDome blocked → return captcha URL for user to resolve

## API Endpoints

- `GET /api/cookie-status` — returns cookie validity and time remaining
- `POST /api/save-cookie` — saves a new datadome cookie
- `POST /api/get-captcha-link` — triggers a dummy request to get the DataDome captcha URL
- `POST /api/send-otp` — sends OTP to the given email via Garena API

## Files

- `server/routes.ts` — all API routes and Garena request logic
- `client/src/pages/home.tsx` — OTP sending page
- `client/src/pages/cookie-manager.tsx` — Cookie management page
- `client/src/components/layout.tsx` — shared navigation header and footer
- `cookie_data.json` — persisted cookie data (auto-created on first save)

## Design

- No emojis — all icons from lucide-react
- Brand: "Tool lấy mã otp garena" + "dev by nhayy"
- Dark gaming aesthetic: `222 20% 7%` background, `27 96% 56%` orange primary, `197 80% 42%` teal accent
- Glow effects, animated borders, progress bars
