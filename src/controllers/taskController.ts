import type { Request, Response } from 'express';
import Task from '../models/taskModel.js';

export const getTasks = async (_req: Request, res: Response): Promise<void> => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 }); // -1 means newest first
    console.log('Fetched Tasks:', tasks);
    res.status(200).json(tasks);
  } catch (error: any) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

export const createTask = async (req: Request, res: Response): Promise<void> => {
  try {
    // 1. Destructure data from the request body
    const { title, description } = req.body;

    // 2. Validation
    if (!title) {
      res.status(400).json({ message: 'Title is required' });
      return; 
    }

    // 3. Create Task in DB
    const newTask = await Task.create({
      title,
      description,
      completed: false
    });

    // 4. Send back the created task (Standard REST practice)
    res.status(201).json(newTask);
  } catch (error: any) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

export const updateTask = async (req: Request, res: Response): Promise<void> => {
  // Implementation for updating a task will go here
  const { title, description, completed, id } = req.body;
    try {
        const updatedTask = await Task.findByIdAndUpdate(
            id,
            { title, description, completed },
            { new: true } // Return the updated document
        );

        if (!updatedTask) {
            res.status(404).json({ message: 'Task not found' });
            return;
        }

        res.status(200).json(updatedTask);
    } catch (error: any) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

export const deleteTask = async (req: Request, res: Response): Promise<void> => {
  // Implementation for deleting a task will go here
  const { id } = req.params;
  try {
    const deletedTask = await Task.findByIdAndDelete(id);

    if (!deletedTask) {
      res.status(404).json({ message: 'Task not found' });
      return;
    }
    res.status(200).json({ message: 'Task deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
}