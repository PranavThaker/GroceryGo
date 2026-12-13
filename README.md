# GroceryGo - Online Grocery Store

A modern, responsive online grocery store built with React.js, Node.js, Express, and MongoDB. Features include user authentication, product management, shopping cart functionality, and an admin dashboard.

## Features

### 🛒 Customer Features

- **User Authentication**: Secure login/signup system
- **Product Browsing**: Browse products by category with search and filter
- **Shopping Cart**: Add/remove items, update quantities
- **Quick Picks**: Random product recommendations
- **User Profile**: Manage personal information and view order history
- **Responsive Design**: Works on desktop, tablet, and mobile

### 👨‍💼 Admin Features

- **Dashboard**: Overview of sales, users, and products
- **Product Management**: CRUD operations for products
- **User Management**: View and manage user accounts
- **Order Management**: Track and manage orders
- **Real-time Statistics**: Sales and inventory analytics

### 🎨 Design Features

- **Modern UI**: Clean, professional design with Bootstrap 5
- **Theme Consistency**: Green color scheme matching grocery theme
- **Interactive Elements**: Hover effects, animations, and smooth transitions
- **Mobile-First**: Responsive design for all screen sizes

## Tech Stack

### Frontend

- **React.js 19** - UI framework
- **Bootstrap 5** - CSS framework
- **React Router** - Navigation
- **React Icons** - Icon library
- **Axios** - HTTP client

### Backend

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **Express Session** - Session management
- **CORS** - Cross-origin resource sharing

## Installation & Setup

### Prerequisites

- Node.js (v20 or higher)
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

The app calls `http://localhost:5000`. To use another address, copy `frontend/.env.example` to `frontend/.env` and set `REACT_APP_API_URL`.

### 7. Start Frontend Development Server

```bash
npm start
```

Frontend will run on `http://localhost:3000`

## Project Structure

```
grocerygo/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── adminController.js
│   │   ├── cartController.js
│   │   └── productController.js
│   ├── models/
│   │   ├── userModel.js
│   │   ├── productModel.js
│   │   └── cartModel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── adminRoutes.js
│   │   ├── cartRoutes.js
│   │   └── productRoutes.js
│   ├── constants/
│   ├── middleware/
│   ├── scripts/
│   ├── utils/
│   ├── app.js
│   ├── server.js
│   ├── seed.js
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── context/
│   │   ├── constants/
│   │   ├── utils/
│   │   ├── components/
│   │   │   ├── MyNavbar.js
│   │   │   ├── HomeBanner.js
│   │   │   ├── Categories.js
│   │   │   ├── Features.js
│   │   │   └── QuickPicks.js
│   │   ├── pages/
│   │   │   ├── Home.js
│   │   │   ├── Products.js
│   │   │   ├── Cart.js
│   │   │   ├── Profile.js
│   │   │   ├── Admin.js
│   │   │   ├── Login.js
│   │   │   └── Signup.js
│   │   ├── App.js
│   │   ├── App.css
│   │   └── index.js
│   └── package.json
└── README.md
```

## API Endpoints

### Authentication

- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/session` - Check session
- `PUT /api/auth/profile` - Update profile

### Products

- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (admin)
- `PUT /api/products/:id` - Update product (admin)
- `DELETE /api/products/:id` - Delete product (admin)

### Cart

- `GET /api/cart` - Get user cart
- `POST /api/cart` - Add item to cart
- `PUT /api/cart/:productId` - Update cart item quantity
- `DELETE /api/cart/:productId` - Remove item from cart

### Admin

- `GET /api/admin/users` - Get all users
- `GET /api/admin/orders` - Get all orders
- `GET /api/admin/products` - Get all products

## Usage

### For Customers

1. **Register/Login**: Create an account or login with existing credentials
2. **Browse Products**: Use search and filters to find products
3. **Add to Cart**: Click "Add to Cart" on any product
4. **Manage Cart**: View cart, update quantities, or remove items
5. **Checkout**: Proceed to checkout (implementation pending)
6. **Profile**: Update personal information and view order history

### For Admins

1. **Login**: Use an admin account (see Seed the Database)
2. **Dashboard**: View sales statistics and overview
3. **Manage Products**: Add, edit, or delete products
4. **User Management**: View user accounts and details
5. **Order Management**: Track and manage customer orders

## Customization

### Adding New Categories

1. Add it to `backend/constants/categories.js` and `frontend/src/constants/categories.js`
2. Add category-specific styling in `App.css`
3. Add a tile in `frontend/src/assets/assets.js` if it should appear on the home page

### Styling Changes

- Modify `frontend/src/App.css` for global styles
- Use Bootstrap classes for component-specific styling
- Update CSS variables in `:root` for theme colors

### Adding New Features

1. Create new components in `frontend/src/components/`
2. Add new pages in `frontend/src/pages/`
3. Create corresponding backend routes and controllers
4. Update the main App.js routing

**Happy Shopping! 🛒**
