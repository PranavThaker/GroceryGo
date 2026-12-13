# GroceryGo - Online Grocery Store

A modern, responsive online grocery store built with React.js, Node.js, Express, and MongoDB. Features include user authentication, product management, shopping cart, cash-on-delivery orders, product reviews, and an admin dashboard.

## Features

### 🛒 Customer Features

- **User Authentication**: Secure login/signup system
- **Product Browsing**: Browse products by category with search and filter
- **Shopping Cart**: Choose a pack size, add/remove items, update quantities
- **Orders**: Place a cash-on-delivery order (there is no online payment)
- **Address Book**: Save up to 10 Indian addresses (name, mobile number, house, street, landmark, city, state, PIN code)
- **City Stock**: The visitor picks a saved address, shares their location or chooses a city, and sees that city's products and stock
- **Profile**: Change your username and profile photo
- **Sharing**: Send a link to your cart or to a saved address. It works for 7 days, for signed-in customers
- **Ratings**: After ordering a product, tap a star to rate it. The store shows only the average, in stars
- **Product Pages**: Up to 3 photos, pack sizes, stock warnings and the average rating
- **Quick Picks**: Four daily favourites on the home page
- **User Profile**: Manage personal information and view order history
- **Responsive Design**: Works on desktop, tablet, and mobile

### 👨‍💼 Admin Features

- **Dashboard**: Overview of sales, users, and products
- **Product Management**: Add, edit and delete products, upload photos, set price and stock for each pack size
- **User Management**: View and manage user accounts
- **Order Management**: View orders and mark them delivered
- **Warehouses**: One per city, each with its own stock for every pack size
- **Real-time Statistics**: Sales and inventory analytics

## Tech Stack

### Frontend

- **React.js 19** - UI framework
- **Vite** - Build tool and dev server
- **Plain CSS** - One stylesheet, `frontend/src/theme.css`
- **React Router** - Navigation

### Backend

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **Express Session** - Session management
- **CORS** - Cross-origin resource sharing

## Installation & Setup

### Prerequisites

- Node.js (v20.19+ or v22.12+)
- MongoDB (v5 or higher)
- npm or yarn

### 1. Clone the Repository

```bash
git clone <repository-url>
cd grocerygo
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and set `SESSION_SECRET` to a long random string. The server does not start without `SESSION_SECRET` and `MONGO_URI`.

### 3. Database Setup

Make sure MongoDB is running on your system. The application will connect to `mongodb://localhost:27017/grocerygo`

### 4. Seed the Database

```bash
npm run seed
```

This adds or updates the sample products. It does not create users. To make an account an admin, sign up in the app and then run:

```bash
npm run create-admin -- you@example.com
```

#### Upgrading an existing database

Back up the database first. Each command only reports what it would change until you add `-- --apply`.

```bash
npm run fix-carts   # merges duplicate carts, removes invalid items
npm run fix-data    # lowercases emails, renames old categories
```

Pack sizes, orders and reviews need no migration. A product without pack sizes is shown as one pack, using the size in its name.

#### City warehouses

Until a warehouse exists, every visitor sees the stock saved on each product. To sell by city, open **Admin → Warehouses**:

1. Open your first warehouse with "Start with a copy of the current stock" ticked.
2. Open the other cities without it, then enter their stock in the product editor. A blank box means that city does not sell the pack.

Prices are the same in every city. An order takes stock from the warehouse of the delivery address's city. The visitor's location is compared with the warehouse cities inside the browser (60 km limit) and is not sent anywhere. Browsers only share a location on `localhost` or over HTTPS. Cities are listed in `backend/constants/cities.js`.

#### Uploaded photos

Photos added by an admin are stored in `backend/uploads/`. That folder is not in git, so back it up, and use a persistent disk when hosting.

### 5. Start Backend Server

```bash
npm start
# or for development with auto-restart
npm run dev
```

Backend will run on `http://localhost:5000`

### 6. Frontend Setup

```bash
cd ../frontend
npm install
```

The app calls `http://localhost:5000`. To use another address, copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL`.

### 7. Start Frontend Development Server

```bash
npm start
```

Frontend will run on `http://localhost:3000`

