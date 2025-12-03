# MongoDB & Mongoose Guide

A comprehensive guide to working with MongoDB and Mongoose in Node.js applications.

## 📚 Table of Contents

1. [What is MongoDB?](#what-is-mongodb)
2. [MongoDB vs SQL Databases](#mongodb-vs-sql-databases)
3. [MongoDB Atlas Setup](#mongodb-atlas-setup)
4. [Mongoose Basics](#mongoose-basics)
5. [CRUD Operations](#crud-operations)
6. [Schema Design](#schema-design)
7. [Data Validation](#data-validation)
8. [Relationships & Population](#relationships--population)
9. [Indexing](#indexing)
10. [Aggregation Pipeline](#aggregation-pipeline)
11. [Error Handling](#error-handling)
12. [Best Practices](#best-practices)

---

## What is MongoDB?

**MongoDB** is a document-oriented NoSQL database that stores data in flexible, JSON-like documents.

### Key Features:
- **Document-oriented** - Data stored as JSON-like documents
- **Schema-less** - No fixed schema, flexible data structure
- **Scalable** - Horizontal scaling with sharding
- **High Performance** - Fast reads/writes
- **Rich Query Language** - Powerful querying capabilities

### Why MongoDB?
- Perfect for unstructured/semi-structured data
- Easy scaling
- Developer-friendly (JavaScript objects)
- Great for real-time applications
- Flexible schema evolution

---

## MongoDB vs SQL Databases

| Aspect | MongoDB | SQL Databases |
|--------|---------|---------------|
| **Data Model** | Document (JSON-like) | Tables with rows/columns |
| **Schema** | Dynamic/Flexible | Fixed/Strict |
| **Scaling** | Horizontal (sharding) | Vertical (more powerful hardware) |
| **Joins** | No joins (embedding/linking) | Complex joins |
| **Transactions** | Multi-document (v4.0+) | ACID transactions |
| **Query Language** | MongoDB Query Language | SQL |
| **Best For** | Flexible data, real-time apps | Structured data, complex relationships |

### When to Use MongoDB:
- ✅ Flexible/dynamic schemas
- ✅ Real-time applications
- ✅ Content management systems
- ✅ IoT applications
- ✅ Prototyping and MVPs

### When to Use SQL:
- ✅ Complex relationships
- ✅ ACID transactions required
- ✅ Fixed schema requirements
- ✅ Complex joins and aggregations
- ✅ Financial applications

---

## MongoDB Atlas Setup

MongoDB Atlas is a cloud-hosted MongoDB service.

### 1. Create Account

1. Go to [mongodb.com/atlas](https://mongodb.com/atlas)
2. Create a free account
3. Choose "M0 Cluster" (free tier)

### 2. Create Cluster

1. Choose your cloud provider (AWS/Azure/GCP)
2. Select region (choose closest to your users)
3. Create cluster (takes 5-10 minutes)

### 3. Database Access

1. Go to "Database Access"
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Set username and strong password
5. Save credentials

### 4. Network Access

1. Go to "Network Access"
2. Click "Add IP Address"
3. For development: Add `0.0.0.0/0` (allow all IPs)
4. For production: Add your server IP only

### 5. Connection String

1. Go to "Clusters" → "Connect"
2. Choose "Connect your application"
3. Copy the connection string
4. Replace `<password>` with your database password

**Connection String Format:**
```
mongodb+srv://username:password@cluster.mongodb.net/databaseName
```

### 6. Environment Variables

```env
MONGO_URI=mongodb+srv://myuser:mypassword@cluster0.xxxxx.mongodb.net/taskmaster?retryWrites=true&w=majority
```

---

## Mongoose Basics

Mongoose is an ODM (Object Document Mapper) for MongoDB and Node.js.

### Installation

```bash
npm install mongoose
npm install -D @types/mongoose
```

### Basic Connection

```typescript
import mongoose from 'mongoose';

const connectDB = async (): Promise<void> => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI!);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

export default connectDB;
```

### Connection Options

```typescript
const connectDB = async (): Promise<void> => {
  try {
    await mongoose.connect(process.env.MONGO_URI!, {
      // Connection options
      maxPoolSize: 10,           // Maximum connection pool size
      serverSelectionTimeoutMS: 5000, // Timeout for server selection
      socketTimeoutMS: 45000,    // Socket timeout
      bufferCommands: false,     // Disable mongoose buffering
      bufferMaxEntries: 0,       // Disable mongoose buffering

      // Retry options
      retryWrites: true,         // Retry failed writes
      retryReads: true,          // Retry failed reads
      w: 'majority',             // Write concern
      wtimeoutMS: 2500,          // Write timeout
    });
  } catch (error) {
    console.error('Connection failed:', error);
  }
};
```

### Connection Events

```typescript
mongoose.connection.on('connected', () => {
  console.log('Mongoose connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
  console.error('Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('Mongoose disconnected');
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('MongoDB connection closed through app termination');
  process.exit(0);
});
```

---

## CRUD Operations

### Create Documents

```typescript
// Method 1: Using create()
const user = await User.create({
  name: 'John Doe',
  email: 'john@example.com',
  age: 30
});

// Method 2: Using new + save()
const user = new User({
  name: 'Jane Doe',
  email: 'jane@example.com',
  age: 25
});
await user.save();

// Create multiple documents
const users = await User.create([
  { name: 'User 1', email: 'user1@example.com' },
  { name: 'User 2', email: 'user2@example.com' }
]);
```

### Read Documents

```typescript
// Find all documents
const users = await User.find();

// Find with conditions
const activeUsers = await User.find({ isActive: true });

// Find one document
const user = await User.findOne({ email: 'john@example.com' });

// Find by ID
const user = await User.findById('507f1f77bcf86cd799439011');

// Find with specific fields (projection)
const users = await User.find().select('name email'); // Include only name and email
const users = await User.find().select('-password'); // Exclude password

// Find with sorting
const users = await User.find().sort({ createdAt: -1 }); // Newest first
const users = await User.find().sort({ name: 1 });       // Alphabetical

// Find with limit and skip (pagination)
const users = await User.find()
  .limit(10)    // 10 results per page
  .skip(20)     // Skip first 20 results (page 3)
  .sort({ createdAt: -1 });

// Count documents
const totalUsers = await User.countDocuments();
const activeUsers = await User.countDocuments({ isActive: true });
```

### Update Documents

```typescript
// Update one document (returns updated document)
const user = await User.findByIdAndUpdate(
  '507f1f77bcf86cd799439011',
  { name: 'Updated Name', age: 31 },
  {
    new: true,              // Return updated document
    runValidators: true     // Run schema validators
  }
);

// Update many documents
const result = await User.updateMany(
  { isActive: false },
  { isActive: true }
);

// Update with conditions
const result = await User.updateMany(
  { lastLogin: { $lt: new Date('2023-01-01') } },
  { isActive: false }
);

// Find and update
const user = await User.findOneAndUpdate(
  { email: 'john@example.com' },
  { $inc: { loginCount: 1 }, lastLogin: new Date() },
  { new: true }
);
```

### Delete Documents

```typescript
// Delete by ID
const user = await User.findByIdAndDelete('507f1f77bcf86cd799439011');

// Delete one document
const result = await User.deleteOne({ email: 'john@example.com' });

// Delete many documents
const result = await User.deleteMany({ isActive: false });

// Find and delete
const user = await User.findOneAndDelete({ email: 'john@example.com' });
```

---

## Schema Design

### Basic Schema

```typescript
import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  age?: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Invalid email format']
  },
  age: {
    type: Number,
    min: 0,
    max: 120
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true  // Adds createdAt and updatedAt
});

export default mongoose.model<IUser>('User', userSchema);
```

### Schema Types

```typescript
const exampleSchema = new Schema({
  // String
  name: String,
  description: { type: String, default: '' },

  // Numbers
  age: Number,
  price: { type: Number, min: 0, max: 10000 },

  // Boolean
  isActive: { type: Boolean, default: true },

  // Date
  createdAt: { type: Date, default: Date.now },
  birthDate: Date,

  // Arrays
  tags: [String],                    // Array of strings
  scores: [Number],                  // Array of numbers
  items: [{ name: String, qty: Number }], // Array of objects

  // Objects
  address: {
    street: String,
    city: String,
    zipCode: String
  },

  // Mixed (any type)
  metadata: Schema.Types.Mixed,

  // ObjectId (references)
  author: { type: Schema.Types.ObjectId, ref: 'User' },

  // Enums
  status: {
    type: String,
    enum: ['pending', 'active', 'inactive'],
    default: 'pending'
  }
});
```

### Schema Options

```typescript
const userSchema = new Schema({
  name: String,
  email: String
}, {
  // Schema options
  timestamps: true,           // Add createdAt, updatedAt
  collection: 'users',        // Custom collection name
  versionKey: false,          // Remove __v field
  strict: true,               // Enforce schema (default)
  minimize: true,             // Remove empty objects
  toJSON: { virtuals: true }, // Include virtuals in JSON
  toObject: { virtuals: true } // Include virtuals in objects
});
```

---

## Data Validation

### Built-in Validators

```typescript
const userSchema = new Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [50, 'Name cannot exceed 50 characters'],
    trim: true
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
  },

  age: {
    type: Number,
    min: [0, 'Age cannot be negative'],
    max: [120, 'Age seems invalid']
  },

  password: {
    type: String,
    required: true,
    minlength: 8,
    validate: {
      validator: function(v: string) {
        // Custom validation function
        return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(v);
      },
      message: 'Password must contain at least one lowercase, uppercase, and number'
    }
  }
});
```

### Custom Validators

```typescript
// Synchronous custom validator
const userSchema = new Schema({
  username: {
    type: String,
    validate: {
      validator: function(v: string) {
        return v.length >= 3 && v.length <= 20;
      },
      message: 'Username must be between 3 and 20 characters'
    }
  }
});

// Asynchronous custom validator
const userSchema = new Schema({
  email: {
    type: String,
    validate: {
      validator: async function(v: string) {
        const existingUser = await mongoose.models.User.findOne({ email: v });
        return !existingUser;
      },
      message: 'Email already exists'
    }
  }
});
```

### Validation on Update

```typescript
// Run validators on update operations
await User.findByIdAndUpdate(id, data, {
  runValidators: true,
  context: 'query'  // Required for some validators
});
```

---

## Relationships & Population

### Embedding (Denormalization)

```typescript
// User with embedded posts
const userSchema = new Schema({
  name: String,
  email: String,
  posts: [{
    title: String,
    content: String,
    createdAt: { type: Date, default: Date.now }
  }]
});

// Usage
const user = await User.findById(userId);
user.posts.push({ title: 'New Post', content: 'Content here' });
await user.save();
```

### Referencing (Normalization)

```typescript
// Post schema with user reference
const postSchema = new Schema({
  title: String,
  content: String,
  author: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  tags: [{ type: Schema.Types.ObjectId, ref: 'Tag' }]
});

// User schema
const userSchema = new Schema({
  name: String,
  email: String
});
```

### Population

```typescript
// Populate single reference
const post = await Post.findById(postId).populate('author');

// Populate multiple references
const post = await Post.findById(postId)
  .populate('author', 'name email')  // Select specific fields
  .populate('tags', 'name');

// Populate in array
const posts = await Post.find()
  .populate('author')
  .populate('tags');

// Deep population
const post = await Post.findById(postId)
  .populate({
    path: 'author',
    populate: {
      path: 'profile',
      model: 'Profile'
    }
  });

// Populate with conditions
const posts = await Post.find()
  .populate({
    path: 'author',
    match: { isActive: true },
    select: 'name email'
  });
```

### Virtual Population

```typescript
// Add virtual field to User schema
userSchema.virtual('posts', {
  ref: 'Post',           // Model to populate from
  localField: '_id',     // Field in User model
  foreignField: 'author' // Field in Post model
});

// Enable virtuals in JSON output
userSchema.set('toJSON', { virtuals: true });
userSchema.set('toObject', { virtuals: true });

// Usage
const user = await User.findById(userId).populate('posts');
```

---

## Indexing

Indexes improve query performance.

### Single Field Index

```typescript
// Create index on email field
userSchema.index({ email: 1 }); // 1 for ascending, -1 for descending

// Unique index
userSchema.index({ email: 1 }, { unique: true });

// Sparse index (only index non-null values)
userSchema.index({ lastLogin: -1 }, { sparse: true });
```

### Compound Index

```typescript
// Index on multiple fields
userSchema.index({ email: 1, createdAt: -1 });

// Index for queries that filter by status and sort by createdAt
userSchema.index({ status: 1, createdAt: -1 });
```

### Text Index

```typescript
// Text index for search
userSchema.index({ name: 'text', description: 'text' });

// Search usage
const users = await User.find({
  $text: { $search: 'john' }
});
```

### Index Management

```typescript
// Check indexes
const indexes = await User.collection.getIndexes();

// Create index at runtime
await User.collection.createIndex({ email: 1 });

// Drop index
await User.collection.dropIndex({ email: 1 });

// Rebuild all indexes
await User.collection.reIndex();
```

### Index Best Practices

- ✅ Index fields used in queries
- ✅ Index fields used for sorting
- ✅ Use compound indexes for multiple query conditions
- ✅ Avoid over-indexing (each index uses memory/disk)
- ✅ Monitor slow queries with `explain()`

---

## Aggregation Pipeline

Advanced data processing and analysis.

### Basic Aggregation

```typescript
// Count users by status
const result = await User.aggregate([
  {
    $group: {
      _id: '$status',
      count: { $sum: 1 }
    }
  }
]);

// Average age by status
const result = await User.aggregate([
  {
    $group: {
      _id: '$status',
      averageAge: { $avg: '$age' },
      totalUsers: { $sum: 1 }
    }
  }
]);
```

### Common Pipeline Stages

```typescript
// Match (filter)
{ $match: { status: 'active', age: { $gte: 18 } } }

// Group (aggregate)
{
  $group: {
    _id: '$department',
    totalSalary: { $sum: '$salary' },
    averageAge: { $avg: '$age' },
    count: { $sum: 1 }
  }
}

// Sort
{ $sort: { totalSalary: -1, averageAge: 1 } }

// Project (reshape)
{
  $project: {
    name: 1,
    department: 1,
    salary: 1,
    _id: 0  // Exclude _id
  }
}

// Lookup (join)
{
  $lookup: {
    from: 'departments',
    localField: 'departmentId',
    foreignField: '_id',
    as: 'department'
  }
}

// Unwind (deconstruct array)
{ $unwind: '$tags' }

// Limit and Skip
{ $limit: 10 }
{ $skip: 20 }
```

### Complex Example

```typescript
// Get user statistics with department info
const stats = await User.aggregate([
  // Match active users only
  { $match: { isActive: true } },

  // Join with departments
  {
    $lookup: {
      from: 'departments',
      localField: 'departmentId',
      foreignField: '_id',
      as: 'department'
    }
  },

  // Unwind department array
  { $unwind: '$department' },

  // Group by department
  {
    $group: {
      _id: '$department.name',
      totalUsers: { $sum: 1 },
      averageAge: { $avg: '$age' },
      averageSalary: { $avg: '$salary' },
      users: { $push: '$name' }
    }
  },

  // Sort by total users
  { $sort: { totalUsers: -1 } },

  // Format output
  {
    $project: {
      department: '$_id',
      totalUsers: 1,
      averageAge: { $round: ['$averageAge', 1] },
      averageSalary: { $round: ['$averageSalary', 2] },
      users: 1,
      _id: 0
    }
  }
]);
```

---

## Error Handling

### Connection Errors

```typescript
mongoose.connection.on('error', (error) => {
  console.error('MongoDB connection error:', error);
});

mongoose.connection.on('disconnected', () => {
  console.log('MongoDB disconnected');
});

// Handle connection failures
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI!, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s
      maxPoolSize: 10,
    });
    console.log('Connected to MongoDB');
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error);
    process.exit(1);
  }
};
```

### Validation Errors

```typescript
try {
  const user = new User(req.body);
  await user.save();
} catch (error) {
  if (error.name === 'ValidationError') {
    // Handle validation errors
    const errors = Object.values(error.errors).map(err => err.message);
    return res.status(400).json({ errors });
  }

  if (error.code === 11000) {
    // Handle duplicate key errors
    const field = Object.keys(error.keyValue)[0];
    return res.status(400).json({
      error: `${field} already exists`
    });
  }

  // Handle other errors
  console.error('Database error:', error);
  res.status(500).json({ error: 'Internal server error' });
}
```

### Transaction Errors

```typescript
const session = await mongoose.startSession();

try {
  await session.withTransaction(async () => {
    // Perform multiple operations in transaction
    const user = await User.create([{ name: 'John' }], { session });
    const post = await Post.create([{ title: 'Post', author: user[0]._id }], { session });

    // If any operation fails, all are rolled back
  });

  console.log('Transaction completed successfully');
} catch (error) {
  console.error('Transaction failed:', error);
} finally {
  await session.endSession();
}
```

---

## Best Practices

### 1. Schema Design

- ✅ Use references for frequently changing data
- ✅ Embed data that doesn't change often
- ✅ Keep documents under 16MB
- ✅ Use meaningful field names
- ✅ Add timestamps to track changes

### 2. Indexing

- ✅ Index fields used in queries
- ✅ Index fields used for sorting
- ✅ Use compound indexes for multiple conditions
- ✅ Monitor index usage with `explain()`
- ❌ Don't over-index (affects write performance)

### 3. Data Validation

- ✅ Validate data at schema level
- ✅ Use enums for fixed values
- ✅ Add custom validators for complex logic
- ✅ Sanitize user input
- ✅ Handle validation errors gracefully

### 4. Performance

- ✅ Use `lean()` for read-only operations
- ✅ Limit fields with `select()`
- ✅ Use pagination for large datasets
- ✅ Cache frequently accessed data
- ✅ Monitor slow queries

### 5. Error Handling

- ✅ Handle connection errors
- ✅ Validate data before saving
- ✅ Use transactions for multi-document operations
- ✅ Log errors for debugging
- ✅ Provide meaningful error messages

### 6. Security

- ✅ Never store plain text passwords
- ✅ Use environment variables for connection strings
- ✅ Limit database user permissions
- ✅ Sanitize user input to prevent injection
- ✅ Use HTTPS for data transmission

### 7. Code Organization

```typescript
// models/User.ts
export interface IUser extends Document { /* ... */ }
const userSchema = new Schema<IUser>({ /* ... */ });
export default mongoose.model<IUser>('User', userSchema);

// services/userService.ts
export class UserService {
  static async createUser(data: Partial<IUser>) { /* ... */ }
  static async getUserById(id: string) { /* ... */ }
}

// controllers/userController.ts
export const getUsers = async (req: Request, res: Response) => { /* ... */ };
export const createUser = async (req: Request, res: Response) => { /* ... */ };

// routes/userRoutes.ts
const router = express.Router();
router.get('/', getUsers);
router.post('/', createUser);
export default router;
```

---

## 📖 Additional Resources

- [MongoDB Official Documentation](https://docs.mongodb.com/)
- [Mongoose Documentation](https://mongoosejs.com/docs/)
- [MongoDB University](https://university.mongodb.com/)
- [MongoDB Atlas](https://www.mongodb.com/atlas)

---

**Master MongoDB and build scalable applications! 🚀**
