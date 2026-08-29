# 🛡️ AI-Powered Multi-Modal Content Moderation System

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.18-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.109-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![PyTorch](https://img.shields.io/badge/PyTorch-2.1-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white)](https://pytorch.org/)
[![HuggingFace](https://img.shields.io/badge/CLIP-Transformers-FFD21E?style=for-the-badge&logo=huggingface&logoColor=black)](https://huggingface.co/openai/clip-vit-base-patch32)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.0-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)

A comprehensive, full-stack AI content moderation platform designed to detect, filter, and moderate harmful user-generated content in real-time. The system combines modern machine learning models (OpenAI CLIP Vision-Language model) with a secure Node.js/Express backend, MongoDB logging, and an interactive Cyberpunk-themed React dashboard.

---

## ✨ Features

- 🔞 **Zero-Shot NSFW & Adult Content Detection**:
  - Leverages OpenAI CLIP (`openai/clip-vit-base-patch32`) for zero-shot image classification.
  - Automatically identifies safe, nude, sexual, adult, violence, blood, and gore content with confidence scoring.
- 🤖 **Deepfake & AI-Generated Media Scanner**:
  - Analyzes image authenticity and identifies AI-synthesized imagery or deepfake face manipulations.
- 💬 **Intelligent Text Sanitization**:
  - Catches profanities, hate speech, and obfuscated/masked swear words (e.g. `f*ck`, `s**t`) with automatic masking (`***`).
- 🔐 **JWT Authentication & Role-Based Access Control (RBAC)**:
  - Secure user registration and login with `bcrypt` password hashing.
  - Granular permissions for standard `user` and `admin` roles.
- 📊 **Real-Time Admin Panel**:
  - Live moderation audit logs with detailed breakdown of confidence scores, original content, action taken (`allowed`, `filtered`, `removed`), and timestamps.
- 🚨 **Security Attack Telemetry**:
  - Dedicated telemetry monitor tracking simulated attack attempts (SQLi, XSS, CSRF, Brute Force, Command Injection).
- 🎨 **Sleek Cyberpunk UI/UX**:
  - Built with responsive design, glowing HUD indicators, scanline overlay, and real-time status feedback.

---

## 🏗️ Architecture

```mermaid
flowchart TD
    subgraph Client ["Frontend (React 19 SPA)"]
        UI[User / Admin UI]
        Upload[Image Scanner & Text Form]
        Admin[Admin Dashboard & Attack Logs]
    end

    subgraph Backend ["Backend (Node.js & Express)"]
        Auth[Auth Middleware & JWT]
        ModRoutes[Moderation & Analysis Routes]
        Notify[Notification Service]
        DB_Layer[Mongoose ODM]
    end

    subgraph ML_Microservice ["ML Service (FastAPI & PyTorch)"]
        CLIP[CLIP ViT-Base-Patch32 Model]
        NSFW_Endpoint["/nsfw (Zero-Shot Classifier)"]
        Deepfake_Endpoint["/deepfake (Face & Artifact Analysis)"]
        AIGen_Endpoint["/ai-generated (AI Art Detection)"]
    end

    subgraph Database ["Database"]
        Mongo[(MongoDB Database)]
    end

    UI -->|HTTP / JSON / Multipart| ModRoutes
    UI -->|JWT Auth| Auth
    ModRoutes -->|Image Stream| NSFW_Endpoint
    ModRoutes -->|Image Stream| Deepfake_Endpoint
    ModRoutes -->|Image Stream| AIGen_Endpoint
    NSFW_Endpoint --> CLIP
    Deepfake_Endpoint --> CLIP
    AIGen_Endpoint --> CLIP
    ModRoutes --> DB_Layer
    DB_Layer --> Mongo
    Admin -->|Fetch Logs| ModRoutes
```

---

## 📁 Repository Structure

```text
content-moderation-system/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection helper
│   ├── middleware/
│   │   ├── adminMiddleware.js    # Protects admin-only routes
│   │   └── authMiddleware.js     # JWT token verification
│   ├── models/
│   │   ├── ModerationLog.js      # Moderation audit log schema
│   │   └── User.js               # User accounts & bcrypt hashing
│   ├── routes/
│   │   ├── adminRoutes.js        # Admin moderation logs retrieval
│   │   ├── authRoutes.js         # User registration & login
│   │   ├── imageRoutes.js        # Standalone image analysis route
│   │   ├── moderationRoutes.js   # Full multi-modal scan & enforcement
│   │   └── textRoutes.js         # Standalone text analysis route
│   ├── services/
│   │   ├── deepfakeDetector.js   # Client for FastAPI deepfake/AI endpoints
│   │   ├── imageModeration.js    # Client for FastAPI NSFW endpoints
│   │   └── textModeration.js     # Regex-based text filter engine
│   ├── uploads/                  # Temporary upload storage (.gitkeep)
│   ├── utils/
│   │   └── notificationService.js# User violation notifications
│   ├── .env.example              # Sample backend environment configuration
│   ├── package.json              # Backend dependencies & scripts
│   └── server.js                 # Express application entry point
├── frontend/
│   ├── public/
│   │   └── index.html            # HTML template
│   ├── src/
│   │   ├── components/
│   │   │   ├── ImageUpload.js    # Interactive image moderation component
│   │   │   ├── Login.js          # User login component
│   │   │   ├── Navbar.js         # Global navigation bar
│   │   │   ├── PostForm.js       # Real-time text analysis component
│   │   │   └── Register.js       # User registration component
│   │   ├── pages/
│   │   │   ├── AdminPanel.js     # Moderation logs & review dashboard
│   │   │   ├── AttackLogs.js     # Security telemetry dashboard
│   │   │   ├── Dashboard.js      # Main scanner dashboard
│   │   │   └── Home.js           # Hero & feature showcase page
│   │   ├── services/
│   │   │   └── api.js            # Axios client with JWT interceptor
│   │   ├── App.js                # React Router root setup
│   │   ├── index.css             # Cyberpunk UI design system
│   │   └── index.js              # React DOM render entry
│   └── package.json              # Frontend dependencies
├── logs/                         # Application log storage (.gitkeep)
├── ml_service/
│   ├── main.py                   # FastAPI application with CLIP model
│   └── requirements.txt          # Python ML dependencies
├── .gitignore                    # Git ignore rules for clean commits
├── package.json                  # Root project scripts
└── README.md                     # Documentation
```

---

## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed on your machine:
- **Node.js**: `v18.0.0` or higher ([Download Node.js](https://nodejs.org/))
- **Python**: `v3.9` to `v3.12` ([Download Python](https://www.python.org/))
- **MongoDB**: Community Edition or MongoDB Atlas connection ([Download MongoDB](https://www.mongodb.com/try/download/community))
- **Git**: ([Download Git](https://git-scm.com/))

---

### Step 1: Clone the Repository

```bash
git clone https://github.com/your-username/content-moderation-system.git
cd content-moderation-system
```

---

### Step 2: Setup and Run the Python ML Microservice

1. Navigate to the `ml_service` directory:
   ```bash
   cd ml_service
   ```
2. Create and activate a virtual environment:
   - **Windows (Command Prompt / PowerShell):**
     ```bash
     python -m venv venv
     .\venv\Scripts\activate
     ```
   - **macOS / Linux:**
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```
3. Install the required Python packages:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the FastAPI server:
   ```bash
   python main.py
   ```
   > 🚀 The ML service will load the CLIP model and listen at `http://127.0.0.1:8000`.

---

### Step 3: Setup and Run the Backend Server

1. Open a new terminal window and navigate to `backend`:
   ```bash
   cd backend
   ```
2. Create your `.env` file from the provided template:
   ```bash
   cp .env.example .env
   ```
3. Verify or update the environment variables in `.env`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/ai_moderation
   JWT_SECRET=your_super_secret_jwt_key
   ML_SERVICE_URL=http://127.0.0.1:8000
   ```
4. Install backend dependencies:
   ```bash
   npm install
   ```
5. Start the backend server:
   ```bash
   npm start
   ```
   > 🚀 The backend will connect to MongoDB and listen on `http://localhost:5000`.

---

### Step 4: Setup and Run the Frontend Application

1. Open a third terminal window and navigate to `frontend`:
   ```bash
   cd frontend
   ```
2. Install frontend dependencies:
   ```bash
   npm install
   ```
3. Start the React development server:
   ```bash
   npm start
   ```
   > 🌐 The frontend will launch in your browser at `http://localhost:3000`.

---

## 📡 API Reference

### Authentication Endpoints
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new user (`username`, `email`, `password`) | No |
| `POST` | `/api/auth/login` | Login and receive a JWT token | No |

### Moderation & Analysis Endpoints
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/moderation/image-check` | Comprehensive scan (NSFW + Deepfake + AI Gen) & enforcement | Yes (JWT) |
| `POST` | `/api/moderation/text-check` | Real-time text sanitization & profanity filtering | Yes (JWT) |
| `POST` | `/api/image/analyze` | Standalone image scan without policy deletion | Yes (JWT) |
| `POST` | `/api/text/analyze` | Standalone text toxicity analysis | Yes (JWT) |

### Admin Endpoints
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/logs` | Retrieve all audit & moderation logs | Yes (Admin JWT) |

### ML Microservice Endpoints (`http://127.0.0.1:8000`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/nsfw` | Zero-shot image classification for NSFW/violence labels |
| `POST` | `/deepfake` | Deepfake facial manipulation detection |
| `POST` | `/ai-generated` | AI-generated vs. authentic photograph detection |

---

## ⚙️ Environment Variables

| Variable | Default Value | Description |
| :--- | :--- | :--- |
| `PORT` | `5000` | Port for the Express backend server |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/ai_moderation` | Connection string for MongoDB |
| `JWT_SECRET` | `your_jwt_secret_here` | Secret key used to sign and verify JSON Web Tokens |
| `ML_SERVICE_URL`| `http://127.0.0.1:8000` | URL of the running FastAPI ML microservice |

---

## 🛡️ Moderation Policies & Actions

| Content Category | Detection Trigger | Policy Action |
| :--- | :--- | :--- |
| **NSFW / Adult / Gore** | Confidence $\ge 70\%$ | File deleted from server; action marked as `removed`; user notified |
| **Deepfake Image** | Confidence $\ge 50\%$ | File deleted from server; action marked as `removed`; user notified |
| **AI-Generated Image** | Confidence $\ge 60\%$ | File deleted from server; action marked as `removed`; user notified |
| **Toxic / Swear Words** | Regex pattern match | Words masked with `***`; action marked as `filtered`; user notified |
| **Safe Content** | Normal parameters | Content approved and marked as `allowed` |

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!
1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.