# 🏏 Krikbuzz Live – Real-Time Cricket Match Centre

Krikbuzz Live is a full-stack, real-time cricket match centre that brings cricket fans together through live score updates, ball-by-ball commentary, match predictions, leaderboards, fan discussions and AI-powered match assistance.

The application uses WebSockets to deliver live match updates without requiring users to refresh the page. It also integrates AI to generate match commentary, answer match-related questions and moderate chat messages.

## 🌐 Live Demo

- **Frontend:** https://krikbuzz-live-sigma-six.vercel.app
- **Backend API:** https://krikbuzz-live-backend-ht6h.onrender.com
- **Health Check:** https://krikbuzz-live-backend-ht6h.onrender.com/api/health

## ✨ Features

### 1. Live Match Centre
- Real-time cricket score updates.
- Ball-by-ball delivery information.
- Live match scorecard.
- Automatic match simulation.

### 2. Real-Time Communication
- WebSocket-based live updates.
- Automatic reconnection.
- Replay of missed deliveries after reconnection.
- Sequential delivery tracking using sequence numbers.

### 3. Match Predictions
- Predict the number of runs scored in an over.
- Prediction buckets: 0–5, 6–10 and 11+.
- One prediction per user per over.
- Points awarded based on prediction accuracy.

### 4. Leaderboard
- Displays user rankings.
- Tracks prediction points.
- Rewards accurate predictions.

### 5. Fan Chat
- Real-time cricket discussions.
- Message persistence.
- Rate limiting to prevent spam.
- AI-powered chat moderation.

### 6. AI-Powered AskMatch
- Ask questions about the ongoing match.
- Get answers grounded in available match data.
- AI-generated ball-by-ball commentary.
- Refuses to invent unsupported match information.

### 7. Authentication and Authorization
- User registration and login.
- JWT-based authentication.
- Password hashing using bcrypt.
- Role-based access control for fans and administrators.
- Admin-only match simulation.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React, Vite |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| Real-time Communication | WebSocket (`ws`) |
| AI Integration | Google Gemini API |
| API Testing | Postman |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |
| Version Control | Git, GitHub |

## 🏗️ Architecture

```text
                 ┌──────────────────────┐
                 │       Users          │
                 └──────────┬───────────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │   React + Vite       │
                 │      Frontend       │
                 │       Vercel         │
                 └──────────┬───────────┘
                            │
                   REST API + WebSocket
                            │
                            ▼
                 ┌──────────────────────┐
                 │   Node.js + Express  │
                 │       Backend       │
                 │       Render         │
                 └───────┬──────┬───────┘
                         │      │
                ┌────────▼─┐  ┌─▼────────────┐
                │ MongoDB  │  │ Gemini API   │
                │  Atlas   │  │ AI Services  │
                └──────────┘  └──────────────┘
```

## 📂 Project Structure

```text
krikbuzz-live/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── scripts/
│   │   └── server.js
│   └── package.json
│
└── README.md
```

## ⚙️ Local Installation and Setup

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account
- Google Gemini API key
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Varshini1409/krikbuzz-live.git

```

### 2. Backend Setup

```bash
cd server
npm install
```

Administrator account:
ADMIN_EMAIL=admin@krikbuzz.live
ADMIN_PASSWORD=ChangeMe123!

```bash
node src/scripts/seedAdmin.js
```

Start the backend:

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:5000
VITE_WS_URL=ws://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## 🔗 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Backend health check |
| POST | `/api/auth/signup` | Register a user |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/matches` | Retrieve matches |
| GET | `/api/matches/:id/balls?since=:seq` | Retrieve ball history |
| POST | `/api/matches/:id/predictions` | Submit a prediction |
| GET | `/api/matches/:id/leaderboard` | Retrieve leaderboard |
| POST | `/api/matches/:id/chat` | Send a chat message |
| POST | `/api/matches/:id/ask` | Ask an AI match question |
| POST | `/api/matches/:id/simulate` | Trigger match simulation (admin only) |

### WebSocket

Connection endpoint:

```text
/ws?matchId=<match_id>&since=<sequence_number>
```

WebSocket messages deliver live ball updates with sequential identifiers.

## 🔐 Security

- Password hashing with bcrypt.
- JWT-based user authentication.
- Role-based authorization.
- API rate limiting.
- AI-based chat moderation.
- Environment variables for sensitive credentials.
- CORS configuration for frontend-backend communication.

## 🚀 Deployment

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |

The frontend communicates with the backend through REST APIs and secure WebSocket connections.

## 🔮 Future Enhancements

- Push notifications for wickets and important match events.
- Progressive Web App (PWA) support.
- Offline scorecard access.
- Voice-enabled AskMatch.
- Redis Pub/Sub for scaling WebSocket communication across multiple backend instances.
- AI-generated innings summaries and match highlights.

## 👩‍💻 Author

**Varshini K V**

Computer Science and Engineering  
College of Engineering, Guindy  
Anna University

---
