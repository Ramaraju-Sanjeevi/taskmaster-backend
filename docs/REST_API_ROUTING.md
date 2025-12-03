# REST API Routing Conventions

Understanding how to structure your API endpoints for clean, maintainable code.

## 📚 Table of Contents

1. [What is REST?](#what-is-rest)
2. [HTTP Methods & CRUD Operations](#http-methods--crud-operations)
3. [Route Structure](#route-structure)
4. [Why /api/ Prefix?](#why-api-prefix)
5. [Same Route, Different Methods](#same-route-different-methods)
6. [Complete CRUD Routes](#complete-crud-routes)
7. [Best Practices](#best-practices)
8. [Examples](#examples)

---

## What is REST?

**REST (Representational State Transfer)** is an architectural style for designing networked applications. It uses HTTP methods to perform operations on resources.

### Key Principles:
- **Resources** - Everything is a resource (users, tasks, products)
- **HTTP Methods** - Use standard HTTP methods for operations
- **Stateless** - Each request contains all needed information
- **Uniform Interface** - Consistent way to interact with resources

---

## HTTP Methods & CRUD Operations

REST maps HTTP methods to CRUD operations:

| HTTP Method | CRUD Operation | Description | Status Code |
|-------------|----------------|-------------|-------------|
| **GET** | **Read** | Retrieve data | 200 OK |
| **POST** | **Create** | Create new resource | 201 Created |
| **PUT** | **Update** | Update entire resource | 200 OK |
| **PATCH** | **Update** | Partial update | 200 OK |
| **DELETE** | **Delete** | Remove resource | 204 No Content |

### Examples:
- `GET /api/tasks` → Read all tasks
- `POST /api/tasks` → Create new task
- `GET /api/tasks/123` → Read specific task
- `PUT /api/tasks/123` → Update entire task
- `DELETE /api/tasks/123` → Delete task

---

## Route Structure

### Basic Structure:
```
/api/{resource}/{id?}/{subresource?}
```

### Components:
- **`/api`** - API prefix (explained below)
- **`{resource}`** - Main resource (tasks, users, products)
- **`{id?}`** - Optional resource ID
- **`{subresource?}`** - Optional sub-resources

### Examples:
```
/api/tasks          # All tasks
/api/tasks/123      # Specific task
/api/users/456/posts # User's posts
/api/products/789/reviews # Product reviews
```

---

## Why /api/ Prefix?

### 1. **Clear Separation**
- Frontend routes: `/dashboard`, `/profile`, `/settings`
- API routes: `/api/tasks`, `/api/users`, `/api/products`

### 2. **Server-Side Rendering Compatibility**
- Avoids conflicts with client-side routes
- Works with frameworks like Next.js, Nuxt.js

### 3. **API Versioning**
- `/api/v1/tasks` (version 1)
- `/api/v2/tasks` (version 2)
- Easy to maintain multiple API versions

### 4. **Proxy Configuration**
- Easy to proxy `/api/*` requests to backend
- Development servers can proxy API calls

### 5. **Industry Standard**
- Most APIs use `/api/` prefix
- Clear distinction between pages and data

### Alternatives (Less Common):
- `/v1/tasks` - Version first
- `/rest/tasks` - Explicit REST prefix
- No prefix - Direct resource access

---

## Same Route, Different Methods

### Why Same Route for GET and POST?

**Because they're operating on the same resource collection!**

```typescript
// Same resource: /api/tasks
router.route('/api/tasks')
  .get(getTasks)      // GET /api/tasks  → Read all tasks
  .post(createTask);  // POST /api/tasks → Create new task
```

### The Logic:
- **GET** `/api/tasks` = "Give me all tasks"
- **POST** `/api/tasks` = "Here's a new task to add to the collection"

### Collection vs Individual:
```typescript
// Collection operations (no ID)
GET  /api/tasks     → Get all tasks
POST /api/tasks     → Create new task

// Individual operations (with ID)
GET    /api/tasks/123  → Get task 123
PUT    /api/tasks/123  → Update task 123
DELETE /api/tasks/123  → Delete task 123
```

---

## Complete CRUD Routes

### Express Router Setup:

```typescript
import express from 'express';
import {
  getTasks,
  createTask,
  getTaskById,
  updateTask,
  deleteTask
} from '../controllers/taskController.js';

const router = express.Router();

// Collection routes (no ID)
router.route('/')
  .get(getTasks)      // GET /api/tasks
  .post(createTask);  // POST /api/tasks

// Individual routes (with ID)
router.route('/:id')
  .get(getTaskById)   // GET /api/tasks/:id
  .put(updateTask)    // PUT /api/tasks/:id
  .delete(deleteTask); // DELETE /api/tasks/:id

export default router;
```

### In Server File:

```typescript
import express from 'express';
import taskRoutes from './routes/taskRoutes.js';

const app = express();

// Mount routes with /api prefix
app.use('/api/tasks', taskRoutes);

// This creates:
// GET    /api/tasks
// POST   /api/tasks
// GET    /api/tasks/:id
// PUT    /api/tasks/:id
// DELETE /api/tasks/:id
```

### Alternative Setup (Separate Routes):

```typescript
// Less organized but works
app.get('/api/tasks', getTasks);
app.post('/api/tasks', createTask);
app.get('/api/tasks/:id', getTaskById);
app.put('/api/tasks/:id', updateTask);
app.delete('/api/tasks/:id', deleteTask);
```

---

## Best Practices

### 1. **Use Plural Resource Names**
```typescript
✅ /api/tasks    (not /api/task)
✅ /api/users    (not /api/user)
✅ /api/products (not /api/product)
```

### 2. **Consistent HTTP Methods**
```typescript
GET    → Read/Fetch data
POST   → Create new resource
PUT    → Update entire resource
PATCH  → Partial update
DELETE → Remove resource
```

### 3. **Proper Status Codes**
```typescript
200 OK        → Successful GET/PUT/PATCH
201 Created   → Successful POST
204 No Content → Successful DELETE
400 Bad Request → Invalid input
401 Unauthorized → Not authenticated
403 Forbidden   → Not authorized
404 Not Found   → Resource doesn't exist
500 Internal Server Error → Server error
```

### 4. **Resource Relationships**
```typescript
/api/users/123/tasks     → User's tasks
/api/posts/456/comments  → Post's comments
/api/orders/789/items    → Order's items
```

### 5. **Query Parameters**
```typescript
GET /api/tasks?completed=true&page=1&limit=10
GET /api/tasks?sort=createdAt&order=desc
GET /api/users?search=john&role=admin
```

### 6. **API Versioning**
```typescript
/api/v1/tasks  → Version 1
/api/v2/tasks  → Version 2 (breaking changes)
/api/tasks     → Latest version (use carefully)
```

---

## Examples

### Task Management API:

```typescript
// Get all tasks
GET /api/tasks

// Create new task
POST /api/tasks
{
  "title": "Learn REST APIs",
  "description": "Study API design patterns"
}

// Get specific task
GET /api/tasks/507f1f77bcf86cd799439011

// Update task
PUT /api/tasks/507f1f77bcf86cd799439011
{
  "title": "Learn REST APIs",
  "completed": true
}

// Delete task
DELETE /api/tasks/507f1f77bcf86cd799439011
```

### User Management API:

```typescript
// Get all users
GET /api/users

// Create user
POST /api/users
{
  "name": "John Doe",
  "email": "john@example.com"
}

// Get user's posts
GET /api/users/507f1f77bcf86cd799439011/posts

// Update user profile
PUT /api/users/507f1f77bcf86cd799439011
{
  "name": "John Smith"
}
```

### E-commerce API:

```typescript
// Get products with filters
GET /api/products?category=electronics&price_lt=1000&page=1

// Create order
POST /api/orders
{
  "items": [
    { "productId": "123", "quantity": 2 },
    { "productId": "456", "quantity": 1 }
  ]
}

// Get order details with items
GET /api/orders/789?include=items
```

---

## Common Questions

### Q: Why not `/tasks` instead of `/api/tasks`?
**A:** `/api/` prefix separates API endpoints from frontend routes and is industry standard.

### Q: Why same route for GET and POST?
**A:** They operate on the same resource collection. GET reads the collection, POST adds to it.

### Q: Should I use PUT or PATCH for updates?
**A:** Use PUT for full updates, PATCH for partial updates.

### Q: How to handle relationships?
**A:** Use nested routes like `/api/users/:id/posts` or query parameters.

### Q: What about authentication routes?
**A:** `/api/auth/login`, `/api/auth/register`, `/api/auth/logout`

---

## 📖 Additional Resources

- [REST API Tutorial](https://restfulapi.net/)
- [HTTP Status Codes](https://httpstatuses.com/)
- [API Design Best Practices](https://docs.microsoft.com/en-us/azure/architecture/best-practices/api-design)

---

**RESTful routing makes your API intuitive and maintainable! 🚀**
