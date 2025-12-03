# Express.js Guide

A comprehensive guide to building web applications with Express.js.

## 📚 Table of Contents

1. [What is Express.js?](#what-is-expressjs)
2. [Basic Application Setup](#basic-application-setup)
3. [Routing](#routing)
4. [Middleware](#middleware)
5. [Request & Response Objects](#request--response-objects)
6. [Error Handling](#error-handling)
7. [Static Files](#static-files)
8. [Template Engines](#template-engines)
9. [API Development](#api-development)
10. [Security Best Practices](#security-best-practices)

---

## What is Express.js?

**Express.js** is a minimal and flexible Node.js web application framework that provides a robust set of features for web and mobile applications.

### Key Features:
- **Routing** - Handle different HTTP methods and URLs
- **Middleware** - Process requests before they reach route handlers
- **Template Engines** - Render dynamic HTML
- **Static Files** - Serve CSS, JS, images
- **Error Handling** - Centralized error management
- **Lightweight** - Minimal overhead, highly extensible

### Why Express.js?
- Fast and minimalist
- Unopinionated (flexible architecture)
- Large ecosystem of middleware
- Great for APIs and full-stack apps
- Active community and excellent documentation

---

## Basic Application Setup

### Installation

```bash
npm install express
npm install -D @types/express typescript tsx
```

### Basic Server

```typescript
import express, { Application, Request, Response } from 'express';

const app: Application = express();
const PORT = process.env.PORT || 3000;

// Basic route
app.get('/', (req: Request, res: Response) => {
  res.send('Hello World!');
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

### TypeScript Setup

```json
// package.json
{
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js"
  }
}
```

```jsonc
// tsconfig.json
{
  "compilerOptions": {
    "target": "esnext",
    "module": "nodenext",
    "lib": ["esnext"],
    "types": ["node"],
    "strict": true,
    "verbatimModuleSyntax": true,
    "isolatedModules": true
  }
}
```

---

## Routing

Routing refers to determining how an application responds to a client request to a particular endpoint.

### Basic Routing

```typescript
// GET route
app.get('/users', (req, res) => {
  res.json({ message: 'Get all users' });
});

// POST route
app.post('/users', (req, res) => {
  res.json({ message: 'Create new user' });
});

// PUT route
app.put('/users/:id', (req, res) => {
  res.json({ message: `Update user ${req.params.id}` });
});

// DELETE route
app.delete('/users/:id', (req, res) => {
  res.json({ message: `Delete user ${req.params.id}` });
});
```

### Route Parameters

```typescript
// Single parameter
app.get('/users/:id', (req, res) => {
  const userId = req.params.id;
  res.json({ userId });
});

// Multiple parameters
app.get('/users/:userId/posts/:postId', (req, res) => {
  const { userId, postId } = req.params;
  res.json({ userId, postId });
});

// Optional parameters
app.get('/users/:id?', (req, res) => {
  const userId = req.params.id || 'all';
  res.json({ userId });
});
```

### Query Parameters

```typescript
// URL: /search?q=express&page=1&limit=10
app.get('/search', (req, res) => {
  const { q, page = 1, limit = 10 } = req.query;
  res.json({
    query: q,
    page: Number(page),
    limit: Number(limit)
  });
});
```

### Route Handlers

```typescript
// Single handler
app.get('/api/users', getUsersHandler);

// Multiple handlers (middleware chain)
app.get('/api/users',
  authenticate,
  validatePermissions,
  getUsersHandler
);

// Separate route handlers
const userRoutes = express.Router();

userRoutes.get('/', getUsers);
userRoutes.post('/', createUser);
userRoutes.get('/:id', getUserById);

app.use('/api/users', userRoutes);
```

---

## Middleware

Middleware functions are functions that have access to the request object (`req`), the response object (`res`), and the next middleware function in the application's request-response cycle.

### Types of Middleware

```typescript
// Application-level middleware
app.use((req, res, next) => {
  console.log('Request received');
  next();
});

// Router-level middleware
const router = express.Router();
router.use(authenticate);

// Error-handling middleware
app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ error: 'Internal server error' });
});

// Built-in middleware
app.use(express.json());        // Parse JSON bodies
app.use(express.urlencoded());   // Parse URL-encoded bodies
```

### Common Middleware Examples

#### Logger Middleware

```typescript
const logger = (req: Request, res: Response, next: Function) => {
  const timestamp = new Date().toISOString();
  console.log(`${timestamp} - ${req.method} ${req.url}`);
  next();
};

app.use(logger);
```

#### Authentication Middleware

```typescript
const authenticate = (req: Request, res: Response, next: Function) => {
  const token = req.headers.authorization;

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  // Verify token logic here
  try {
    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};
```

#### CORS Middleware

```typescript
const cors = (req: Request, res: Response, next: Function) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');

  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
};

app.use(cors);
```

#### Rate Limiting

```typescript
const rateLimit = new Map<string, { count: number; resetTime: number }>();

const rateLimiter = (req: Request, res: Response, next: Function) => {
  const ip = req.ip;
  const now = Date.now();
  const windowMs = 15 * 60 * 1000; // 15 minutes
  const maxRequests = 100;

  const userRequests = rateLimit.get(ip) || { count: 0, resetTime: now + windowMs };

  if (now > userRequests.resetTime) {
    userRequests.count = 1;
    userRequests.resetTime = now + windowMs;
  } else {
    userRequests.count++;
  }

  rateLimit.set(ip, userRequests);

  if (userRequests.count > maxRequests) {
    return res.status(429).json({ error: 'Too many requests' });
  }

  next();
};

app.use(rateLimiter);
```

### Third-Party Middleware

```bash
npm install cors helmet morgan express-rate-limit
```

```typescript
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

// Security middleware
app.use(helmet()); // Security headers

// CORS
app.use(cors({
  origin: process.env.NODE_ENV === 'production' ? 'https://yourdomain.com' : '*',
  credentials: true
}));

// Logging
app.use(morgan('combined')); // HTTP request logger

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);
```

---

## Request & Response Objects

### Request Object (req)

```typescript
app.get('/api/data', (req: Request, res: Response) => {
  // URL information
  console.log('URL:', req.url);           // '/api/data'
  console.log('Path:', req.path);         // '/api/data'
  console.log('Query:', req.query);       // { param: 'value' }

  // Headers
  console.log('User-Agent:', req.get('User-Agent'));
  console.log('Content-Type:', req.get('Content-Type'));

  // Body (after express.json() middleware)
  console.log('Body:', req.body);

  // Route parameters
  console.log('Params:', req.params);     // { id: '123' }

  // HTTP method
  console.log('Method:', req.method);     // 'GET'

  // IP address
  console.log('IP:', req.ip);

  // Cookies
  console.log('Cookies:', req.cookies);

  res.json({ message: 'Request processed' });
});
```

### Response Object (res)

```typescript
app.get('/api/data', (req: Request, res: Response) => {
  // Send different types of responses

  // JSON response
  res.json({ message: 'Success', data: [] });

  // HTML response
  res.send('<h1>Hello World</h1>');

  // Plain text
  res.send('Hello World');

  // File download
  res.download('/path/to/file.pdf');

  // Redirect
  res.redirect('/login');

  // Set status code
  res.status(201).json({ message: 'Created' });

  // Set headers
  res.set('Content-Type', 'application/json');
  res.set('X-Custom-Header', 'value');

  // Set cookies
  res.cookie('session', 'abc123', { maxAge: 900000, httpOnly: true });

  // Clear cookies
  res.clearCookie('session');
});
```

### Response Methods

```typescript
// Status codes
res.status(200).send('OK');
res.status(201).json({ created: true });
res.status(400).json({ error: 'Bad Request' });
res.status(401).json({ error: 'Unauthorized' });
res.status(403).json({ error: 'Forbidden' });
res.status(404).json({ error: 'Not Found' });
res.status(500).json({ error: 'Internal Server Error' });

// Content types
res.type('json');           // 'application/json'
res.type('html');           // 'text/html'
res.type('text');           // 'text/plain'

// Headers
res.set('X-API-Version', '1.0');
res.append('Set-Cookie', 'session=abc123');

// End response
res.end(); // End without sending data
```

---

## Error Handling

### Synchronous Error Handling

```typescript
app.get('/api/data', (req, res) => {
  try {
    // Some synchronous operation that might throw
    const data = processData(req.body);
    res.json(data);
  } catch (error) {
    console.error('Error processing data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});
```

### Asynchronous Error Handling

```typescript
app.get('/api/users', async (req, res) => {
  try {
    const users = await getUsersFromDatabase();
    res.json(users);
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});
```

### Error-Handling Middleware

```typescript
// Error-handling middleware (must be last)
app.use((error: any, req: Request, res: Response, next: Function) => {
  console.error('Error:', error);

  // Mongoose validation error
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Validation Error',
      details: error.errors
    });
  }

  // Mongoose duplicate key error
  if (error.code === 11000) {
    return res.status(400).json({
      error: 'Duplicate field value',
      field: Object.keys(error.keyValue)[0]
    });
  }

  // JWT errors
  if (error.name === 'JsonWebTokenError') {
    return res.status(401).json({ error: 'Invalid token' });
  }

  // Default error
  res.status(error.status || 500).json({
    error: error.message || 'Internal server error'
  });
});
```

### Custom Error Classes

```typescript
class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// Usage
app.get('/api/data', (req, res, next) => {
  try {
    // Some operation
    if (!validData) {
      throw new AppError('Invalid data provided', 400);
    }
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});
```

---

## Static Files

Serve static files like CSS, JavaScript, images, etc.

```typescript
// Serve files from 'public' directory
app.use(express.static('public'));

// Serve files with custom path
app.use('/assets', express.static('public/assets'));

// Serve files from multiple directories
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));
```

### Directory Structure

```
project/
├── public/
│   ├── css/
│   │   └── styles.css
│   ├── js/
│   │   └── app.js
│   └── images/
│       └── logo.png
├── uploads/
│   └── user-avatars/
└── src/
    └── server.ts
```

### Usage in HTML

```html
<!-- Files in public directory -->
<link rel="stylesheet" href="/css/styles.css">
<script src="/js/app.js"></script>
<img src="/images/logo.png" alt="Logo">

<!-- Files in uploads directory -->
<img src="/uploads/user-avatars/avatar1.jpg" alt="Avatar">
```

---

## Template Engines

Render dynamic HTML on the server.

### EJS Setup

```bash
npm install ejs
```

```typescript
import express from 'express';

const app = express();

// Set view engine
app.set('view engine', 'ejs');
app.set('views', './views'); // Directory for templates
```

### EJS Templates

```html
<!-- views/layout.ejs -->
<!DOCTYPE html>
<html>
<head>
  <title><%= title %></title>
</head>
<body>
  <%- body %>
</body>
</html>

<!-- views/users/index.ejs -->
<h1><%= title %></h1>
<ul>
  <% users.forEach(user => { %>
    <li><%= user.name %> - <%= user.email %></li>
  <% }); %>
</ul>
```

### Route Handler

```typescript
app.get('/users', async (req, res) => {
  try {
    const users = await getUsersFromDatabase();
    res.render('users/index', {
      title: 'User List',
      users: users
    });
  } catch (error) {
    res.status(500).render('error', {
      message: 'Failed to load users'
    });
  }
});
```

### Other Template Engines

```bash
npm install pug handlebars
```

```typescript
// Pug
app.set('view engine', 'pug');

// Handlebars
app.set('view engine', 'hbs');
```

---

## API Development

### REST API Structure

```typescript
// User API routes
const userRoutes = express.Router();

// GET /api/users
userRoutes.get('/', async (req, res) => {
  const users = await User.find();
  res.json(users);
});

// GET /api/users/:id
userRoutes.get('/:id', async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  res.json(user);
});

// POST /api/users
userRoutes.post('/', async (req, res) => {
  const user = new User(req.body);
  await user.save();
  res.status(201).json(user);
});

// PUT /api/users/:id
userRoutes.put('/:id', async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  res.json(user);
});

// DELETE /api/users/:id
userRoutes.delete('/:id', async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  res.json({ message: 'User deleted' });
});

app.use('/api/users', userRoutes);
```

### API Response Format

```typescript
// Success response
res.json({
  success: true,
  data: users,
  count: users.length,
  timestamp: new Date().toISOString()
});

// Error response
res.status(400).json({
  success: false,
  error: 'Validation failed',
  details: validationErrors,
  timestamp: new Date().toISOString()
});

// Paginated response
res.json({
  success: true,
  data: users,
  pagination: {
    page: 1,
    limit: 10,
    total: 100,
    pages: 10
  }
});
```

### Input Validation

```typescript
import { body, validationResult } from 'express-validator';

const validateUser = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Must be a valid email'),
  body('age')
    .optional()
    .isInt({ min: 0, max: 120 })
    .withMessage('Age must be between 0 and 120')
];

app.post('/api/users', validateUser, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: errors.array()
    });
  }

  // Create user...
});
```

---

## Security Best Practices

### 1. Use HTTPS

```typescript
import https from 'https';
import fs from 'fs';

