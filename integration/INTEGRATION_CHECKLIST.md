# PATHABLE Integration Checklist

**Maintained by:** Integration Lead

---

## 1. Team Handover Status

- [ ] Pedestrian Frontend – Shilpa (Pending)
- [ ] Official Dashboard – Vibha (Pending)
- [ ] Database and Routing Backend – Srushti (Pending)
- [x] AI Classification – Completed (`backend/app/services/ai_classifier.py`)
- [x] Duplicate Detection – Completed (`backend/app/services/duplicate_detector.py`)
- [x] Priority Calculation – Completed (`backend/app/services/priority_calculator.py`)

---

## 2. Files and Components to Collect

- [ ] Frontend components and assets (Pedestrian UI & Official Dashboard)
- [ ] Backend routers and services (complete router implementations & service wiring)
- [ ] Database models and schemas (SQLite/SQLAlchemy models & Pydantic schemas)
- [ ] Routing graph and algorithms (pedestrian accessibility routing module)
- [ ] Dependencies and configuration files (merged `requirements.txt`, frontend dependencies, and `.env` setup)

---

## 3. API Integration

- [ ] Authentication
- [ ] Complaint submission
- [ ] Complaint tracking
- [ ] Official dashboard
- [ ] Route accessibility and alternatives
- [ ] Complaint status updates

---

## 4. Integration Testing

- [ ] Pedestrian login
- [ ] Official login
- [ ] Complaint submission
- [ ] AI classification
- [ ] Duplicate detection
- [ ] Priority calculation
- [ ] Complaint tracking
- [ ] Official status updates
- [ ] Route accessibility updates

---

## 5. Pending Issues and Dependencies

- [ ] Awaiting Pedestrian Frontend handover from Shilpa
- [ ] Awaiting Official Dashboard handover from Vibha
- [ ] Awaiting Database models, database operations, and pedestrian routing modules from Srushti
- [ ] Finalize API request/response contracts between frontend and backend after teammate handovers
- [ ] Configure `GEMINI_API_KEY` in local/deployment `.env` for live Gemini classification (fallback active otherwise)
- [ ] Verify CORS and environment configuration once frontend and backend are connected
