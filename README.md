# AI-Powered RFP Management System
### Take-Home Assignment – Aerchain

This project implements a complete end-to-end **single-user RFP management workflow** powered by Generative AI.  
It allows a procurement manager to:

✔ Create RFPs using natural language  
✔ Convert unstructured text → structured RFP JSON using AI  
✔ Manage vendors  
✔ Send RFPs via real email (Gmail SMTP)  
✔ Receive vendor replies via Gmail IMAP  
✔ Use AI to parse messy vendor responses  
✔ Compare proposals and get AI-assisted recommendations  

This implementation focuses on clarity, correctness, and realistic procurement flows.

---

# 🚀 Tech Stack

## Backend
- Python 3.10  
- Flask  
- SQLAlchemy (SQLite for demo)  
- Flask-CORS  
- Google Gemini 2.5 Flash (AI processing)  
- Gmail SMTP (sending emails)  
- Gmail IMAP (receiving proposals)

## Frontend
- React + Vite  
- Axios  

---

# 📂 Project Structure
```
backend/
  app.py
  ai_utils.py
  db.py
  email_utils.py
  models.py
  requirements.txt
  seeds.py
  .env.example
  routes/
    rfp_routes.py
    vendor_routes.py
    email_routes.py
    proposal_routes.py
  instance/

frontend/
  index.html
  package.json
  vite.config.js
  src/
    main.jsx
    App.jsx
    App.css
    api.js
    pages/
      CreateRFP.jsx
      RFPList.jsx
      RFPDetails.jsx
      Vendors.jsx
```

---

# ⚙️ Setup Instructions

## 1. Clone Repo
```
git clone <repo-url>
cd "AI-Powered RFP Management System"
```

---

# 2. Backend Setup
```
cd backend

python -m venv .venv

.venv\Scripts\activate   # Windows

source .venv/bin/activate #Mac or Linux 

pip install -r requirements.txt
```

---

# 📄 .env.example 

The repo includes a `.env.example` file listing all environment variables **with no secrets**.

```
# Flask / DB
FLASK_ENV=development
DATABASE_URL=sqlite:///dev.db

GEMINI_API_KEY=

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=
SMTP_PASSWORD=

IMAP_HOST=imap.gmail.com
IMAP_USER=
IMAP_PASSWORD=


```

Create your actual `.env` by copying:

```
cp .env.example .env # Mac or Linux 
 
         or

copy .env.example .env # Windows 

```

And filling your values.

---

### Seed vendors 
```
python seeds.py
```

### Run backend
```
python app.py
```

Backend → http://localhost:5000

---

# 3. Frontend Setup
```
cd frontend
npm install
npm run dev
```

Frontend → http://localhost:5173  

---

# 4. Email Sending / Receiving

## Outbound Email (SMTP)
Subject format used:
```
[RFP-<id>] <title>
```

## Inbound Email (IMAP)
- Polls Gmail inbox for unseen vendor replies  
- Matches them to RFP by subject tag  
- AI transforms free text → structured proposal JSON  

---

# 5. API Documentation

## 5.1 RFP APIs

### POST /api/rfps/
Create structured RFP from natural text.

**Request**
```json
{ "text": "Need 20 laptops with 16GB RAM..." }
```

**Response**
```json
{
  "id": 3,
  "structured": { ... }
}
```

---

### GET /api/rfps/
List all RFPs.

### GET /api/rfps/<id>
Get one RFP.

---

## 5.2 Vendor APIs

### POST /api/vendors/
```json
{ "name": "Vendor A", "email": "vendor@gmail.com" }
```

### GET /api/vendors/
Returns list of vendors.

---

## 5.3 Email APIs

### POST /api/email/send_rfp
```json
{
  "rfp_id": 3,
  "vendor_ids": [1, 2]
}
```

### POST /api/email/poll_inbox
Parses vendor replies.

Response:
```json
{
  "created": [
    { "rfp_id": 3, "vendor_id": 1, "proposal_id": 7 }
  ]
}
```

---

## 5.4 Proposal APIs

### GET /api/proposals/by_rfp/<rfp_id>
List proposals.

### POST /api/proposals/compare/<rfp_id>
AI scoring + recommendation.

```json
{
  "comparison": [
    {
      "vendor_name": "Alpha Tech",
      "score": 90,
      "recommended": true
    }
  ]
}
```

---

# 6. Decisions & Assumptions

## ⭐ Why Python Instead of Node.js?

### 1. Better AI ecosystem  
Python has stronger AI/NLP tooling, making structured extraction + LLM integration easier.

### 2. More reliable email handling  
Python's `imapclient`, `email` module, and `smtplib` provide a robust email workflow.

### 3. Faster development  
Python enables faster iteration for a 5‑day assignment window.

---

## Other Design Decisions
- AI-first pipeline for parsing and scoring  
- SQLite chosen for simplicity  
- Strict subject tagging for inbox message matching  
- JSON normalization from AI responses  

---

## Assumptions
- Vendors reply in plain text  
- `[RFP-id]` remains in subject line  
- Single-user system acceptable  
- Attachments not required  

---

# 7. AI Tools Usage

## Tools Used
- Google Gemini 2.5 Flash  
- ChatGPT (during development)

## AI Helped With
- Prompt design  
- Vendor proposal parsing  
- RFP structuring  
- Proposal scoring logic  
- Debugging  

---


