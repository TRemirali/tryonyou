# 🇹🇷 TryOnYou - Sanal Kıyafet Deneme Platformu

Yapay zeka destekli sanal kıyafet deneme platformu. Fotoğrafınızı yükleyin, istediğiniz kıyafeti seçin, AI ile saniyeler içinde üzerinizde görün!

## 🚀 Hızlı Başlangıç

### Frontend (Next.js)

```bash
cd frontend
npm install
npm run dev
# → http://localhost:3000
```

### Backend (FastAPI)

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Linux/Mac
pip install -r requirements.txt
uvicorn app.main:app --reload
# → http://localhost:8000
# → http://localhost:8000/docs (API Dokümantasyonu)
```

## 🏗️ Proje Yapısı

```
tryonyou/
├── frontend/          # Next.js 15 + TypeScript + Tailwind
│   └── src/app/
│       ├── page.tsx          # Landing page
│       ├── login/            # Giriş sayfası
│       ├── register/         # Kayıt sayfası
│       └── try-on/           # Sanal deneme sayfası
│
├── backend/           # FastAPI + Python
│   └── app/
│       ├── api/              # REST API endpoints
│       ├── core/             # Config, DB, Security
│       ├── models/           # SQLAlchemy modelleri
│       ├── schemas/          # Pydantic şemaları
│       └── ml/               # CatVTON entegrasyonu
│
└── ml-research/       # ML deneyleri
```

## 🛠️ Teknolojiler

- **Frontend:** Next.js 15, TypeScript, Tailwind CSS
- **Backend:** FastAPI, SQLAlchemy, JWT Auth
- **AI/ML:** CatVTON (HuggingFace ZeroGPU)
- **DB:** SQLite (dev) → PostgreSQL (prod)

## 📝 Lisans

MIT
