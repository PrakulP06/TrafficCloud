# TrafficCloud 🚦

TrafficCloud is a cloud-based web application that helps users view and share real-time traffic information. The system allows traffic authorities and administrators to report incidents such as accidents, roadblocks, traffic congestion, construction work, and signal failures. These updates are displayed instantly to all connected users on an interactive map using WebSockets.

The main objective of the project is to provide a centralized platform where traffic information can be shared quickly, helping commuters make better travel decisions while demonstrating the use of modern cloud technologies.

---

## 🌐 Live Demo

**Frontend:** https://traffic-cloud-seven.vercel.app

**Backend:** https://trafficcloud-backend.onrender.com

---

## Features

- Interactive traffic map built using Leaflet.
- Real-time traffic updates using Socket.IO.
- Secure user authentication with JWT.
- Password encryption using bcrypt.
- Role-based access for Public Users, Traffic Authorities, and Administrators.
- Dashboard with charts and traffic statistics.
- Search and filter traffic incidents.
- User management for administrators.
- Cloud deployment using Vercel, Render, and MongoDB Atlas.

---

## Technology Stack

### Frontend
- React (Vite)
- Tailwind CSS
- React Router
- Leaflet
- Recharts
- Axios
- Socket.IO Client

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcrypt
- Socket.IO

### Deployment
- Vercel
- Render
- MongoDB Atlas

---

## User Roles

| Role | Permissions |
|------|-------------|
| Public User | View traffic information and map |
| Traffic Authority | Add, update, and resolve traffic incidents |
| Administrator | Full access including user management and incident deletion |

All newly registered users are assigned the **Public User** role. An administrator can later promote users to higher roles.

---

## Project Structure

```
TrafficCloud/
│
├── frontend/
│   ├── src/
│   ├── components/
│   ├── pages/
│   ├── services/
│   ├── context/
│   └── routes/
│
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── tests/
│   └── server.js
│
└── README.md
```

---

## Installation

### Clone the Repository

```bash
git clone https://github.com/PrakulP06/TrafficCloud.git
```

### Backend Setup

```bash
cd backend
npm install
npm run dev
```

Create a `.env` file inside the backend folder.

```env
PORT=5000
MONGO_URI=Your MongoDB URI
JWT_SECRET=Your Secret Key
CLIENT_URL=http://localhost:5173
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Create a `.env` file inside the frontend folder.

```env
VITE_API_URL=http://localhost:5000/api
```

---

## Running the Project

Backend:

```bash
npm run dev
```

Frontend:

```bash
npm run dev
```

Open your browser and visit:

```
http://localhost:5173
```

---

## API Endpoints

| Method | Endpoint | Description |
|---------|----------|-------------|
| POST | /api/auth/register | Register a new user |
| POST | /api/auth/login | Login |
| GET | /api/traffic | Get all incidents |
| POST | /api/traffic | Add a new incident |
| PUT | /api/traffic/:id | Update an incident |
| DELETE | /api/traffic/:id | Delete an incident |
| GET | /api/users | Get all users |
| PUT | /api/users/:id/role | Update user role |

---

## Security

- Passwords are encrypted using bcrypt.
- JWT is used for authentication.
- Protected routes ensure only authorized users can perform specific actions.
- Environment variables are used to store sensitive information securely.

---

## Future Improvements

- Push notifications
- Google Maps integration
- AI-based traffic prediction
- Mobile application
- Route optimization
- Emergency alert system

---

## Developer

**Prakul Prashant**

Bachelor of Computer Applications (BCA) – Cloud & Security

Amity University Online

GitHub: https://github.com/PrakulP06

## License

This project was developed as part of the Industry Project for the BCA (Cloud & Security) program at Amity University Online.