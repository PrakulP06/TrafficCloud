# 🚦 TrafficCloud

> A Cloud-Based Real-Time Traffic Information Sharing System built using the MERN Stack.

![React](https://img.shields.io/badge/React-19-blue)
![Node.js](https://img.shields.io/badge/Node.js-Express-green)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-brightgreen)
![Socket.IO](https://img.shields.io/badge/Socket.IO-Real--Time-black)
![JWT](https://img.shields.io/badge/Auth-JWT-orange)

TrafficCloud is a cloud-native web application that enables **real-time traffic information sharing** between Traffic Authorities, Administrators, and the general public.

The project demonstrates practical implementation of modern cloud computing concepts including:

- Cloud deployment
- Real-time communication
- Role-Based Access Control
- Secure Authentication
- Interactive Maps
- REST APIs
- MERN Stack Development

---

# 🌐 Live Demo

### Frontend

https://traffic-cloud-seven.vercel.app

### Backend API

https://trafficcloud-backend.onrender.com

--

# 📖 Table of Contents

- Introduction
- Features
- System Architecture
- Technology Stack
- User Roles
- Project Structure
- Installation
- Environment Variables
- Running the Project
- API Overview
- Testing
- Deployment
- Future Scope
- Documentation
- License

---

# 📚 Introduction

TrafficCloud was developed to solve the problem of fragmented traffic information shared through social media, messaging platforms, and manual observation.

The application provides a centralized cloud-hosted platform where:

- Traffic Authorities report incidents
- Administrators manage users
- Citizens receive real-time updates

Traffic updates are synchronized instantly using Socket.IO, providing live traffic monitoring without refreshing the application.

---

# ✨ Features

## Authentication

- JWT Authentication
- Secure Login
- User Registration
- Password Hashing (bcrypt)

---

## Role-Based Access

### Public User

- View Dashboard
- View Traffic Map
- Search Incidents
- Filter Incidents

---

### Traffic Authority

Everything available to Public User plus:

- Add Incidents
- Edit Incidents
- Resolve Incidents

---

### Administrator

Everything available to Authority plus:

- User Management
- Promote Users
- Demote Users
- Delete Users
- Full Incident Control

---

## Traffic Management

- Add Incident
- Update Incident
- Delete Incident
- Resolve Incident
- Severity Levels
- Status Tracking

---

## Dashboard

- Active Incidents
- Incident Statistics
- Search
- Filters
- Charts
- Analytics

---

## Interactive Map

- Leaflet Integration
- Live Traffic Locations
- Marker Popups
- Real-Time Updates

---

## Real-Time Communication

Powered by Socket.IO

Whenever an incident is created, updated or deleted:

- Database updates
- Socket.IO broadcasts
- Dashboard refreshes
- Map refreshes

No manual refresh required.

---

# 🏗 System Architecture

```
Users
   │
   ▼
React Frontend (Vercel)
   │
REST API + Socket.IO
   │
Express.js Backend (Render)
   │
MongoDB Atlas
```

---

# ⚙ Technology Stack

## Frontend

- React
- Vite
- Tailwind CSS
- React Router
- Leaflet
- Recharts
- Axios

---

## Backend

- Node.js
- Express.js
- Socket.IO
- JWT
- bcrypt

---

## Database

- MongoDB Atlas

---

## Deployment

- Vercel
- Render

---

## Development Tools

- VS Code
- Git
- GitHub
- Postman

---

# 👥 User Roles

| Role | Permissions |
|-------|-------------|
| Public | View Traffic |
| Authority | Manage Incidents |
| Admin | Manage Users + Incidents |

---

# 📁 Project Structure

```
TrafficCloud
│
├── frontend
│   ├── src
│   ├── components
│   ├── pages
│   ├── context
│   ├── services
│   └── assets
│
├── backend
│   ├── controllers
│   ├── middleware
│   ├── models
│   ├── routes
│   ├── config
│   └── server.js
│
└── README.md
```

---

# 🚀 Installation

Clone repository

```bash
git clone https://github.com/PrakulP06/TrafficCloud.git
```

Enter project

```bash
cd TrafficCloud
```

---

## Install Frontend

```bash
cd frontend

npm install

npm run dev
```

---

## Install Backend

```bash
cd backend

npm install

npm start
```

---

# 🔐 Environment Variables

Backend

```
PORT=

MONGO_URI=

JWT_SECRET=

CLIENT_URL=
```

---

# 🔄 API Overview

Authentication

```
POST /api/auth/register

POST /api/auth/login
```

Traffic

```
GET /api/traffic

POST /api/traffic

PUT /api/traffic/:id

DELETE /api/traffic/:id
```

Incident listing supports pagination and server-side filters:

```
GET /api/traffic?page=1&limit=20&severity=high&status=blocked&incidentType=accident&resolved=false
```

The response contains `data` and `pagination` fields. Health and database readiness:

```
GET /health
```

Users

```
GET /api/users

PUT /api/users/:id

DELETE /api/users/:id
```

---

# 🧪 Testing

TrafficCloud was tested using:

- Functional Testing
- Security Testing
- Integration Testing
- User Acceptance Testing

Modules tested include:

- Registration
- Login
- Dashboard
- Traffic Management
- Search
- Filter
- Interactive Map
- User Management
- JWT Authentication
- Socket.IO Synchronization
- Logout

All planned test cases passed successfully.

---

# ☁ Cloud Deployment

Frontend

- Vercel

Backend

- Render

Database

- MongoDB Atlas

---

# 🔒 Security

- JWT Authentication
- bcrypt Password Hashing
- Protected Routes
- Role-Based Authorization
- Environment Variables
- Secure REST APIs

---

# 📈 Future Enhancements

- AI Traffic Prediction
- Google Maps Integration
- Push Notifications
- Mobile Application
- GPS Tracking
- Route Optimization
- Emergency Alert System
- Machine Learning Analytics

---

# 📚 Documentation

Project includes:

- Industry Project Report
- User Manual
- Test Documentation
- Presentation
- UML Diagrams
- ER Diagram
- DFD Level 0
- DFD Level 1
- Flowchart
- Sequence Diagram
- Component Diagram

---

# 🎯 Learning Outcomes

This project demonstrates practical experience with:

- Cloud Computing
- MERN Stack Development
- REST APIs
- MongoDB Atlas
- JWT Authentication
- Socket.IO
- Role-Based Access Control
- Real-Time Web Applications
- Cloud Deployment
- Software Testing
- SDLC

---

# 👨‍💻 Author

**Prakul Prashant**

Bachelor of Computer Applications (Cloud & Security)

Amity University Online

TCS iON IP 135 - Cloud-Based Real-Time Traffic Information Sharing System

GitHub

https://github.com/PrakulP06


⭐ If you found this project useful, consider giving the repository a star.
