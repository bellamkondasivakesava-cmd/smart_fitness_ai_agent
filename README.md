# FlexPulse AI: Gym Exercise Classification Agent

FlexPulse AI is a production-ready AI Gym Exercise Classification and Coaching Agent. It loads pre-trained machine learning models (Random Forest, XGBoost, SVM, KNN, and MLP) to predict exercises from rating, muscle groups, equipment, and textual cues. It tracks workout histories in an SQLite database, displays performance metrics on an interactive dashboard, and features a certified AI Fitness Coach chatbot.

---

## 📁 Directory Structure

```text
c:\smart_fitness_ai_agent/
├── backend/
│   ├── app/
│   │   ├── config.py       # Configuration & exercise metadata catalogs
│   │   ├── database.py     # SQLAlchemy DB connection & sessions
│   │   ├── models.py       # WorkoutHistory SQLite database tables
│   │   ├── schemas.py      # Input validation & schema serialization
│   │   ├── predictor.py    # Preprocessors & ML model prediction routines
│   │   ├── coach.py        # Gemini AI & rule-based chatbot guides
│   │   └── main.py         # Routes, startup handlers, CORS setups
│   └── requirements.txt    # Python packages (xgboost==2.0.3, scikit-learn==1.8.0)
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── Layout.tsx  # Sidebar navigation & theme toggle
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx  # Dynamic statistics overview cards
│   │   │   ├── Prediction.tsx # Dynamically loaded predictor form & results
│   │   │   ├── Coach.tsx      # Conversation bubble panels with suggestions
│   │   │   ├── History.tsx    # Filterable data tables & CSV exporter
│   │   │   └── Analytics.tsx  # Interactive charts (Bar, Area, Pie)
│   │   ├── services/
│   │   │   └── api.ts      # Axios request handlers & backend interfaces
│   │   ├── App.tsx         # Tab router core
│   │   ├── index.css       # Tailwind directives & glass panels styles
│   │   └── main.tsx        # React client renderer
│   ├── package.json        # NPM dependencies (Recharts, Lucide, Axios)
│   ├── tailwind.config.js  # Styling guidelines & dark configurations
│   └── vite.config.ts      # Vite compiling options
├── models/
│   ├── random_forest.pkl
│   ├── svm.pkl
│   ├── knn.pkl
│   ├── mlp.pkl
│   ├── xgboost.pkl
│   ├── scaler.pkl          # Target scaler for rating parameter
│   ├── label_encoder.pkl   # Index converter for exercise classes
│   └── feature_columns.pkl # Column template from training
├── database/
│   └── fitness.db          # Created dynamically on backend startup
├── Dockerfile
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## ⚡ Quickstart Guide (Local Development)

### 1. Start Python FastAPI Backend
From the root directory, navigate to `backend/`, initialize your virtual environment, and install dependencies:
```bash
cd backend
python -m venv venv
# On Windows powershell:
.\venv\Scripts\Activate.ps1
# On Mac/Linux:
source venv/bin/activate

pip install -r requirements.txt
```
To run the server locally on port 8000:
```bash
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```
Open [http://localhost:8000/docs](http://localhost:8000/docs) in your browser to inspect the OpenAPI docs.

### 2. Start Vite React Frontend
Open a new terminal session, navigate to the `frontend/` directory, install packages, and spin up the Vite development server:
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) to interact with the application.

---

## 🐳 Docker Deployment (Unified Mode)

The project includes a multi-stage Docker build that runs both the React web client and Python backend inside a single optimized container. 

To build and launch the environment:
1. Create a `.env` file containing your configurations:
   ```bash
   cp .env.example .env
   ```
2. Build and run using Docker Compose:
   ```bash
   docker-compose up --build
   ```
3. Access the web interface at [http://localhost:8000](http://localhost:8000).

---

## 🦾 Machine Learning Details

### Model Features
The pre-trained classifiers expect a 10-feature structure:
1. `Rating` (Scaled using `scaler.pkl`)
2. `Desc` one-hot features:
   - `Desc_The cable seated row is a popular exercise...`
   - `Desc_The decline bar press sit-up is...`
   - `Desc_The dumbbell step-up is...`
   - `Desc_The seated rear delt fly is...`
3. `BodyPart` one-hot features:
   - `BodyPart_Middle Back`
   - `BodyPart_Quadriceps`
   - `BodyPart_Shoulders`
4. `Equipment` one-hot features:
   - `Equipment_Cable`
   - `Equipment_Dumbbell`

### Target Classification Classes
Predictions are mapped from indices to standard exercise names via `label_encoder.pkl`:
- Index `16` &rarr; `Arnold press` (Mapped from `0` in XGBoost)
- Index `124` &rarr; `Decline bar press sit-up` (Mapped from `1` in XGBoost)
- Index `156` &rarr; `Dumbbell step-up` (Mapped from `2` in XGBoost)
- Index `336` &rarr; `Seated Cable Rows` (Mapped from `3` in XGBoost)
- Index `351` &rarr; `Seated rear delt fly` (Mapped from `4` in XGBoost)

---

## 📡 Backend API Endpoints

- `GET /` - Root confirmation response.
- `GET /health` - System health status logs.
- `GET /models` - List memory-loaded classifiers and dynamic feature columns.
- `POST /predict` - Run predictions, compute calories/recommendations, and save log.
- `POST /chat` - Personal AI Fitness Coach chatbot (supporting Gemini or rule-based fallback).
- `GET /history` - List workout logs (supports `search`, `model_name`, and `difficulty` filters).
- `DELETE /history` - Truncate history log database.
