# TaskMaster Backend

A MERN stack backend application built with **TypeScript**, **Express**, and **MongoDB**.

## 🚀 Tech Stack

- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **TypeScript** - Type-safe JavaScript
- **tsx** - TypeScript execution engine with watch mode

## 📋 Prerequisites

- Node.js (v20.19.0 or higher recommended)
- MongoDB Atlas account or local MongoDB installation
- npm or yarn package manager

## 🛠️ Project Setup

### 1. Clone & Install Dependencies

```bash
# Install dependencies
npm install
```

### 2. Environment Variables

Create a `.env` file in the root directory:

```env
PORT=5000
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/?appName=YourAppName
```

**Important:** 
- Never commit `.env` to version control
- Special characters in passwords must be URL-encoded (e.g., `@` becomes `%40`)
- Use `.env.example` as a template

### 3. TypeScript Configuration

This project uses **modern TypeScript** with strict settings:

- **ES Modules** (`"type": "module"` in package.json)
- **Strict type checking** for better code quality
- **Explicit file extensions** (`.js`) required in imports
- **Separate type imports** (`import type`) for better tree-shaking

#### Key TypeScript Settings:
```json
{
  "module": "nodenext",           // Modern ES modules
  "verbatimModuleSyntax": true,   // Separate type imports
  "strict": true,                 // Strict type checking
  "types": ["node"]               // Node.js type definitions
}
```

## 🏃 Running the Application

### Development Mode (with auto-reload)
```bash
npm run dev
```
Uses `tsx watch` to automatically restart the server when files change.

### Build for Production
```bash
npm run build
```
Compiles TypeScript to JavaScript in the `dist/` folder.

### Production Mode
```bash
npm start
```
Runs the compiled JavaScript from `dist/server.js`.

### 📁 Project Structure
```
taskmaster-backend/
├── src/
│   ├── config/
│   │   └── db.ts           # MongoDB connection configuration
│   ├── models/
│   │   └── taskModel.ts    # Task model definition
│   └── server.ts           # Main server entry point
├── docs/
│   ├── NODE_JS.md              # Node.js fundamentals guide
│   ├── EXPRESS_JS.md           # Express.js comprehensive guide
│   ├── MONGODB_GUIDE.md        # MongoDB & Mongoose guide
│   ├── ES_MODULES.md           # ES modules in TypeScript guide
│   ├── REST_API_ROUTING.md     # REST API routing conventions
│   └── MONGOOSE_MODELS.md      # Mongoose models guide
├── dist/                   # Compiled JavaScript (generated)
├── .env                    # Environment variables (not in git)
├── .env.example            # Environment template (commit this)
├── .gitignore              # Git ignore rules
├── package.json            # Project dependencies & scripts
├── tsconfig.json           # TypeScript configuration
└── README.md               # This file
```
├── node_modules/           # Dependencies (not in git)
├── .env                    # Environment variables (not in git)
├── .env.example            # Environment template (commit this)
├── .gitignore              # Git ignore rules
├── package.json            # Project dependencies & scripts
├── tsconfig.json           # TypeScript configuration
└── README.md               # This file
```

## 🔒 Security Best Practices

### Environment Variables
- ✅ Store sensitive data in `.env`
- ✅ Add `.env` to `.gitignore`
- ✅ Use `.env.example` as a template
- ✅ URL-encode special characters in connection strings
- ❌ Never hardcode credentials in source code

### MongoDB Security
- Use strong passwords with URL encoding
- Enable IP whitelist in MongoDB Atlas
- Use different credentials for dev/prod
- Rotate passwords regularly

## 📝 Code Style & Conventions

### Imports
```typescript
// Runtime imports (actual code)
import express from 'express';
import connectDB from './config/db.js';  // Note: .js extension required

// Type-only imports (removed at compile time)
import type { Application, Request, Response } from 'express';
```

### File Extensions
- Use `.ts` for source files
- Import local files with `.js` extension (TypeScript resolves to `.ts`)
- This is required for ES modules with `"module": "nodenext"`

### Type Safety
```typescript
// ✅ Good - Check for undefined
if (!process.env.MONGO_URI) {
  throw new Error('MONGO_URI is not defined');
}
const uri = process.env.MONGO_URI; // TypeScript knows it's a string

// ❌ Avoid - Type assertion bypasses safety
const uri = process.env.MONGO_URI as string;
```

## 🐛 Common Issues & Solutions

### Issue: `ERR_UNKNOWN_FILE_EXTENSION`
**Solution:** Make sure you're using `tsx` instead of `node` or `ts-node` for development:
```json
"dev": "tsx watch src/server.ts"
```

### Issue: MongoDB Connection Error (ENOTFOUND)
**Solution:** URL-encode special characters in your password:
- `@` → `%40`
- `#` → `%23`
- `$` → `%24`

### Issue: TypeScript Import Errors
**Solution:** 
1. Use `.js` extension for relative imports
2. Separate type imports with `import type`
3. Ensure `"type": "module"` is in package.json

### Issue: `process is not defined`
**Solution:** Add `"types": ["node"]` to `tsconfig.json` compilerOptions

## 📚 Scripts Reference

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with auto-reload |
| `npm run build` | Compile TypeScript to JavaScript |
| `npm start` | Run production server |

## 📖 Documentation

Complete guides for learning backend development:

### 📚 Core Technologies
- **[Node.js Fundamentals](docs/NODE_JS.md)** - Core Node.js concepts, modules, file system, environment variables, error handling, streams, and common patterns
- **[Express.js Guide](docs/EXPRESS_JS.md)** - Routing, middleware, request/response handling, error handling, static files, template engines, API development, and security
- **[MongoDB & Mongoose Guide](docs/MONGODB_GUIDE.md)** - Database setup, CRUD operations, schema design, validation, relationships, indexing, aggregation, and best practices

### 🏗️ Application Architecture
- **[ES Modules in TypeScript](docs/ES_MODULES.md)** - Understanding .js extensions in imports, module resolution, and ES modules configuration
- **[REST API Routing Conventions](docs/REST_API_ROUTING.md)** - How to structure API endpoints, HTTP methods, and routing patterns
- **[Controllers in Express.js](docs/CONTROLLERS.md)** - Understanding the controller layer, request/response handling, validation, and best practices
- **[Mongoose Models Guide](docs/MONGOOSE_MODELS.md)** - Learn how to create and work with Mongoose models, schema field options, validation rules, and practical examples

## �🔄 Development Workflow

1. **Start development server:**
   ```bash
   npm run dev
   ```

2. **Make changes** to TypeScript files in `src/`

3. **Server auto-reloads** when you save files

4. **Before deployment:**
   ```bash
   npm run build
   npm start
   ```

## 🤝 Contributing

1. Create a feature branch
2. Follow the existing code style
3. Test your changes
4. Submit a pull request

## 📄 License

ISC

---

**Built with ❤️ using TypeScript and the MERN Stack**
