# Mongoose Model Guide

A comprehensive guide to creating and working with Mongoose models in TypeScript.

## 📚 Table of Contents

1. [What is a Mongoose Model?](#what-is-a-mongoose-model)
2. [Basic Model Structure](#basic-model-structure)
3. [Step-by-Step Model Creation](#step-by-step-model-creation)
4. [Schema Field Options](#schema-field-options)
5. [Schema Options](#schema-options)
6. [Common Model Methods](#common-model-methods)
7. [Examples](#examples)

---

## What is a Mongoose Model?

A **Mongoose Model** is a class that allows you to interact with a MongoDB collection. It provides:
- Structure and validation for your data
- Methods to create, read, update, and delete documents
- TypeScript type safety

**Flow:** Interface → Schema → Model → Database Collection

---

## Basic Model Structure

```typescript
import mongoose, { Document, Schema } from 'mongoose';

// 1. Define TypeScript Interface
export interface IModelName extends Document {
  field1: string;
  field2?: number;  // Optional field
}

// 2. Create Schema
const modelSchema = new Schema<IModelName>({
  field1: { type: String, required: true },
  field2: { type: Number }
});

// 3. Create Model
const ModelName = mongoose.model<IModelName>('ModelName', modelSchema);

// 4. Export
export default ModelName;
```

---

## Step-by-Step Model Creation

### Step 1: Create TypeScript Interface

The interface defines the **TypeScript type** for your documents.

```typescript
export interface ITask extends Document {
  title: string;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

**Why?**
- Provides autocomplete in your IDE
- Catches type errors at compile time
- Documents your data structure

### Step 2: Create Mongoose Schema

The schema defines the **MongoDB structure and validation**.

```typescript
const taskSchema = new Schema<ITask>({
  title: { type: String, required: true },
  completed: { type: Boolean, default: false }
}, { timestamps: true });
```

**Note:** Generic `<ITask>` connects TypeScript interface to Mongoose schema

### Step 3: Create Model

```typescript
const Task = mongoose.model<ITask>('Task', taskSchema);
```

**Model Name Convention:**
- Use singular, PascalCase: `'Task'`
- Mongoose auto-converts to plural collection: `tasks`
- Examples: `'User'` → `users`, `'Product'` → `products`

### Step 4: Export Model

```typescript
export default Task;
```

**Import in other files:**
```typescript
import Task from './models/taskModel.js';
```

---

## Schema Field Options

### Data Types

```typescript
{
  stringField: { type: String },
  numberField: { type: Number },
  booleanField: { type: Boolean },
  dateField: { type: Date },
  arrayField: { type: [String] },           // Array of strings
  objectIdField: { type: Schema.Types.ObjectId, ref: 'User' },  // Reference
  mixedField: { type: Schema.Types.Mixed }  // Any type
}
```

### Common Field Options

| Option | Type | Description | Example |
|--------|------|-------------|---------|
| `type` | Type | Data type | `String`, `Number`, `Boolean` |
| `required` | Boolean/String | Field is mandatory | `true` or `[true, 'Custom error']` |
| `default` | Any/Function | Default value | `false`, `Date.now`, `() => []` |
| `unique` | Boolean | Must be unique | `true` |
| `trim` | Boolean | Remove whitespace (strings) | `true` |
| `lowercase` | Boolean | Convert to lowercase | `true` |
| `uppercase` | Boolean | Convert to uppercase | `true` |
| `min` | Number/Date | Minimum value | `0`, `new Date('2020-01-01')` |
| `max` | Number/Date | Maximum value | `100` |
| `minlength` | Number | Minimum string length | `3` |
| `maxlength` | Number | Maximum string length | `50` |
| `match` | RegExp | Regex pattern | `/^[a-z]+$/` |
| `enum` | Array | Allowed values only | `['pending', 'completed']` |
| `validate` | Function | Custom validation | `(v) => v.length > 0` |

### Field Options Examples

```typescript
const userSchema = new Schema({
  // String with validation
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 20,
    lowercase: true
  },
  
  // Email with pattern validation
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Invalid email format']
  },
  
  // Number with range
  age: {
    type: Number,
    min: [0, 'Age cannot be negative'],
    max: [120, 'Age seems invalid']
  },
  
  // Enum field
  status: {
    type: String,
    enum: ['active', 'inactive', 'banned'],
    default: 'active'
  },
  
  // Array with default
  tags: {
    type: [String],
    default: []
  },
  
  // Reference to another model
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Custom validation
  password: {
    type: String,
    required: true,
    validate: {
      validator: function(v: string) {
        return v.length >= 8;
      },
      message: 'Password must be at least 8 characters'
    }
  }
});
```

---

## Schema Options

Options passed as the second argument to `new Schema()`.

```typescript
const schema = new Schema(
  { /* fields */ },
  { /* options */ }
);
```

### Common Schema Options

| Option | Type | Description | Example |
|--------|------|-------------|---------|
| `timestamps` | Boolean/Object | Auto-add createdAt/updatedAt | `true` or `{ createdAt: 'created', updatedAt: 'modified' }` |
| `collection` | String | Custom collection name | `'my_tasks'` |
| `versionKey` | Boolean/String | Version field (__v) | `false` to disable |
| `strict` | Boolean | Ignore fields not in schema | `true` (default) |
| `minimize` | Boolean | Remove empty objects | `true` (default) |
| `toJSON` | Object | Transform when converting to JSON | `{ virtuals: true }` |
| `toObject` | Object | Transform when converting to object | `{ virtuals: true }` |

### Schema Options Examples

```typescript
const taskSchema = new Schema(
  {
    title: String,
    completed: Boolean
  },
  {
    // Automatically add createdAt and updatedAt
    timestamps: true,
    
    // Custom collection name (default would be 'tasks')
    collection: 'todo_items',
    
    // Disable version key
    versionKey: false,
    
    // Transform output when converting to JSON
    toJSON: {
      virtuals: true,
      transform: function(doc, ret) {
        delete ret.__v;
        return ret;
      }
    }
  }
);
```

---

## Common Model Methods

Once you have a model, you can use these methods:

### Create Operations

```typescript
// Method 1: Using create()
const task = await Task.create({
  title: 'Learn Mongoose',
  completed: false
});

// Method 2: Using new + save()
const task = new Task({
  title: 'Learn Mongoose',
  completed: false
});
await task.save();

// Create multiple documents
const tasks = await Task.create([
  { title: 'Task 1' },
  { title: 'Task 2' }
]);
```

### Read Operations

```typescript
// Find all documents
const allTasks = await Task.find();

// Find with conditions
const completedTasks = await Task.find({ completed: true });

// Find one document
const task = await Task.findOne({ title: 'Learn Mongoose' });

// Find by ID
const task = await Task.findById('507f1f77bcf86cd799439011');

// Find with select (include/exclude fields)
const tasks = await Task.find().select('title completed');
const tasks = await Task.find().select('-__v'); // Exclude __v

// Find with sorting
const tasks = await Task.find().sort({ createdAt: -1 }); // Descending
const tasks = await Task.find().sort({ title: 1 });      // Ascending

// Find with limit and skip (pagination)
const tasks = await Task.find()
  .limit(10)
  .skip(20)
  .sort({ createdAt: -1 });

// Count documents
const count = await Task.countDocuments({ completed: true });
```

### Update Operations

```typescript
// Update by ID (returns updated document)
const task = await Task.findByIdAndUpdate(
  id,
  { completed: true },
  { new: true } // Return updated document
);

// Update one document
const result = await Task.updateOne(
  { title: 'Old Title' },
  { title: 'New Title' }
);

// Update many documents
const result = await Task.updateMany(
  { completed: false },
  { completed: true }
);

// Find and update
const task = await Task.findOneAndUpdate(
  { title: 'Learn Mongoose' },
  { completed: true },
  { new: true, runValidators: true }
);
```

### Delete Operations

```typescript
// Delete by ID
const task = await Task.findByIdAndDelete(id);

// Delete one document
const result = await Task.deleteOne({ title: 'Learn Mongoose' });

// Delete many documents
const result = await Task.deleteMany({ completed: true });

// Find and delete
const task = await Task.findOneAndDelete({ title: 'Learn Mongoose' });
```

### Query Options

```typescript
// Options you can pass to queries
const task = await Task.findByIdAndUpdate(
  id,
  { completed: true },
  {
    new: true,              // Return updated document (default: false)
    runValidators: true,    // Run schema validators (default: false)
    upsert: true,           // Create if doesn't exist (default: false)
    select: 'title',        // Select specific fields
    lean: true              // Return plain JS object instead of Mongoose doc
  }
);
```

---

## Examples

### Example 1: Simple Task Model

```typescript
import mongoose, { Document, Schema } from 'mongoose';

export interface ITask extends Document {
  title: string;
  completed: boolean;
}

const taskSchema = new Schema<ITask>({
  title: { type: String, required: true },
  completed: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model<ITask>('Task', taskSchema);
```

**Usage:**
```typescript
import Task from './models/taskModel.js';

// Create
const task = await Task.create({ title: 'Buy groceries' });

// Read
const tasks = await Task.find({ completed: false });

// Update
await Task.findByIdAndUpdate(task._id, { completed: true });

// Delete
await Task.findByIdAndDelete(task._id);
```

### Example 2: User Model with Validation

```typescript
import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  username: string;
  email: string;
  age?: number;
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>({
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 20
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Invalid email']
  },
  age: {
    type: Number,
    min: 0,
    max: 120
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  }
}, { timestamps: true });

export default mongoose.model<IUser>('User', userSchema);
```

### Example 3: Blog Post with References

```typescript
import mongoose, { Document, Schema } from 'mongoose';

export interface IBlogPost extends Document {
  title: string;
  content: string;
  author: mongoose.Types.ObjectId;
  tags: string[];
  published: boolean;
  views: number;
}

const blogPostSchema = new Schema<IBlogPost>({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  content: {
    type: String,
    required: true
  },
  author: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  tags: {
    type: [String],
    default: []
  },
  published: {
    type: Boolean,
    default: false
  },
  views: {
    type: Number,
    default: 0,
    min: 0
  }
}, { timestamps: true });

export default mongoose.model<IBlogPost>('BlogPost', blogPostSchema);
```

**Usage with populate:**
```typescript
// Get blog post with author details
const post = await BlogPost.findById(id).populate('author', 'username email');
```

---

## 🎯 Best Practices

1. **Always use TypeScript interfaces** for type safety
2. **Use timestamps: true** for automatic date tracking
3. **Add validation** at the schema level
4. **Use enums** for fields with fixed values
5. **Index frequently queried fields** for performance
6. **Use references (ObjectId)** for relationships
7. **Validate at schema level**, not in application code
8. **Use lean()** for read-only operations (better performance)
9. **Handle errors** properly in try-catch blocks
10. **Use select()** to exclude sensitive fields (like passwords)

---

## 📖 Additional Resources

- [Mongoose Documentation](https://mongoosejs.com/docs/guide.html)
- [Schema Types](https://mongoosejs.com/docs/schematypes.html)
- [Validation](https://mongoosejs.com/docs/validation.html)
- [Queries](https://mongoosejs.com/docs/queries.html)

---

**Happy Modeling! 🚀**
