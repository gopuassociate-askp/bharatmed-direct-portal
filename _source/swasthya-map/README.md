# Swasthya Map (Self-Hosted Full-Stack Build)

Complete **FastAPI + MongoDB** backend and **React 19 + Vite + TypeScript** frontend compiled from your project files with local storage, local dev auth, and zero Emergent cloud lock-in.

## Quick Start (Windows / Mac / Linux)

### 1. Start MongoDB
Ensure MongoDB Community Server is running locally on `mongodb://localhost:27017`.

### 2. Run the Backend (Terminal 1)
```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# Mac/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
python seed.py
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

### 3. Run the Frontend (Terminal 2)
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.
