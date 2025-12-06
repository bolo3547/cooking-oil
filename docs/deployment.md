# Deployment Guide

## Backend Deployment (Railway)
1. Create Railway account
2. Connect GitHub repo
3. Set environment variables in Railway dashboard
4. Deploy

## Frontend Deployment (Vercel)
1. Create Vercel account
2. Connect GitHub repo
3. Set environment variables
4. Deploy

## Database (PlanetScale)
1. Create PlanetScale account
2. Create database
3. Run schema.sql
4. Get connection string for backend

## ESP32
- Update API_URL in config.h to production URL
- Ensure HTTPS is used
- Flash firmware to devices

## HTTPS
- Use Let's Encrypt for free SSL
- Configure backend to enforce HTTPS