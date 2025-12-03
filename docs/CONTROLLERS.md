# Controllers in Express.js

Understanding the controller layer in your Express.js application architecture.

## 📚 Table of Contents

1. [What are Controllers?](#what-are-controllers)
2. [MVC Architecture](#mvc-architecture)
3. [Controller Structure](#controller-structure)
4. [Request & Response Handling](#request--response-handling)
5. [Error Handling](#error-handling)
6. [Input Validation](#input-validation)
7. [Best Practices](#best-practices)
8. [Complete CRUD Controller](#complete-crud-controller)
9. [Advanced Patterns](#advanced-patterns)

---

## What are Controllers?

**Controllers** are functions that handle incoming HTTP requests and send responses. They act as the **middle layer** between routes and business logic.

### Role in Application:
- **Receive requests** from routes
- **Process data** (validation, transformation)
- **Interact with models** (database operations)
- **Send responses** back to client
- **Handle errors** appropriately

### Why Controllers?
- **Separation of concerns** - Routes define URLs, controllers handle logic
- **Reusability** - Same controller can be used by multiple routes
- **Testability** - Easy to unit test business logic
- **Maintainability** - Clear organization of code

---

## MVC Architecture

**MVC (Model-View-Controller)** is a design pattern that separates application concerns:

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Routes        │ -> │  Controllers    │ -> │   Models        │
│                 │    │                 │    │                 │
│ - URL mapping   │    │ - Business logic │    │ - Data access  │
│ - HTTP methods  │    │ - Validation     │    │ - Database ops │
│ - Middleware    │    │ - Error handling │    │ - Schema       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Flow:
1. **Route** receives HTTP request
2. **Controller** processes the request
3. **Model** interacts with database
4. **Controller** sends response back

---

## Controller Structure

### Basic Controller Function:

```typescript
import type { Request, Response } from 'express';
import Task from '../models/taskModel.js';

// JSDoc comments for documentation
/**
 * @desc    Get all tasks
 * @route   GET /api/tasks
 * @access  Public
 */
export const getTasks = async (req: Request, res: Response): Promise<void> => {
  try {
    // Business logic here
    const tasks = await Task.find();

    // Send response
    res.status(200).json(tasks);
  } catch (error: any) {
    // Error handling
    res.status(500).json({
      message: 'Server Error',
      error: error.message
    });
  }
};
```

### Controller File Organization:

```typescript
// controllers/taskController.ts
import type { Request, Response } from 'express';
import Task from '../models/taskModel.js';

// Export all controller functions
export const getTasks = async (req: Request, res: Response): Promise<void> => {
  // Implementation
};

export const createTask = async (req: Request, res: Response): Promise<void> => {
  // Implementation
};

export const getTaskById = async (req: Request, res: Response): Promise<void> => {
  // Implementation
};

export const updateTask = async (req: Request, res: Response): Promise<void> => {
  // Implementation
};

export const deleteTask = async (req: Request, res: Response): Promise<void> => {
  // Implementation
};
```

---

## Request & Response Handling

### Request Object (req):

```typescript
export const createTask = async (req: Request, res: Response): Promise<void> => {
  // Body data (POST/PUT/PATCH)
  const { title, description } = req.body;

  // URL parameters
  const taskId = req.params.id;

  // Query parameters
  const { page = 1, limit = 10 } = req.query;

  // Headers
  const authToken = req.headers.authorization;
  const userAgent = req.headers['user-agent'];

  // Other properties
  const method = req.method;        // 'GET', 'POST', etc.
  const url = req.url;             // '/api/tasks'
  const ip = req.ip;               // Client IP address
};
```

### Response Object (res):

```typescript
// JSON responses
res.json({ success: true, data: tasks });
res.json({ error: 'Not found' });

// Status codes
res.status(200).json(data);        // OK
res.status(201).json(data);        // Created
res.status(400).json(error);       // Bad Request
res.status(404).json(error);       // Not Found
res.status(500).json(error);       // Server Error

// Other response types
res.send('Plain text response');
res.send('<h1>HTML response</h1>');

// Headers
res.set('Content-Type', 'application/json');
res.set('X-API-Version', '1.0');

// Cookies
res.cookie('session', 'abc123', { httpOnly: true, maxAge: 3600000 });

// Redirect
res.redirect('/login');

// End response
res.end();
```

### Response Patterns:

```typescript
// Success response
res.status(200).json({
  success: true,
  data: tasks,
  count: tasks.length,
  timestamp: new Date().toISOString()
});

// Created response
res.status(201).json({
  success: true,
  data: newTask,
  message: 'Task created successfully'
});

// Error response
res.status(400).json({
  success: false,
  error: 'Validation failed',
  details: validationErrors
});
```

---

## Error Handling

### Try-Catch Pattern:

```typescript
export const getTaskById = async (req: Request, res: Response): Promise<void> => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      res.status(404).json({
        success: false,
        error: 'Task not found'
      });
      return;
    }

    res.json({ success: true, data: task });
  } catch (error: any) {
    console.error('Error fetching task:', error);

    // Handle specific errors
    if (error.name === 'CastError') {
      res.status(400).json({
        success: false,
        error: 'Invalid task ID format'
      });
      return;
    }

    res.status(500).json({
      success: false,
      error: 'Server error',
      message: error.message
    });
  }
};
```

### Centralized Error Handling:

```typescript
// middleware/errorHandler.ts
import type { Request, Response, NextFunction } from 'express';

export const errorHandler = (
  error: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error('Error:', error);

  // Mongoose validation error
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((err: any) => err.message);
    res.status(400).json({
      success: false,
      error: 'Validation Error',
      details: messages
    });
    return;
  }

  // Mongoose duplicate key error
  if (error.code === 11000) {
    const field = Object.keys(error.keyValue)[0];
    res.status(400).json({
      success: false,
      error: `${field} already exists`
    });
    return;
  }

  // Default error
  res.status(error.status || 500).json({
    success: false,
    error: error.message || 'Internal Server Error'
  });
};

// In server.ts
import { errorHandler } from './middleware/errorHandler.js';
app.use(errorHandler);
```

### Async Error Wrapper:

```typescript
// utils/asyncHandler.ts
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: Function) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// Usage
export const getTasks = asyncHandler(async (req: Request, res: Response) => {
  const tasks = await Task.find();
  res.json({ success: true, data: tasks });
});
```

---

## Input Validation

### Manual Validation:

```typescript
export const createTask = async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, description, completed } = req.body;

    // Required field validation
    if (!title || typeof title !== 'string') {
      res.status(400).json({
        success: false,
        error: 'Title is required and must be a string'
      });
      return;
    }

    // Length validation
    if (title.length < 3 || title.length > 100) {
      res.status(400).json({
        success: false,
        error: 'Title must be between 3 and 100 characters'
      });
      return;
    }

    // Optional field validation
    if (description && typeof description !== 'string') {
      res.status(400).json({
        success: false,
        error: 'Description must be a string'
      });
      return;
    }

    // Create task...
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};
```

### Using express-validator:

```bash
npm install express-validator
```

```typescript
import { body, validationResult } from 'express-validator';

export const validateCreateTask = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),

  body('completed')
    .optional()
    .isBoolean()
    .withMessage('Completed must be a boolean')
];

export const createTask = async (req: Request, res: Response): Promise<void> => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
      return;
    }

    const { title, description, completed = false } = req.body;

    const task = await Task.create({ title, description, completed });
    res.status(201).json({ success: true, data: task });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};
```

### Using Joi:

```bash
npm install joi
```

```typescript
import Joi from 'joi';

const taskSchema = Joi.object({
  title: Joi.string()
    .min(3)
    .max(100)
    .required()
    .messages({
      'string.empty': 'Title is required',
      'string.min': 'Title must be at least 3 characters',
      'string.max': 'Title cannot exceed 100 characters'
    }),

  description: Joi.string()
    .max(500)
    .optional()
    .messages({
      'string.max': 'Description cannot exceed 500 characters'
    }),

  completed: Joi.boolean()
    .default(false)
    .optional()
});

export const createTask = async (req: Request, res: Response): Promise<void> => {
  try {
    // Validate input
    const { error, value } = taskSchema.validate(req.body, {
      abortEarly: false,  // Show all errors
      stripUnknown: true  // Remove unknown fields
    });

    if (error) {
      res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: error.details.map(detail => detail.message)
      });
      return;
    }

    const task = await Task.create(value);
    res.status(201).json({ success: true, data: task });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};
```

---

## Best Practices

### 1. **Consistent Response Format**

```typescript
// Always use consistent response structure
const successResponse = (res: Response, data: any, status = 200) => {
  res.status(status).json({
    success: true,
    data,
    timestamp: new Date().toISOString()
  });
};

const errorResponse = (res: Response, error: string, status = 500) => {
  res.status(status).json({
    success: false,
    error,
    timestamp: new Date().toISOString()
  });
};

// Usage
successResponse(res, tasks);
errorResponse(res, 'Task not found', 404);
```

### 2. **Separation of Concerns**

```typescript
// ❌ Bad - Controller doing too much
export const createTask = async (req: Request, res: Response) => {
  const { title } = req.body;
  const task = new Task({ title });
  await task.save();
  res.json(task);
};

// ✅ Good - Controller delegates to service
export const createTask = async (req: Request, res: Response) => {
  try {
    const task = await TaskService.createTask(req.body);
    successResponse(res, task, 201);
  } catch (error) {
    errorResponse(res, error.message);
  }
};
```

### 3. **Input Sanitization**

```typescript
import validator from 'validator';

export const createTask = async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, description } = req.body;

    // Sanitize input
    const sanitizedData = {
      title: validator.escape(title.trim()),
      description: description ? validator.escape(description.trim()) : undefined
    };

    const task = await Task.create(sanitizedData);
    res.status(201).json(task);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
```

### 4. **Proper HTTP Status Codes**

```typescript
// 200 OK - Successful GET/PUT/PATCH
res.status(200).json(data);

// 201 Created - Successful POST
res.status(201).json(data);

// 204 No Content - Successful DELETE
res.status(204).send();

// 400 Bad Request - Invalid input
res.status(400).json({ error: 'Invalid input' });

// 401 Unauthorized - Not authenticated
res.status(401).json({ error: 'Please login' });

// 403 Forbidden - Not authorized
res.status(403).json({ error: 'Access denied' });

// 404 Not Found - Resource doesn't exist
res.status(404).json({ error: 'Not found' });

// 500 Internal Server Error - Server error
res.status(500).json({ error: 'Internal server error' });
```

### 5. **Controller Naming Conventions**

```typescript
// Use consistent naming
export const getTasks = async (req, res) => { /* ... */ };
export const getTaskById = async (req, res) => { /* ... */ };
export const createTask = async (req, res) => { /* ... */ };
export const updateTask = async (req, res) => { /* ... */ };
export const deleteTask = async (req, res) => { /* ... */ };

// Group related controllers
export const getUserTasks = async (req, res) => { /* ... */ };
export const getCompletedTasks = async (req, res) => { /* ... */ };
export const getPendingTasks = async (req, res) => { /* ... */ };
```

---

## Complete CRUD Controller

```typescript
// controllers/taskController.ts
import type { Request, Response } from 'express';
import Task from '../models/taskModel.js';

/**
 * @desc    Get all tasks
 * @route   GET /api/tasks
 * @access  Public
 */
export const getTasks = async (req: Request, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const tasks = await Task.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Task.countDocuments();

    res.json({
      success: true,
      data: tasks,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch tasks',
      message: error.message
    });
  }
};

/**
 * @desc    Get single task
 * @route   GET /api/tasks/:id
 * @access  Public
 */
export const getTaskById = async (req: Request, res: Response): Promise<void> => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      res.status(404).json({
        success: false,
        error: 'Task not found'
      });
      return;
    }

    res.json({ success: true, data: task });
  } catch (error: any) {
    if (error.name === 'CastError') {
      res.status(400).json({
        success: false,
        error: 'Invalid task ID'
      });
      return;
    }

    res.status(500).json({
      success: false,
      error: 'Failed to fetch task',
      message: error.message
    });
  }
};

/**
 * @desc    Create new task
 * @route   POST /api/tasks
 * @access  Public
 */
export const createTask = async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, description } = req.body;

    // Validation
    if (!title || typeof title !== 'string' || title.trim().length < 3) {
      res.status(400).json({
        success: false,
        error: 'Title is required and must be at least 3 characters'
      });
      return;
    }

    const task = await Task.create({
      title: title.trim(),
      description: description?.trim(),
      completed: false
    });

    res.status(201).json({
      success: true,
      data: task,
      message: 'Task created successfully'
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: 'Failed to create task',
      message: error.message
    });
  }
};

/**
 * @desc    Update task
 * @route   PUT /api/tasks/:id
 * @access  Public
 */
export const updateTask = async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, description, completed } = req.body;

    // Validation
    if (title && (typeof title !== 'string' || title.trim().length < 3)) {
      res.status(400).json({
        success: false,
        error: 'Title must be at least 3 characters'
      });
      return;
    }

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      {
        ...(title && { title: title.trim() }),
        ...(description !== undefined && { description: description?.trim() }),
        ...(completed !== undefined && { completed })
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!task) {
      res.status(404).json({
        success: false,
        error: 'Task not found'
      });
      return;
    }

    res.json({
      success: true,
      data: task,
      message: 'Task updated successfully'
    });
  } catch (error: any) {
    if (error.name === 'CastError') {
      res.status(400).json({
        success: false,
        error: 'Invalid task ID'
      });
      return;
    }

    res.status(500).json({
      success: false,
      error: 'Failed to update task',
      message: error.message
    });
  }
};

/**
 * @desc    Delete task
 * @route   DELETE /api/tasks/:id
 * @access  Public
 */
export const deleteTask = async (req: Request, res: Response): Promise<void> => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      res.status(404).json({
        success: false,
        error: 'Task not found'
      });
      return;
    }

    res.json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (error: any) {
    if (error.name === 'CastError') {
      res.status(400).json({
        success: false,
        error: 'Invalid task ID'
      });
      return;
    }

    res.status(500).json({
      success: false,
      error: 'Failed to delete task',
      message: error.message
    });
  }
};
```

---

## Advanced Patterns

### 1. **Controller Factory Pattern**

```typescript
// controllers/baseController.ts
export class BaseController<T> {
  constructor(private model: any) {}

  getAll = async (req: Request, res: Response): Promise<void> => {
    try {
      const items = await this.model.find();
      res.json({ success: true, data: items });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  };

  getById = async (req: Request, res: Response): Promise<void> => {
    try {
      const item = await this.model.findById(req.params.id);
      if (!item) {
        res.status(404).json({ success: false, error: 'Not found' });
        return;
      }
      res.json({ success: true, data: item });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  };

  // Add more common methods...
}

// Usage
export const taskController = new BaseController(Task);
```

### 2. **Service Layer Pattern**

```typescript
// services/taskService.ts
export class TaskService {
  static async getAllTasks() {
    return await Task.find().sort({ createdAt: -1 });
  }

  static async createTask(data: any) {
    // Validation logic
    if (!data.title) {
      throw new Error('Title is required');
    }

    return await Task.create(data);
  }

  static async getTaskById(id: string) {
    const task = await Task.findById(id);
    if (!task) {
      throw new Error('Task not found');
    }
    return task;
  }
}

// controllers/taskController.ts
export const getTasks = async (req: Request, res: Response): Promise<void> => {
  try {
    const tasks = await TaskService.getAllTasks();
    res.json({ success: true, data: tasks });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};
```

### 3. **Middleware in Controllers**

```typescript
// controllers/taskController.ts
export const getTaskWithAuth = [
  authenticate,  // Middleware
  async (req: Request, res: Response): Promise<void> => {
    try {
      const tasks = await Task.find({ user: req.user.id });
      res.json({ success: true, data: tasks });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }
];
```

---

## 📖 Additional Resources

- [Express.js Controllers](https://expressjs.com/en/guide/routing.html)
- [MVC Pattern](https://developer.mozilla.org/en-US/docs/Glossary/MVC)
- [REST API Best Practices](https://restfulapi.net/)

---

**Controllers are the heart of your API logic! 🚀**
