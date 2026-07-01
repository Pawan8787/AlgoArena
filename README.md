# AlgoArena

A competitive coding platform where you can challenge your friends to solve Codeforces problems in real-time. Track progress, improve skills, and compete head-to-head!

## Tech Stack

- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Express + Prisma + Socket.IO
- **Database**: MongoDB Atlas
- **Auth**: JWT-based authentication

## Project Structure

```
algoarena/
├── frontend/          # React + Vite frontend
│   ├── src/
│   │   ├── pages/     # Route pages
│   │   ├── components/# Reusable components
│   │   └── lib/       # Context & utilities
│   └── ...
├── backend/           # Express backend
│   ├── src/
│   │   ├── routes/    # API routes
│   │   ├── middleware/ # Auth middleware
│   │   └── lib/       # Prisma & Socket.IO
│   └── ...
└── ...
```

## Getting Started

### Prerequisites

- Node.js (v18+)
- MongoDB Atlas account

### Setup

1. **Clone the repo**
   ```bash
   git clone https://github.com/YOUR_USERNAME/algoarena.git
   cd algoarena
   ```

2. **Backend setup**
   ```bash
   cd backend
   cp .env.example .env
   # Fill in your MongoDB URL and JWT secret in .env
   npm install
   npx prisma generate
   npm run dev
   ```

3. **Frontend setup** (in a new terminal)
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Features

- 🔥 **Real-time battles** — Compete head-to-head with Socket.IO
- 🏆 **Codeforces integration** — Problems sourced from Codeforces
- 📊 **Live progress tracking** — See who's solving what in real-time
- 🔐 **Secure auth** — JWT-based authentication with bcrypt
- 🎨 **Cyberpunk UI** — Modern dark theme with glassmorphism

## License

MIT
