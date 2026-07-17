# House Rent Management System (MERN Stack)

A full-stack web application for browsing, listing, and booking rental properties, with role-based authentication (user/admin), search & filtering, and admin moderation of listings.

**Stack:** MongoDB, Express.js, React.js, Node.js (MERN)

---

## 1. Project Structure

```
house-rent-management/
├── backend/
│   ├── config/db.js               MongoDB connection
│   ├── models/                    User, Property, Booking schemas
│   ├── middleware/auth.js         JWT verification + role-based access
│   ├── controllers/               Business logic for auth, properties, bookings
│   ├── routes/                    Express route definitions
│   ├── server.js                  App entry point
│   ├── .env.example               Copy to .env and fill in values
│   └── package.json
└── frontend/
    ├── public/index.html
    ├── src/
    │   ├── api/axios.js           Axios instance w/ JWT auto-attach
    │   ├── context/AuthContext.js Global auth state (login/register/logout)
    │   ├── components/            Navbar, route guards
    │   ├── pages/                 Home, Login, Register, PropertyDetail,
    │   │                          PropertyForm, Dashboard, AdminDashboard
    │   └── App.js                 Routes
    ├── .env.example                Copy to .env and fill in values
    └── package.json
```

## 2. Prerequisites

- Node.js v16+ and npm v8+ → https://nodejs.org/
- MongoDB (local install or Atlas cloud) → https://www.mongodb.com/try/download/community
- Git

## 3. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`:
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/houseRentDB
JWT_SECRET=some_long_random_string
JWT_EXPIRES_IN=7d
```

If MongoDB is running locally, just start it (`mongod`) before running the server.
If using Atlas, paste your Atlas connection string into `MONGO_URI`.

Start the backend:
```bash
npm run dev      # with nodemon (auto-restart)
# or
npm start
```

The API will run at `http://localhost:5000/api`. Check it's alive:
```
GET http://localhost:5000/api/health
```

## 4. Frontend Setup

Open a **second terminal**:

```bash
cd frontend
npm install
cp .env.example .env
npm start
```

This opens `http://localhost:3000` in your browser.

## 5. Creating an Admin User

By default, everyone who registers gets the `user` role. To create an admin:

1. Register a normal account through the UI.
2. Open MongoDB (via `mongosh` or MongoDB Compass) and manually update that user's role:
   ```js
   use houseRentDB
   db.users.updateOne({ email: "youremail@example.com" }, { $set: { role: "admin" } })
   ```
3. Log out and log back in — you'll now see the **Admin** link in the navbar.

## 6. Core Features Implemented

| Module | Details |
|---|---|
| **Auth** | Register/Login with bcrypt password hashing + JWT tokens, role field (`user`/`admin`) |
| **Property Listings** | Full CRUD, owner-only edit/delete, admin approval workflow (`pending → approved/rejected`) |
| **Search & Filter** | Keyword (text index), city, property type, price range, min bedrooms |
| **Bookings** | Tenants request bookings; owners confirm/decline; confirmed bookings mark property unavailable |
| **Role-Based Security** | `protect` middleware (JWT check) + `authorize("admin")` middleware on sensitive routes |
| **Dashboard** | Users see their listings, bookings they made, and bookings they've received |
| **Admin Dashboard** | Approve/reject any listing, filter by status |

## 7. API Endpoints Reference

**Auth**
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me` (protected)

**Properties**
- `GET /api/properties` — public, supports `?keyword=&city=&type=&minPrice=&maxPrice=&bedrooms=`
- `GET /api/properties/:id` — public
- `POST /api/properties` — protected
- `PUT /api/properties/:id` — protected, owner/admin only
- `DELETE /api/properties/:id` — protected, owner/admin only
- `GET /api/properties/mine/list` — protected, current user's listings
- `GET /api/properties/admin/all` — admin only
- `PUT /api/properties/:id/status` — admin only, body `{ status: "approved" | "rejected" | "pending" }`

**Bookings**
- `POST /api/bookings` — protected, body `{ propertyId, moveInDate, message }`
- `GET /api/bookings/mine` — protected
- `GET /api/bookings/received` — protected (bookings on properties you own)
- `PUT /api/bookings/:id/status` — protected, owner/admin only, body `{ status }`

## 8. Testing with Postman

1. Register a user via `POST /api/auth/register` → copy the returned `token`.
2. For any protected route, add header: `Authorization: Bearer <token>`.
3. Create a property with `POST /api/properties`, then approve it as admin before it shows up on the public listing page.

## 9. Suggested Extension Ideas (for going further)

- Image upload via Multer/Cloudinary instead of raw URLs
- Pagination on the property list
- Email notifications on booking status changes
- Reviews/ratings for properties
- Map view using Leaflet or Google Maps API

---

Built following a standard MERN architecture: MongoDB for storage, Express + Node for the REST API, React for the SPA frontend, JWT for stateless auth, and Bootstrap for responsive styling.