## Project Structure

```
grocerygo/
├── backend/
│   ├── config/        # environment and database
│   ├── constants/     # product categories
│   ├── controllers/
│   ├── middleware/    # login checks, error responses
│   ├── models/        # user, product, cart, order, review
│   ├── routes/
│   ├── scripts/       # admin creation and data fixes
│   ├── utils/
│   ├── app.js
│   ├── server.js
│   └── seed.js
├── frontend/
│   ├── public/        # product photos used by the sample data
│   ├── src/
│   │   ├── api/
│   │   ├── assets/    # home page pictures
│   │   ├── components/
│   │   ├── constants/
│   │   ├── context/   # login, cart, messages
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── index.jsx
│   │   └── theme.css
│   ├── index.html
│   └── vite.config.mjs
└── README.md
```

## API Endpoints

### Authentication

- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/session` - Check session
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/photo`, `DELETE /api/auth/photo` - Change or remove the profile photo

### Products

- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (admin)
- `PUT /api/products/:id` - Update product (admin)
- `DELETE /api/products/:id` - Delete product (admin)
- `POST /api/products/images` - Upload a PNG, JPG or WebP photo, 2 MB at most (admin)

### Ratings

- `GET /api/products/:id/review` - Whether you can rate this product, and your rating
- `PUT /api/products/:id/review` - Add or change your rating (only for products you have ordered)

### Addresses

- `POST /api/addresses` - Save an address
- `PUT /api/addresses/:id` - Change an address
- `DELETE /api/addresses/:id` - Delete an address and stop its share links

### Warehouses

- `GET /api/warehouses` - Cities with a warehouse
- `GET /api/warehouses/summary` - Stock figures per warehouse (admin)
- `POST /api/warehouses` - Open a warehouse (admin)
- `DELETE /api/warehouses/:id` - Remove a warehouse and its stock (admin)
- `GET /api/products/:id/stock`, `PUT /api/products/:id/stock` - Stock of a product in each city (admin)

Add `?warehouse=<id>` to the product and cart requests to see one city's stock.

### Sharing

- `POST /api/shares` - Make a link to your cart or one of your addresses
- `GET /api/shares/:token` - What a link contains
- `POST /api/shares/:token/accept` - Copy it into your own cart or address book

### Orders

- `GET /api/orders` - Your orders
- `POST /api/orders` - Order everything in the cart to a saved address (`addressId`), cash on delivery

### Cart

- `GET /api/cart` - Get user cart
- `POST /api/cart` - Add item to cart
- `PUT /api/cart/:productId` - Update cart item quantity
- `DELETE /api/cart/:productId` - Remove item from cart

### Admin

- `GET /api/admin/users` - Get all users
- `GET /api/admin/orders` - Get all orders
- `PATCH /api/admin/orders/:id` - Set an order to Placed or Delivered
- `GET /api/admin/products` - Get all products

## Usage

### For Customers

1. **Register/Login**: Create an account or login with existing credentials
2. **Browse Products**: Use search and filters to find products
3. **Add to Cart**: Click "Add to Cart" on any product
4. **Manage Cart**: View cart, update quantities, or remove items
5. **Checkout**: Choose a saved address or add one, then place the order and pay on delivery
6. **Profile**: Update personal information, view orders and review what you ordered

### For Admins

1. **Login**: Use an admin account (see Seed the Database)
2. **Dashboard**: View sales statistics and overview
3. **Manage Products**: Add, edit, or delete products
4. **User Management**: View user accounts and details
5. **Order Management**: Track and manage customer orders

## Customization

### Adding New Categories

1. Add it to `backend/constants/categories.js` and `frontend/src/constants/categories.js`, with a background tint
2. Add a tile in `frontend/src/pages/Home.jsx` if it should appear on the home page

### Styling Changes

Edit `frontend/src/theme.css`. Colours and fonts are CSS variables in `:root`.

### Adding New Features

1. Create new components in `frontend/src/components/`
2. Add new pages in `frontend/src/pages/`
3. Create corresponding backend routes and controllers
4. Update the main App.jsx routing

**Happy Shopping! 🛒**
