-- MySQL Schema for Cooking Oil Monitor

CREATE DATABASE IF NOT EXISTS oil_monitor;
USE oil_monitor;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'viewer') DEFAULT 'viewer',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE devices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  deviceId VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  location VARCHAR(255) NOT NULL,
  tank_height_cm FLOAT NOT NULL,
  max_capacity_kg FLOAT NOT NULL,
  status ENUM('online', 'offline', 'alert') DEFAULT 'offline',
  pump_status ENUM('on', 'off', 'maintenance') DEFAULT 'off',
  lastSeen TIMESTAMP NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE readings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  deviceId VARCHAR(255) NOT NULL,
  level_cm FLOAT NOT NULL,
  percentage FLOAT NOT NULL,
  kg_remaining FLOAT NOT NULL,
  flow_rate_lpm FLOAT DEFAULT 0,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (deviceId) REFERENCES devices(deviceId) ON DELETE CASCADE
);

-- Insert sample data
INSERT INTO users (name, email, password, role) VALUES 
('Admin User', 'admin@example.com', '$2a$10$examplehashedpassword', 'admin'),
('Viewer User', 'viewer@example.com', '$2a$10$examplehashedpassword', 'viewer');

INSERT INTO devices (deviceId, name, location, tank_height_cm, max_capacity_kg, pump_status) VALUES 
('TANK_MAIN_1', 'Main Tank 1', 'Restaurant A, Lusaka, Zambia', 200, 1000, 'off'),
('TANK_SIDE_1', 'Side Tank 1', 'Restaurant B, Lusaka, Zambia', 150, 750, 'off');