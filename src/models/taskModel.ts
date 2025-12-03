/**
 * Task Model
 * See docs/MONGOOSE_MODELS.md for detailed documentation
 */

import mongoose, { Document, Schema } from 'mongoose';

// TypeScript interface for type safety
export interface ITask extends Document {
  title: string;
  description?: string;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Mongoose schema defines structure and validation
const taskSchema = new Schema<ITask>(
  {
    title: { type: String, required: true },
    description: { type: String },
    completed: { type: Boolean, default: false }
  },
  { timestamps: true } // Auto-adds createdAt and updatedAt
);

// Create and export model
const Task = mongoose.model<ITask>('Task', taskSchema);

export default Task;