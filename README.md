🏗️ Inventory Platform – REST API

A production-ready secure, scalable, stateless REST API built with modern Node.js tooling.
This project implements authentication, authorization, caching, background job queues, transactional orders, PostgreSQL migrations, and full logging.

📦Tech Stack & Dependencies Used

Core Dependencies:

express → Web server

pg / pg-pool → PostgreSQL driver + pooling

dotenv → Environment configuration

bcryptjs → Password hashing

jsonwebtoken → JWT authentication

winston → Logging

express-rate-limit → API rate limiting

zod / joi → Input validation

redis → Caching layer

bullmq → Background job queue

cors → Cross-origin security

helmet → Security headers

node-pg-migrate → Database migrations

swagger-ui-express → API documentation

nodemon → Development auto-reloader

📂 Project Structure:

/inventory-platform
│
├── package.json
├── package-lock.json
├── swagger.json
├── .env
├── .env.example
├── README.md
├── .gitignore
│
└── /src
     ├── server.js
     ├── app.js
     │
     ├── /config
     │     ├── index.js
     │     ├── redis.js
     │     ├── logger.js
     │
     ├── /db
     │     ├── pool.js
     │     └── /migrations
     │           ├── 001_init.sql
     │           
     │           
     │           
     │
     ├── /middlewares
     │      ├── auth.js
     │      ├── validate.js
     │      ├── errorHandler.js
            ├── rateLimit.js
     │
     ├── /routes
     │     ├── auth.js
     │     ├── products.js
     │     ├── orders.js
     │     
     │
     ├── /controllers
     │      ├── authController.js
     │      ├── productController.js
     │      ├── orderController.js
            ├── systemController.js
     │
     ├── /services
     │ 
     │     ├── productService.js
     │     ├── orderService.js
     │
     ├── /jobs
     │     ├── queue.js
     │     └── worker.js
     │
     └── /invoices
           └── invoice_123.json

