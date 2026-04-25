# 🎓 MAD-Academy

A modern, full-stack E-Learning platform designed for managing courses, teachers, and student interactions. This project provides a premium user experience and a robust administration system.

---

## 🌟 Features

### 🛍️ User Storefront (Client Side)
- **Course Exploration:** Browsing and searching for various magic and academic courses.
- **Detailed Course Pages:** Each course includes full descriptions, pricing, curriculum details, and teacher information.
- **Interactive Reviews:** Users can leave ratings and reviews for courses and news.
- **User Authentication:** Robust SignUp and SignIn flows.
- **Personalized Experience:** Manage your profile, view purchase history, and handle favorites/cart.
- **Multilingual Support:** Fully translated in **Azerbaijani (AZ), English (EN), and Turkish (TR)** using i18next.
- **Shopping Cart & Checkout:** Seamless shopping experience with **Stripe Payment Gateway** integration for secure transactions.
- **Real-time Stats:** Automatic updates for cart and favorite counts.

### 🛠️ Admin Dashboard
- **Comprehensive Analytics:** Dashboard with key performance indicators (KPIs) like total sales, revenue, and user growth.
- **CRUD Operations:** Full management (Create, Read, Update, Delete) for:
  - Courses
  - Teachers
  - News/Blog posts
  - Users
  - Contact Messages
  - Admin Accounts
- **Review Management:** Admins can moderate user reviews and reply to feedback directly from the dashboard.
- **Responsive Admin UI:** Optimized for desktop, tablet, and mobile browsers.
- **Protected Routes:** Secure access control to ensure only authorized admins can access sensitive data.

---

## 🏗️ Architecture & Tech Stack

### Client / Storefront
- **React.js (Vite):** Core framework for a fast, component-based UI.
- **Vanilla CSS:** Custom-tailored, premium styling with responsive layouts.
- **React Router Dom:** For smooth, single-page navigation.
- **i18next:** Internationalization framework for multi-language support.
- **React Icons:** For a modern, visually appealing interface.

### Admin Panel
- **Dedicated Admin UI:** Seamlessly integrated within the React application but visually distinct.
- **Advanced State Management:** Efficient handling of CRUD states and data fetching.
- **Dynamic Filtering:** Searching and sorting data across all administrative tables.

### Backend / Server
- **Node.js & Express:** Scalable and lightweight backend server.
- **MongoDB & Mongoose:** NoSQL database for flexible data modeling.
- **Stripe API:** Payment intent and session management for secure payments.
- **RESTful API Design:** Standardized endpoints for seamless frontend integration.
- **Environment Management:** Secure configuration via `.env`.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v16+)
- MongoDB (atlas or local)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Mr-Mammadli/MAD-Academy.git
   ```

2. **Setup Server:**
   ```bash
   cd server
   npm install
   # Create a .env file with your DB_URL and STRIPE_SECRET_KEY
   node app.js
   ```

3. **Setup Client:**
   ```bash
   cd ../client
   npm install
   npm run dev
   ```

4. **Access:**
   - Client: `http://localhost:5173`
   - Master Admin: `http://localhost:5173/admin`

---

## 🔮 Roadmap
- [ ] Implement JWT (JSON Web Tokens) for enhanced security.
- [ ] Add Email notifications via Nodemailer.
- [ ] Develop a Student Certificate generation system.
- [ ] Integrate advanced charts for deeper sales analytics.
- [ ] Dark Mode support across the entire platform.

---

## 👤 Author

**Mahammad Mammadli**  
[![GitHub](https://img.shields.io/badge/GitHub-100000?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Mr-Mammadli)

---

> [!NOTE]  
> This project is a demonstration of full-stack engineering capabilities, focusing on premium UX and clean architecture.