// For production
const options = {
  key: fs.readFileSync('path/to/private-key.pem'),
  cert: fs.readFileSync('path/to/certificate.pem')
};

https.createServer(options, app).listen(443);
```

### 2. Security Headers

```typescript
import helmet from 'helmet';

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));
```

### 3. Input Sanitization

```typescript
import validator from 'validator';

// Sanitize user input
const sanitizeUser = (userData: any) => {
  return {
    name: validator.escape(userData.name?.trim()),
    email: validator.normalizeEmail(userData.email),
    bio: validator.escape(userData.bio?.trim())
  };
};
```

### 4. Rate Limiting

```typescript
import rateLimit from 'express-rate-limit';

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  message: 'Too many login attempts, try again later'
});

app.use('/api/auth/login', authLimiter);
```

### 5. CORS Configuration

```typescript
import cors from 'cors';

const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = ['https://yourdomain.com', 'http://localhost:3000'];
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
};

app.use(cors(corsOptions));
```

### 6. Data Validation

```typescript
// Use Joi or Yup for complex validation
import Joi from 'joi';

const userSchema = Joi.object({
  name: Joi.string().min(2).max(50).required(),
  email: Joi.string().email().required(),
  age: Joi.number().min(0).max(120).optional()
});

const validateUser = (data: any) => {
  const { error, value } = userSchema.validate(data);
  if (error) {
    throw new Error(error.details[0].message);
  }
  return value;
};
```

---

## 📖 Additional Resources

- [Express.js Official Documentation](https://expressjs.com/)
- [Express.js API Reference](https://expressjs.com/en/api.html)
- [Express.js Best Practices](https://expressjs.com/en/advanced/best-practice-performance.html)
- [Express.js Security](https://expressjs.com/en/advanced/best-practice-security.html)

---

**Build amazing APIs with Express.js! 🚀**
