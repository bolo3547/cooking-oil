# Setup Instructions

## Backend Setup
1. Navigate to backend directory: `cd backend`
2. Install dependencies: `npm install`
3. Copy .env.example to .env and fill in values
4. Set up MySQL database and run schema.sql
5. Start server: `npm run dev`

## Frontend Setup
1. Navigate to frontend directory: `cd frontend`
2. Install dependencies: `npm install`
3. Copy .env.example to .env and fill in values
4. Start app: `npm start`

## ESP32 Setup
1. Install Arduino IDE
2. Install ESP32 board support
3. Install required libraries: WiFi, HTTPClient, ArduinoJson
4. Update config.h with your values
5. Upload oil_monitor.ino to ESP32

## Database Setup
- Use MySQL Workbench or CLI to create database
- Run the schema.sql file to create tables and insert sample data