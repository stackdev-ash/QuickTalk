<h1 align="center">
  QuickTalk
</h1>

<p align="center">
  Real-time conversations, made effortless.
</p>

<p align="center">
  💬 Live Chat • 📎 Media Sharing • 🟢 Online Presence • 📸 Status Updates • 📹 Video Calls
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Node.js-Express-339933?logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/Socket.IO-Real--time-black?logo=socketdotio" />
  <img src="https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white" />
</p>

---

## 🚀 Features

* OTP-based sign-in with email and phone-number flows
* JWT authentication using HTTP-only cookies
* One-to-one conversations with real-time messaging
* Share text, images, and videos
* Message delivery and read indicators
* Emoji reactions and message deletion
* Live typing indicators
* Online/offline presence and last-seen information
* 24-hour status updates with viewer tracking
* WebRTC video-call signalling through Socket.IO
* Profile setup with Cloudinary image uploads
* Responsive interface with light and dark themes

---

## 🛠️ Tech Stack

**Frontend:** React 19, Vite, JavaScript, Tailwind CSS, DaisyUI

**State & Routing:** Zustand, React Router

**Forms & UI:** React Hook Form, Yup, Framer Motion, React Icons, React Toastify

**Backend:** Node.js, Express 5

**Database:** MongoDB, Mongoose

**Real-time Communication:** Socket.IO, WebRTC signalling

**Authentication:** JSON Web Token, HTTP-only cookies, OTP verification

**Media & Email:** Cloudinary, Multer, Nodemailer

---

## 📁 Project Structure

```text
Ouick Talk/
├── backend/
│   ├── config/              # Cloudinary and upload configuration
│   ├── controllers/         # Authentication, chat, and status logic
│   ├── middlewarres/        # Authentication middleware
│   ├── models/              # MongoDB/Mongoose models
│   ├── routes/              # Express API routes
│   ├── services/            # Email, Socket.IO, and call events
│   ├── utils/               # Helper utilities
│   ├── index.js             # Backend entry point
│   └── package.json
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/      # Shared application components
    │   ├── pages/           # Chat, status, settings, login, and calls
    │   ├── services/        # API service layer
    │   ├── store/           # Zustand stores
    │   └── utils/
    └── package.json
```

---

## ⚙️ Getting Started

### Prerequisites

* Node.js and npm
* MongoDB local instance or MongoDB Atlas database
* Cloudinary account for media uploads
* Gmail SMTP credentials / App Password for email OTP

### 1. Clone the repository

```bash
git clone <https://github.com/stackdev-ash/QuickTalk.git>
cd "Ouick Talk"
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` directory:

```env
PORT=8000
MONGO_URL=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
FRONTEND_URL=http://localhost:5173

CLOUDINARY_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

EMAIL_USER=your_email_address
EMAIL_PASS=your_email_app_password
```

Start the backend server:

```bash
npm run dev
```

The backend runs on `http://localhost:8000` by default.

### 3. Set up the frontend

Open a new terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the `frontend` directory:

```env
VITE_API_URL=http://localhost:8000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL printed by Vite, usually:

```text
http://localhost:5173
```

---

## 🔌 API Routes

| Base Route | Purpose |
|---|---|
| `/auth` | OTP authentication, user profile, user list, and logout |
| `/chat` | Conversations, messages, read status, and message deletion |
| `/status` | Create, retrieve, view, and delete status updates |

Most chat, profile, and status endpoints require the `auth_token` authentication cookie.

---

## ⚡ Real-time Communication

QuickTalk uses **Socket.IO** to keep conversations and user activity synchronized.

Real-time functionality includes:

* Message delivery and message status updates
* Typing indicators
* Online/offline presence
* Message reactions
* Status updates and viewer events
* WebRTC call signalling, including offer, answer, and ICE-candidate exchange

WebRTC signalling coordinates the connection between peers. A reliable production calling experience also requires suitable STUN/TURN configuration and deployment over HTTPS.

---

## 📝 Notes

* Email OTP delivery uses Nodemailer and the configured SMTP credentials.
* The current phone OTP flow generates an OTP in the backend response; the Twilio service is present in the project but is not currently wired into that controller flow. Configure a real SMS provider before production use.
* Status updates are designed to expire after 24 hours.
* Configure the frontend origin and cookie settings correctly when deploying the frontend and backend on separate domains.
* Keep all credentials and secrets in environment variables. Never commit `.env` files.

---

## 🔮 Future Improvements

* Production-ready SMS OTP integration
* STUN/TURN configuration and end-to-end video-call testing
* Group conversations and group administration
* Message search and pinned messages
* Push notifications
* Stronger rate limiting and additional security hardening

---

## ⭐ Support

If you find QuickTalk useful, consider starring the repository and sharing feedback.

---

<p align="center">
  Built to make staying connected simple.
</p>
