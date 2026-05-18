# Vaizai Marketplace 🚀

A luxury, editorial multi-vendor marketplace built with React, Node.js, and MongoDB. Featuring AI-ready smart pricing metadata and a distinctive minimalist aesthetic.

## ✨ Features

- **Luxury Editorial Design:** High-contrast imagery, glassmorphism, and refined typography.
- **Multi-Vendor Ecosystem:** Separate dashboards for buyers and vendors with streamlined onboarding.
- **Smart Product Filtering:** Advanced faceted search by category, price range, and customer ratings.
- **Effective Price Logic:** Seamlessly handles sale prices and base prices for perfect filtering and sorting.
- **Integrated Payments:** Built-in Stripe Connect support for secure multi-vendor transactions.
- **Robust Security:** Hardened backend with rate limiting, strict CORS, and comprehensive input validation.
- **AI-Ready:** Includes metadata hooks for AI-driven dynamic pricing and confidence scoring.

## 🛠️ Tech Stack

- **Frontend:** React 18, React Router 6 (v7 Ready), Zustand (State Management), Lucide Icons.
- **Backend:** Node.js, Express, MongoDB with Mongoose.
- **Security:** Helmet, Express-Rate-Limit, Express-Validator, JWT Authentication.
- **Styling:** Vanilla CSS with a custom design system and CSS Variables.

## 🚀 Getting Started

### Prerequisites

- Node.js (v16+)
- MongoDB (Running locally or on Atlas)

### Installation

1. **Install All Dependencies:**
   ```bash
   npm run install:all
   ```

2. **Environment Setup:**
   Create a `.env` file in the `server` directory based on `.env.example`.

3. **Seed the Database:**
   Populate the marketplace with premium mock data and high-quality images.
   ```bash
   cd server
   npm run seed
   ```

4. **Run the Application:**
   Start both client and server concurrently from the root directory.
   ```bash
   npm run dev
   ```

## 🔐 Security Measures

The backend is hardened with industry-standard practices:
- **Rate Limiting:** Protects against Brute-Force and DoS attacks.
- **Strict CORS:** Only allows authorized origins to interact with the API.
- **Input Validation:** Every mutating request is validated using `express-validator`.
- **Helmet:** Sets secure HTTP headers to prevent common web vulnerabilities.
- **JWT:** Secure, stateless authentication for all protected resources.

## 📂 Project Structure

- `/client`: React application (port 3000)
- `/server`: Express API (port 5000)
- `/server/models`: Mongoose schemas for Users, Products, Vendors, and Orders.
- `/server/seed.js`: Database seeding script.

## 📝 License

Distributed under the MIT License. See `LICENSE` for more information.
