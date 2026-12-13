# GroceryGo

An online grocery store built with React, Express and MongoDB. Customers browse products, fill a cart and place cash-on-delivery orders. Admins manage products, orders, city warehouses and sales figures.

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [Scripts](#scripts)
- [How it works](#how-it-works)
- [API reference](#api-reference)
- [Project structure](#project-structure)
- [Deployment](#deployment)
- [Customization](#customization)
- [Limitations](#limitations)

## Features

### Customers

- **Accounts** - sign up, log in, change password, edit name, email and phone, add a profile photo
- **Catalogue** - seven categories, search by name or description, sort by name, price or category
- **Product pages** - up to 3 photos, pack sizes with their own price and stock, low-stock warnings, average rating, related products
- **Cart** - each pack size is its own line, with quantity controls
- **Checkout** - cash on delivery to a saved address, free shipping
- **Orders** - order history, and cancellation of orders that are not yet delivered
- **Ratings** - 1 to 5 stars for products you have ordered
- **Address book** - up to 10 Indian addresses
- **City stock** - choose a city, pick a saved address or share your location to see what that city sells
- **Sharing** - send a link to your cart or an address; it works for 7 days, for signed-in customers
- **Responsive layout** - desktop, tablet and mobile

### Admins

- **Dashboard** - revenue, order, user and product totals, recent orders and low stock
- **Sales** - figures by period, order status, city, category and product, with charts, top products, top customers and every sale line
- **Products** - add, edit and delete, with photo upload and up to 6 pack sizes
- **Orders** - search and filter all orders, set them to Placed or Delivered
- **Users** - list of accounts and their roles
- **Warehouses** - one per city, each with its own stock

## Tech stack

| Part | Technology |
| --- | --- |
| Frontend | React 19, React Router 7, Vite 8, plain CSS |
| Backend | Node.js, Express 5 |
| Database | MongoDB with Mongoose 9 |
| Authentication | Server sessions (`express-session`, stored in MongoDB), `bcrypt` |
| Security | CORS limited to one origin, `express-rate-limit` |

## Getting started

### Prerequisites

- Node.js 20.19+ or 22.12+
- MongoDB 5 or higher, running
- npm

### 1. Clone

```bash
git clone https://github.com/PranavThaker/GroceryGo.git
cd GroceryGo
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and set `SESSION_SECRET` to a long random string. This command prints one:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Add the sample products

```bash
npm run seed
```

This adds 35 products. It does not create any users.

> Running it again resets the description, photo, category, price and stock of the sample products.

### 4. Start the backend

```bash
npm run dev
```

The API runs at `http://localhost:5000`.

### 5. Start the frontend

In a second terminal:

```bash
cd frontend
npm install
npm start
```

Open `http://localhost:3000`.

### 6. Make an admin

Sign up in the app, then run this in `backend/`:

```bash
npm run create-admin -- you@example.com
```

Reload the page to see the admin menu.

## Configuration

### Backend (`backend/.env`)

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `MONGO_URI` | Yes | - | MongoDB connection string |
| `SESSION_SECRET` | Yes | - | Signs the session cookie |
| `CLIENT_ORIGIN` | Only if the frontend is hosted separately | `http://localhost:3000` | The only origin allowed to call the API |
| `PORT` | No | `5000` | API port |
| `NODE_ENV` | No | - | `production` sends the cookie over HTTPS only and trusts one proxy |

### Frontend (`frontend/.env`, optional)

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:5000` in development, the site itself in a build | API address; rebuild after changing it |

## Scripts

### Backend

| Command | What it does |
| --- | --- |
| `npm start` | Start the server |
| `npm run dev` | Start with restart on file changes |
| `npm run seed` | Add or update the sample products |
| `npm run create-admin -- <email>` | Give an existing account admin rights |
| `npm run fix-carts` | Report duplicate carts and invalid items |
| `npm run fix-data` | Report emails and categories in an old format |

### Frontend

| Command | What it does |
| --- | --- |
| `npm start` | Development server on port 3000 |
| `npm run build` | Production build in `frontend/build/` |
| `npm run preview` | Serve the production build on port 3000 |

### Upgrading an older database

Back up the database first. `fix-carts` and `fix-data` only report until you add `-- --apply`:

```bash
npm run fix-carts -- --apply
npm run fix-data -- --apply
```

Pack sizes, orders and ratings need no migration. A product without pack sizes is shown as one pack, using the size in its name.

## How it works

### Sessions and passwords

- Logging in creates a session that lasts 24 hours.
- Passwords need at least 8 characters with a letter and a number, and are stored as bcrypt hashes.
- Changing the password logs out every other session.
- Signup, login and password change allow 10 failed attempts per IP address in 15 minutes.

### Orders

An order starts as **Placed**. An admin can mark it **Delivered**. The customer can cancel it while it is Placed, which returns the items to stock. Each order keeps its own copy of names, photos and prices, so later product edits do not change it.

### City warehouses

Until a warehouse exists, every visitor sees the stock saved on each product. To sell by city, open **Admin → Warehouses**:

1. Open the first warehouse with "Start with a copy of the current stock" ticked.
2. Open other cities without it, then enter their stock in the product editor. A blank box means that city does not sell the pack.

Then:

- Prices are the same in every city.
- An order takes stock from the warehouse in the delivery address's city, and is refused if there is none.
- Location detection picks the nearest warehouse within 60 km. The position is compared in the browser and is not sent to the server.
- Browsers share a location only on `localhost` or over HTTPS.

The cities a warehouse can be opened in are listed in `backend/constants/cities.js`.

### Uploaded photos

Product and profile photos (PNG, JPG or WebP, 2 MB at most) are saved in `backend/uploads/`. That folder is not in git.

## API reference

All routes start with `/api`. Errors are returned as `{ "message": "..." }`.

Access: **Public** needs no login, **User** needs a session, **Admin** needs an admin account.

### Authentication

| Method and path | Access | Purpose |
| --- | --- | --- |
| `POST /auth/signup` | Public | Create an account (`name`, `email`, `password`) |
| `POST /auth/login` | Public | Log in (`email`, `password`) |
| `POST /auth/logout` | Public | Log out |
| `GET /auth/session` | User | The signed-in user, including saved addresses |
| `PUT /auth/profile` | User | Change `name`, `email` or `phone` |
| `PUT /auth/password` | User | Change password (`currentPassword`, `newPassword`) |
| `PUT /auth/photo` | User | Upload a profile photo (raw image body) |
| `DELETE /auth/photo` | User | Remove the profile photo |

### Products and ratings

| Method and path | Access | Purpose |
| --- | --- | --- |
| `GET /products` | Public | List products |
| `GET /products/:id` | Public | One product |
| `POST /products` | Admin | Create a product |
| `PUT /products/:id` | Admin | Update a product |
| `DELETE /products/:id` | Admin | Delete a product |
| `POST /products/images` | Admin | Upload a photo (raw image body) |
| `GET /products/:id/stock` | Admin | Stock in each warehouse |
| `PUT /products/:id/stock` | Admin | Replace the stock in all warehouses |
| `GET /products/:id/review` | Public | Whether you can rate, and your rating |
| `PUT /products/:id/review` | User | Rate a product you have ordered (`rating`) |

Add `?warehouse=<id>` to the product list and detail requests to see one city's stock.

### Cart

| Method and path | Access | Purpose |
| --- | --- | --- |
| `GET /cart` | User | Cart lines (accepts `?warehouse=<id>`) |
| `POST /cart` | User | Add an item (`productId`, `quantity`, `pack`, `warehouse`) |
| `PUT /cart/:productId` | User | Set a quantity (`quantity`, `pack`); 0 removes the line |
| `DELETE /cart/:productId` | User | Remove a line (`?pack=`) |

### Orders

| Method and path | Access | Purpose |
| --- | --- | --- |
| `GET /orders` | User | Your orders |
| `POST /orders` | User | Order the whole cart (`addressId`) |
| `POST /orders/:id/cancel` | User | Cancel a Placed order |

### Addresses and sharing

| Method and path | Access | Purpose |
| --- | --- | --- |
| `POST /addresses` | User | Save an address |
| `PUT /addresses/:id` | User | Change an address |
| `DELETE /addresses/:id` | User | Delete an address and its share links |
| `POST /shares` | User | Create a link (`type`: `cart` or `address`, plus `addressId`) |
| `GET /shares/:token` | User | What a link contains |
| `POST /shares/:token/accept` | User | Copy it into your cart or address book |

### Warehouses

| Method and path | Access | Purpose |
| --- | --- | --- |
| `GET /warehouses` | Public | Cities with a warehouse |
| `GET /warehouses/summary` | Admin | Stock figures and cities without a warehouse |
| `POST /warehouses` | Admin | Open a warehouse (`city`, `copyStock`) |
| `DELETE /warehouses/:id` | Admin | Remove a warehouse and its stock |

### Admin and other

| Method and path | Access | Purpose |
| --- | --- | --- |
| `GET /admin/users` | Admin | All users |
| `GET /admin/stats` | Admin | Totals for the dashboard |
| `GET /admin/orders` | Admin | Newest orders, filtered: `search`, `status`, `city`, `from`, `limit` |
| `GET /admin/sales` | Admin | Sales figures, filtered: `from`, `to`, `status`, `city`, `category`, `search`, `compare`, `lines`, `timezone` |
| `PATCH /admin/orders/:id` | Admin | Set `status` to Placed or Delivered |
| `GET /admin/products` | Admin | All products |
| `GET /misc/home`, `GET /misc/about` | Public | Short text responses |

## Project structure

```
GroceryGo/
├── backend/
│   ├── config/         # settings and database connection
│   ├── constants/      # categories, cities, states
│   ├── controllers/    # request handlers
│   ├── middleware/     # login checks, error responses
│   ├── models/         # Mongoose schemas
│   ├── routes/
│   ├── scripts/        # admin creation and data fixes
│   ├── utils/          # addresses, pack sizes, stock, passwords
│   ├── app.js          # Express app
│   ├── server.js       # entry point
│   └── seed.js         # sample products
└── frontend/
    ├── public/         # sample product photos and icons
    ├── src/
    │   ├── api/        # the only code that calls the backend
    │   ├── assets/     # home page pictures
    │   ├── components/
    │   ├── constants/
    │   ├── context/    # login, cart, city, messages
    │   ├── hooks/
    │   ├── pages/
    │   ├── utils/
    │   ├── App.jsx     # routes
    │   ├── index.jsx   # entry point
    │   ├── theme.css   # colours, fonts and layout
    │   └── motion.css  # animation
    ├── index.html
    └── vite.config.mjs
```

### Data models

| Model | Holds |
| --- | --- |
| `User` | Account, password hash, photo, saved addresses |
| `Product` | Details, photos, pack sizes, rating summary |
| `Cart` | One per user |
| `Order` | Items, total, delivery address, status |
| `Review` | One rating per user per product |
| `Share` | A copy of a cart or address, deleted after it expires |
| `Warehouse` | One per city |
| `Stock` | Quantity of one pack in one warehouse |

## Deployment

One service runs everything: the backend serves the built frontend, so there is one address and one deploy. On [Render](https://render.com), create a **Web Service** from the repository:

| Setting | Value |
| --- | --- |
| Root directory | leave empty |
| Build command | `npm run build` |
| Start command | `npm start` |
| Health check path | `/api/misc/home` |

Environment variables:

| Variable | Value |
| --- | --- |
| `MONGO_URI` | Your MongoDB Atlas connection string, with the database name |
| `SESSION_SECRET` | A long random value |
| `NODE_ENV` | `production` |

- In Atlas, under **Network Access**, allow the addresses your service connects from.
- Uploaded photos are saved in `backend/uploads/`. Without a persistent disk they are lost on every restart or deploy. With one, mount it at `/opt/render/project/src/backend/uploads`.
- Login needs HTTPS in production, which Render provides.
- To host the frontend separately instead, set `VITE_API_URL` when building it and `CLIENT_ORIGIN` on the backend, and keep both on the same site (for example `shop.example.com` and `api.example.com`), or the session cookie is not sent.

## Customization

**Add a category**

1. Add it to `backend/constants/categories.js`.
2. Add it to `frontend/src/constants/categories.js`, with a background tint and an icon.
3. Add a tile in `frontend/src/pages/Home.jsx` if it should appear on the home page.

**Add a warehouse city** - add it to `backend/constants/cities.js`.

**Change the look** - colours and fonts are CSS variables in `:root` in `frontend/src/theme.css`.

## Limitations

- Payment is cash on delivery only.
- Addresses are Indian addresses only.
- There is no email verification or forgotten-password reset.
- There are no automated tests.
