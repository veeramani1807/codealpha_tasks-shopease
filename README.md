# ShopEase

A responsive full-stack e-commerce starter built with plain HTML, CSS and JavaScript, Express, MongoDB and Mongoose. The Express server serves the frontend and the REST API from the same origin.

## Architecture

`frontend/` contains the page templates, shared responsive stylesheet and browser scripts. `backend/server.js` configures Express, authentication, API routes, product seeding and error handling. Mongoose models in `backend/models/` describe users, products, carts and orders. `backend/config/db.js` owns the MongoDB connection. An HTTP-only JWT cookie carries authentication; user carts and completed orders are persisted in MongoDB.

## Features

- Responsive storefront, category/search/sort filters, product details and availability
- Registration and login with bcrypt password hashing, validation and HTTP-only JWT cookies
- MongoDB-backed per-user cart with quantity and stock checks
- Checkout, unique order numbers, stock decrement and order history
- Editable customer profile and clear API errors
- First-run seed of 12 realistic products in several categories

## Stack

HTML5, CSS3, vanilla JavaScript, Node.js, Express, MongoDB, Mongoose, bcryptjs, jsonwebtoken, Helmet and cookie-parser.

## Structure

```text
shopease/
├── frontend/
│   ├── index.html, products.html, product-details.html
│   ├── cart.html, checkout.html, login.html, register.html
│   ├── orders.html, profile.html
│   ├── css/style.css
│   └── js/{main,products,cart,auth,checkout,orders}.js
├── backend/
│   ├── config/db.js
│   ├── models/{User,Product,Cart,Order}.js
│   ├── server.js
│   └── .env.example
├── package.json
└── README.md
```

## Requirements and setup

Install Node.js 18+ and run MongoDB locally, or create a MongoDB Atlas cluster and allow your development IP. From this folder:

```powershell
npm install
Copy-Item backend/.env.example backend/.env
```

Edit `backend/.env`: set `MONGODB_URI` to your local/Atlas connection string and replace `JWT_SECRET` with a long random value. Never commit `.env` (it is ignored by Git). Example local values:

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/shopease
JWT_SECRET=use-a-long-random-secret-here
NODE_ENV=development
```

Start MongoDB, then start the application:

```powershell
npm run dev
```

Open <http://localhost:3000>. For a non-watching server use `npm start`. Do not open HTML files directly: API and cookie authentication require the Express origin. On first successful database connection the app inserts the sample products if the collection is empty.

## API reference

JSON request bodies are expected where applicable. Authentication uses the secure, same-site, HTTP-only `token` cookie issued at login/register. Protected endpoints return 401 if signed out.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | Create an account (`name,email,password`, optional `phone,address`) |
| POST | `/api/auth/login` | Sign in (`email,password`) |
| POST | `/api/auth/logout` | Clear the session cookie |
| GET | `/api/auth/me` | Get current profile |
| PUT | `/api/auth/me` | Update name, phone and address |
| GET | `/api/products` | List products; optional `search`, `category`, `sort=price-asc\|price-desc` |
| GET | `/api/products/:id` | Product details |
| POST | `/api/products` | Create product (intended for trusted development/admin use) |
| PUT | `/api/products/:id` | Update product (trusted development/admin use) |
| DELETE | `/api/products/:id` | Delete product (trusted development/admin use) |
| GET | `/api/cart` | Get signed-in user's cart |
| POST | `/api/cart` | Add item (`productId, quantity`) |
| PUT | `/api/cart/:productId` | Set quantity (`quantity`) |
| DELETE | `/api/cart/:productId` | Remove item |
| POST | `/api/orders` | Place order (`name,phone,address`) from the persisted cart |
| GET | `/api/orders` | Current user's order history |
| GET | `/api/orders/:id` | Get one of the current user's orders |

## Testing

With MongoDB and the server running, manually register, sign out/in, browse/filter/search/sort the seeded products, inspect a product, add it to the cart, update and remove items, and try a quantity above stock. Submit valid checkout details, then confirm the generated order appears in Order History and in MongoDB Compass. Check unauthenticated cart/checkout/profile/orders redirects or messages. Resize the browser to phone/tablet/desktop widths. The starter has no automated test suite; add one before production use.

## Security and scope

Passwords are never returned by the API and are stored as bcrypt hashes. Product write endpoints are provided as requested but currently have no admin role; keep this demo private or add authorization before exposing product management publicly. Checkout validates available stock and decrements it after order creation; high-concurrency production checkout should use a MongoDB transaction and idempotency protection. Set HTTPS and `NODE_ENV=production` when deployed.
