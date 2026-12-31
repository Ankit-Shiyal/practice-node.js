# JobSpace — Advanced Job Portal & Recruitment Management System

Full-stack **MERN** Job Portal matching:
- **Backend**: Exact structure and code of `ankitmor96/Complex_Boom/backend`
- **Frontend**: Styled & structured after `Ankit-Shiyal/React_Revision/Blog_Project`

---

## Backend Structure (`backend/`)
```text
backend/
├── config/
│   ├── cloudinary.js
│   └── db.js
├── controller/
│   ├── adminController.js
│   ├── applicationController.js
│   ├── jobController.js
│   └── userController.js
├── middleware/
│   ├── auth.js
│   ├── checkRole.js
│   ├── httpError.js
│   ├── rateLimiter.js
│   ├── uploads.js
│   └── validate.js
├── model/
│   ├── applicationModel.js
│   ├── jobModel.js
│   └── userModel.js
├── routes/
│   ├── adminRoutes.js
│   ├── applicationRoutes.js
│   ├── jobRoutes.js
│   └── userRoutes.js
├── validation/
│   ├── applicationSchema.js
│   ├── jobSchema.js
│   └── registerSchema.js
├── .env.example
├── package.json
└── server.js
```

---

## Setup & Run

### 1. Backend
```powershell
cd backend
npm install
npm run dev
```
Configure `backend/.env`:
- `MONGO_URI` (local MongoDB or MongoDB Atlas)
- `JWT_SECRET`
- `CLOUD_NAME`, `API_KEY`, `API_SECRET` (Cloudinary credentials for ProfilePic & Resume uploads)
- `ADMIN_SECRET` (secret key required when registering with `role: "admin"`)

### 2. Frontend
```powershell
cd frontend
npm install
npm run dev
```
Verify `frontend/.env`:
```env
VITE_BASE_URL=http://localhost:5000
```

See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for all endpoints.
