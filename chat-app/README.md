# Real-Time Chat Application
### Node.js · Socket.io · MongoDB · Docker Compose · GitHub Actions CI/CD

---

## Quick Start

You can run this project either **locally without Docker** (uses an automatic in-memory database) or **with Docker**.

### Option A: Local Development (No Docker needed)
```bash
# 1. Clone the repo
git clone https://github.com/<your-username>/chat-app.git
cd chat-app

# 2. Setup backend (starts in-memory MongoDB by default)
cd backend
npm install
cp .env.example .env
npm run dev

# 3. Setup frontend (in a new terminal)
cd ../frontend
npm install
npm run dev

# 4. Open browser
open http://localhost:5173
```

### Option B: Using Docker Compose
```bash
# 1. Clone the repo
git clone https://github.com/<your-username>/chat-app.git
cd chat-app

# 2. Copy and fill environment variables
cp .env.example .env
cp backend/.env.example backend/.env

# 3. Build and start all containers
docker compose up --build -d

# 4. Open browser
open http://localhost
```

## Project Structure

```
chat-app/
├── backend/          # Node.js + Express + Socket.io
│   ├── src/
│   │   ├── config/   # MongoDB connection
│   │   ├── models/   # Mongoose schemas (User, Room, Message)
│   │   ├── routes/   # REST API routes (auth, rooms, messages)
│   │   ├── middleware/# JWT authentication
│   │   ├── sockets/  # Socket.io event handlers
│   │   ├── app.js    # Express app
│   │   └── index.js  # Server entry point
│   └── tests/        # Jest + Supertest tests
├── frontend/         # React.js + Tailwind CSS
│   └── src/
│       ├── context/  # AuthContext (JWT state)
│       ├── pages/    # Login, Register, Chat pages
│       └── components/ # Sidebar, ChatWindow
├── nginx/            # Reverse proxy config
├── .github/workflows/# GitHub Actions CI/CD pipeline
└── docker-compose.yml
```

## Services

| Service  | Technology      | Port |
|----------|----------------|------|
| Frontend | React + Nginx   | 80   |
| Backend  | Node.js + Socket.io | 3001 (internal) |
| Database | MongoDB 7       | 27017 (internal) |
| Proxy    | Nginx           | 80   |

## Running Tests

```bash
# Inside Docker
docker compose run --rm backend npm test

# Locally
cd backend && npm install && npm test
```

## CI/CD (GitHub Actions)

Set these secrets in your GitHub repo:

| Secret | Description |
|--------|-------------|
| `DOCKERHUB_USERNAME` | Docker Hub username |
| `DOCKERHUB_TOKEN` | Docker Hub access token |
| `SERVER_HOST` | Deployment server IP |
| `SERVER_USER` | SSH username (e.g. ubuntu) |
| `SSH_PRIVATE_KEY` | Private SSH key for server |

Pipeline runs on every push to `main`:
1. **Test** – Jest unit + integration tests
2. **Build & Push** – Docker images to Docker Hub
3. **Deploy** – SSH rolling restart on server

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Register user |
| POST | `/api/auth/login` | No | Login + get JWT |
| GET | `/api/auth/me` | Yes | Current user |
| GET | `/api/rooms` | Yes | List rooms |
| POST | `/api/rooms` | Yes | Create room |
| GET | `/api/messages/:roomId` | Yes | Room message history |
| GET | `/api/health` | No | Health check |

## Socket.io Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `room:join` | Client → Server | Join a chat room |
| `room:leave` | Client → Server | Leave a chat room |
| `room:history` | Server → Client | Message history on join |
| `message:send` | Client → Server | Send a new message |
| `message:receive` | Server → Client | Broadcast message to room |
| `user:typing` | Bidirectional | Typing indicator |
| `user:presence` | Server → Client | Online/offline status |
