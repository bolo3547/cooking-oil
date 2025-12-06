# Oil Level Monitoring System

A full-stack system for cooking oil tank level monitoring with ESP32 firmware, Node/Express backend (MySQL/Sequelize), and React frontend.

## Features
- Multi-tank support, real-time updates, role-based access
- Centralized API client with robust error handling
- Safe DB sync with optional admin seeding
- ESP32 firmware: keypad entry, OLED/LCD display, non-blocking pump control

## Quick Start

### Prerequisites
- Node.js 18+
- MySQL 8+
- ESP32 dev board

### Backend
1. Copy `backend/.env.example` to `backend/.env` and set values:
	- `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
	- `JWT_SECRET`
	- `PORT=5005` (recommended)
	- Optional: `DB_SEED_ADMIN=true`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`
2. Install and run:
	```powershell
	cd backend
	npm install
	npm run dev
	```

### Frontend
1. Copy `frontend/.env.example` to `frontend/.env` and set:
	- `REACT_APP_API_BASE_URL=http://localhost:5005/api`
2. Install and start:
	```powershell
	cd frontend
	npm install
	npm start
	```

### Firmware
- Edit `firmware/config.h` with Wi-Fi and API info.
- Wire ultrasonic sensor, keypad, and OLED/LCD as noted in `firmware/oil_monitor.ino` header.
- Flash to ESP32.

## Security
- Do not commit `.env` files. Use the provided `.env.example` templates.

## Notes
- Backend uses safe DB sync by default. Use `DB_FORCE_SYNC=true` only in development.
- Admin seed: enable `DB_SEED_ADMIN=true` for local testing.