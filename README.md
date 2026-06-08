# SARAVANAVEL CRACKERS - Premium Fireworks & Crackers E-Commerce Platform

SARAVANAVEL CRACKERS is a premium, festive, high-conversion e-commerce platform designed for selling crackers and fireworks online. Built with modern web technologies, it features an immersive dark theme with glowing firework particle effects, elegant neon colors, gold accents, and a highly responsive layout.

## 🚀 Key Features

### User Experience & UI
- **Festive Premium UI:** Immersive dark theme, glowing firework particle effects, elegant neon colors, gold accents, and a responsive layout.
- **Advanced Animations:** Smooth transitions with Framer Motion and custom canvas-based firework animations (`FireworksCanvas.tsx`).
- **Safety First:** Built-in `AgeGateModal` to ensure compliance with legal age requirements for viewing and purchasing fireworks.

### Complete E-Commerce Lifecycle
- **Product Catalog:** Advanced filtering, search functionality, and detailed product views.
- **Interactive Side Cart & Wishlist:** Quick access to selected items (`CartDrawer.tsx`) and saved products (`wishlist/page.tsx`).
- **Product Comparison:** Dedicated feature to compare specifications and features of multiple products side-by-side (`compare/page.tsx`).
- **One-page Checkout:** Streamlined checkout process with automated GST calculation and coupon code support.
- **Order Management:** Customers can track past orders and view their history (`orders/page.tsx`).

### Advanced Core Features
- **Review & Rating System:** Users can submit reviews and rate products (`RatingModal.tsx`).
- **Interactive Previews:** Support for interactive visual and sound previews for crackers (`QuickViewModal.tsx`).
- **Admin Dashboard:** Comprehensive dashboard for inventory management (CRUD), order status tracking, analytics, and sales visualization.

## 🛠 Tech Stack

### Frontend
- **Framework:** Next.js 15+ (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS, PostCSS
- **State Management:** Zustand (`authStore.ts`, `cartStore.ts`, `uiStore.ts`)
- **API Communication:** Axios / Fetch API wrappers

### Backend
- **Framework:** Node.js with Express
- **Database:** MongoDB / Mongoose ODM
- **Authentication:** JWT (JSON Web Tokens) and bcrypt for password hashing
- **Mock Mode:** Built-in Mock DB utilities for testing without a live database (`mockDb.js`)

## 📂 Project Structure

```text
├── backend
│   ├── config/          # Database connection settings (db.js)
│   ├── controllers/     # Business logic (auth, product, order, coupon, analytics)
│   ├── middleware/      # Express middlewares (auth.js)
│   ├── models/          # Mongoose schema definitions (User, Product, Order, Coupon)
│   ├── routes/          # Express route definitions
│   ├── utils/           # Helpers (generateToken.js, mockDb.js)
│   ├── seedProducts.js  # Database seeding script
│   └── server.js        # Backend entry point
│
└── frontend
    ├── app/             # Next.js App Router pages (login, checkout, admin, etc.)
    ├── components/      # Reusable React components (Navbar, ProductCard, Modals)
    ├── services/        # API configurations and Firebase setup
    ├── store/           # Zustand global state stores
    ├── tailwind.config.js # Tailwind CSS configuration
    └── next.config.mjs  # Next.js configuration
```

## ⚙️ Setup and Installation

### Prerequisites
- Node.js (v18 or higher recommended)
- MongoDB instance (local or Atlas)

### 1. Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `backend` directory and add the following variables:
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret_key
   ```
4. (Optional) Seed the database with sample products:
   ```bash
   node seedProducts.js
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```
   *The backend will run on `http://localhost:5000`*

### 2. Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env.local` file in the `frontend` directory and configure any necessary variables (e.g., API URLs, Firebase config).
4. Start the frontend development server:
   ```bash
   npm run dev
   ```
   *The frontend will run on `http://localhost:3000`*

## 📜 Legal & Policies
This project includes standard boilerplate pages for:
- Privacy Policy
- Refund Policy
- Shipping Policy
- Terms and Conditions
- Safety Guidelines

---
*Built with ❤️ for a dazzling festive experience.*
