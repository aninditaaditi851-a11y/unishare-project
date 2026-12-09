# UniShare 🎓

### A Student Resource Sharing Platform

UniShare is a web-based platform designed to help university students share, borrow, and manage academic resources within their campus community.

## ✨ Features

- **User Authentication:** Student registration and login.
- **Resource Listings:** Add and manage academic resources.
- **Browse & Search:** Explore available resources by category.
- **Borrow Requests:** Send and cancel borrowing requests.
- **Request Management:** Accept or reject incoming requests.
- **Notifications:** Receive updates about request activities.
- **Chat System:** Communicate with other students.
- **Borrowing Fee:** Support for free and paid resource listings.

## 🛠️ Technologies Used

**Frontend**
- React.js
- Vite
- CSS

**Backend**
- Node.js
- Express.js

**Database**
- MySQL

## 📁 Project Structure

```text
UniShare/
├── frontend/
│   └── React + Vite application
└── backend/
    ├── server.js
    ├── db.js
    └── chatRoutes.js
```

## 🚀 Installation & Setup

### Prerequisites
- Node.js and npm
- MySQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/aditi-suchona/unishare-project.git
cd unishare-project
```

### 2. Setup Backend

```bash
cd backend
npm install
node server.js
```

The backend runs on:

`http://localhost:5000`

### 3. Setup Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the localhost URL displayed by Vite in your browser.

### 4. Database Configuration

- Start your MySQL server.
- Create the required database: `unishare_db`.
- Configure the database connection in `backend/db.js`.
- Make sure all required tables are created before using the application.

## 🎯 Project Goal

UniShare aims to build a collaborative university community where students can easily access, share, and reuse academic resources.

## 👩‍💻 Developer

Developed as a university academic project.

---

**UniShare — Share Resources, Support Students.**

