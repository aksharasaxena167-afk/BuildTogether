# BuildTogether – Dockerized Full Stack Collaboration Platform

## Cloud Computing Internship Project

### Project Title
**Dockerized Web App Deployment Using Docker**

---

## 📖 Project Overview

BuildTogether is a full-stack collaboration platform designed for students and developers to discover projects, find teammates, manage project workspaces, and collaborate in real time.

As part of the Cloud Computing Internship, this project has been containerized using **Docker**. The frontend and backend run inside separate Docker containers, providing a consistent and portable development environment.

---

## 🚀 Features

- User Registration & Login (JWT Authentication)
- Find Teammates
- Project Discovery & Recommendations
- Create & Manage Projects
- Real-Time Notifications
- Task Management
- Real-Time Collaboration using Socket.io
- Secure REST APIs
- Dockerized Client & Server

---

## 🛠️ Tech Stack

### Frontend
- React
- Vite
- Tailwind CSS
- Redux Toolkit
- React Router DOM
- Axios
- Framer Motion
- Socket.io Client

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Socket.io

### Cloud & DevOps
- Docker
- Docker Compose

---

## 📂 Project Structure

```
BuildTogether
│
├── client
│   ├── Dockerfile
│   ├── .dockerignore
│   └── ...
│
├── server
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .env.example
│   └── ...
│
├── docker-compose.yml
└── README.md
```

---

# ⚙️ Environment Variables

Create a `.env` file inside the **server** directory using the following template.

```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://host.docker.internal:27017/buildtogether
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

---

# 🐳 Running with Docker

## Step 1

Clone the repository.

```bash
git clone <repository-url>
```

---

## Step 2

Move to the project directory.

```bash
cd BuildTogether
```

---

## Step 3

Build and start the containers.

```bash
docker compose up
```

---

## Step 4

To stop the application.

```bash
docker compose down
```

---

# 🌐 Application URLs

Frontend

```
http://localhost:5173
```

Backend Health API

```
http://localhost:5000/health
```

---

# 🐳 Docker Components

This project includes:

- Dockerfile for React Frontend
- Dockerfile for Node.js Backend
- Docker Compose Configuration
- Containerized React Application
- Containerized Express Server

---

# 📚 Cloud Computing Concepts Implemented

- Docker Images
- Docker Containers
- Dockerfile
- Docker Compose
- Container Networking
- Port Mapping
- Environment Variables
- Full Stack Application Containerization

---

# 🚀 Future Enhancements

- Deploy containers on IBM Cloud
- Containerize MongoDB using Docker
- CI/CD Pipeline Integration
- Kubernetes Deployment
- Monitoring & Logging

---

# 👩‍💻 Author

**Akshara Saxena**

Cloud Computing Internship Project
