# Node.js Fundamentals

A practical guide to Node.js core concepts for backend development.

## 📚 Table of Contents

1. [What is Node.js?](#what-is-nodejs)
2. [Modules and ES Modules](#modules-and-es-modules)
3. [File System Operations](#file-system-operations)
4. [Environment Variables](#environment-variables)
5. [Error Handling](#error-handling)
6. [Process Management](#process-management)
7. [Events and EventEmitter](#events-and-eventemitter)
8. [Streams](#streams)
9. [Common Patterns](#common-patterns)

---

## What is Node.js?

**Node.js** is a JavaScript runtime built on Chrome's V8 JavaScript engine. It allows you to run JavaScript on the server side.

### Key Features:
- **Non-blocking I/O** - Handles multiple operations simultaneously
- **Event-driven** - Uses events to handle asynchronous operations
- **Single-threaded** - Uses a single thread with event loop
- **NPM** - Largest package ecosystem

### Why Node.js for Backend?
- Same language for frontend and backend
- Fast performance with V8 engine
- Great for real-time applications
- Massive ecosystem of packages

---

## Modules and ES Modules

Node.js supports both CommonJS and ES modules. Modern projects use ES modules.

### ES Module Syntax

```javascript
// Exporting
export const myFunction = () => { /* ... */ };
export default myClass;

// Importing
import myFunction from './myModule.js';
import { myFunction } from './myModule.js';
import * as myModule from './myModule.js';
```

### CommonJS (Legacy)

```javascript
// Exporting
module.exports = myFunction;
module.exports.myFunction = myFunction;

// Importing
const myFunction = require('./myModule');
```

### Important Notes:
- ES modules require `.js` extensions in imports (even for `.ts` files)
- Use `"type": "module"` in `package.json` for ES modules
- `__dirname` and `__filename` are not available in ES modules

---

## File System Operations

Node.js provides the `fs` module for file operations.

```javascript
import fs from 'fs/promises'; // Promise-based API
import fsSync from 'fs';       // Synchronous API
```

### Reading Files

```javascript
// Async/await (recommended)
try {
  const data = await fs.readFile('file.txt', 'utf8');
  console.log(data);
} catch (error) {
  console.error('Error reading file:', error);
}

// Callback style
fs.readFile('file.txt', 'utf8', (err, data) => {
  if (err) {
    console.error('Error reading file:', err);
    return;
  }
  console.log(data);
});
```

### Writing Files

```javascript
// Write new file
await fs.writeFile('file.txt', 'Hello World');

// Append to existing file
await fs.appendFile('file.txt', '\nAppended text');

// Write JSON
const data = { name: 'John', age: 30 };
await fs.writeFile('data.json', JSON.stringify(data, null, 2));
```

### File Operations

```javascript
// Check if file exists
try {
  await fs.access('file.txt');
  console.log('File exists');
} catch {
  console.log('File does not exist');
}

// Delete file
await fs.unlink('file.txt');

// Create directory
await fs.mkdir('new-folder');

// Read directory
const files = await fs.readdir('some-folder');
console.log('Files:', files);

// Get file stats
const stats = await fs.stat('file.txt');
console.log('Size:', stats.size);
console.log('Modified:', stats.mtime);
console.log('Is directory:', stats.isDirectory());
```

---

## Environment Variables

Environment variables store configuration data.

### Using dotenv

```javascript
import dotenv from 'dotenv';

// Load .env file
dotenv.config();

// Access variables
const port = process.env.PORT || 3000;
const dbUrl = process.env.DATABASE_URL;

console.log('Port:', port);
console.log('DB URL:', dbUrl);
```

### .env File Example

```env
# Server configuration
PORT=5000
NODE_ENV=development

# Database
DATABASE_URL=mongodb://localhost:27017/myapp
DB_PASSWORD=mysecretpassword

# API Keys
JWT_SECRET=your-jwt-secret-here
STRIPE_KEY=sk_test_...
```

### Best Practices:
- Never commit `.env` files to version control
- Use `.env.example` as a template
- URL-encode special characters in passwords
- Use different values for development/production

---

## Error Handling

Proper error handling is crucial in Node.js applications.

### Try-Catch with Async/Await

```javascript
async function readUserData(userId) {
  try {
    const user = await getUserFromDatabase(userId);
    const data = await processUserData(user);
    return data;
  } catch (error) {
    console.error('Error processing user data:', error);
    throw new Error('Failed to process user data');
  }
}
```

### Error Types

```javascript
// Custom error class
class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
  }
}

// Throwing errors
throw new ValidationError('Email is required', 'email');
throw new Error('Database connection failed');
```

### Global Error Handlers

```javascript
// Unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  // Application-specific logging
  process.exit(1);
});

// Uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  // Clean up and exit
  process.exit(1);
});
```

---

## Process Management

Node.js provides access to process information and control.

### Process Information

```javascript
// Current working directory
console.log('CWD:', process.cwd());

// Environment variables
console.log('Node version:', process.version);
console.log('Platform:', process.platform);
console.log('PID:', process.pid);

// Command line arguments
console.log('Arguments:', process.argv);
// process.argv[0] = node executable
// process.argv[1] = script file
// process.argv[2+] = user arguments
```

### Process Control

```javascript
// Exit the process
process.exit(0); // Success
process.exit(1); // Error

// Handle signals
process.on('SIGINT', () => {
  console.log('Received SIGINT, shutting down gracefully...');
  // Clean up resources
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('Received SIGTERM, shutting down...');
  process.exit(0);
});
```

### Memory Usage

```javascript
const memUsage = process.memoryUsage();
console.log('RSS:', memUsage.rss);           // Resident Set Size
console.log('Heap Used:', memUsage.heapUsed); // Heap memory used
console.log('Heap Total:', memUsage.heapTotal); // Total heap size
console.log('External:', memUsage.external);   // C++ objects bound to JS
```

---

## Events and EventEmitter

Node.js uses an event-driven architecture.

```javascript
import { EventEmitter } from 'events';

class MyEmitter extends EventEmitter {}

const myEmitter = new MyEmitter();

// Listen for events
myEmitter.on('event', (data) => {
  console.log('Event received:', data);
});

// Emit events
myEmitter.emit('event', { message: 'Hello World' });

// One-time listener
myEmitter.once('init', () => {
  console.log('This will only run once');
});

// Remove listeners
const listener = (data) => console.log(data);
myEmitter.on('event', listener);
myEmitter.off('event', listener); // Remove specific listener
myEmitter.removeAllListeners('event'); // Remove all listeners
```

### Custom Event Emitter Example

```javascript
class Database extends EventEmitter {
  async connect() {
    try {
      // Simulate connection
      await new Promise(resolve => setTimeout(resolve, 1000));
      this.emit('connected', { status: 'success' });
    } catch (error) {
      this.emit('error', error);
    }
  }
}

const db = new Database();

db.on('connected', (data) => {
  console.log('Database connected:', data);
});

db.on('error', (error) => {
  console.error('Database connection failed:', error);
});

db.connect();
```

---

## Streams

Streams handle data flow in chunks, useful for large files or real-time data.

### Types of Streams

```javascript
// Readable streams - for reading data
// Writable streams - for writing data
// Duplex streams - both read and write
// Transform streams - modify data as it passes through
```

### Reading Files with Streams

```javascript
import fs from 'fs';

const readStream = fs.createReadStream('large-file.txt', {
  encoding: 'utf8',
  highWaterMark: 1024 // Chunk size
});

readStream.on('data', (chunk) => {
  console.log('Received chunk:', chunk.length, 'bytes');
});

readStream.on('end', () => {
  console.log('Finished reading file');
});

readStream.on('error', (error) => {
  console.error('Error reading file:', error);
});
```

### Writing Files with Streams

```javascript
const writeStream = fs.createWriteStream('output.txt');

writeStream.write('Hello ');
writeStream.write('World!');
writeStream.end(); // Close the stream

writeStream.on('finish', () => {
  console.log('Finished writing file');
});

writeStream.on('error', (error) => {
  console.error('Error writing file:', error);
});
```

### Piping Streams

```javascript
// Copy file using pipes
const readStream = fs.createReadStream('input.txt');
const writeStream = fs.createWriteStream('output.txt');

readStream.pipe(writeStream);

writeStream.on('finish', () => {
  console.log('File copied successfully');
});
```

### Transform Streams

```javascript
import { Transform } from 'stream';

const upperCaseTransform = new Transform({
  transform(chunk, encoding, callback) {
    // Convert chunk to uppercase
    const upperChunk = chunk.toString().toUpperCase();
    this.push(upperChunk);
    callback();
  }
});

// Use transform stream
readStream.pipe(upperCaseTransform).pipe(writeStream);
```

---

## Common Patterns

### Callback Pattern

```javascript
function doSomethingAsync(callback) {
  setTimeout(() => {
    const result = 'Done!';
    callback(null, result); // (error, result)
  }, 1000);
}

// Usage
doSomethingAsync((error, result) => {
  if (error) {
    console.error('Error:', error);
    return;
  }
  console.log('Result:', result);
});
```

### Promise Pattern

```javascript
function doSomethingAsync() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const success = Math.random() > 0.5;
      if (success) {
        resolve('Success!');
      } else {
        reject(new Error('Failed!'));
      }
    }, 1000);
  });
}

// Usage
doSomethingAsync()
  .then(result => console.log('Result:', result))
  .catch(error => console.error('Error:', error));
```

### Async/Await Pattern (Recommended)

```javascript
async function main() {
  try {
    const result = await doSomethingAsync();
    console.log('Result:', result);
  } catch (error) {
    console.error('Error:', error);
  }
}

main();
```

### Middleware Pattern

```javascript
function logger(req, res, next) {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next(); // Call next middleware
}

function auth(req, res, next) {
  if (req.headers.authorization) {
    next();
  } else {
    res.status(401).json({ error: 'Unauthorized' });
  }
}

// Usage
app.use(logger);
app.use(auth);
```

---

## 📖 Additional Resources

- [Node.js Official Documentation](https://nodejs.org/docs/)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)
- [Node.js Event Loop](https://nodejs.org/en/docs/guides/event-loop-timers-and-nexttick/)

---

**Keep building amazing Node.js applications! 🚀**
