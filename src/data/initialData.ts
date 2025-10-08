import { BoardData } from '../types';

export const initialData: BoardData = {
  tasks: {
    'task-1': {
      id: 'task-1',
      content: 'Fix critical bug in production',
      priority: 'high',
      createdAt: new Date('2024-01-01'),
    },
    'task-2': {
      id: 'task-2',
      content: 'Build a todo app',
      priority: 'medium',
      createdAt: new Date('2024-01-02'),
    },
    'task-3': {
      id: 'task-3',
      content: 'Study TypeScript',
      priority: 'low',
      createdAt: new Date('2024-01-03'),
    },
    'task-4': {
      id: 'task-4',
      content: 'Update documentation',
      priority: 'low',
      createdAt: new Date('2024-01-04'),
      completedAt: new Date(Date.now() - 25 * 60 * 60 * 1000), // Completed 25 hours ago (expiring soon)
    },
    'task-5': {
      id: 'task-5',
      content: 'Implement user authentication',
      priority: 'high',
      createdAt: new Date('2024-01-05'),
    },
    'task-6': {
      id: 'task-6',
      content: 'Write unit tests',
      priority: 'medium',
      createdAt: new Date('2024-01-06'),
      completedAt: new Date(Date.now() - 12 * 60 * 60 * 1000), // Completed 12 hours ago
    },
  },
  columns: {
    'column-1': {
      id: 'column-1',
      title: 'To Do',
      taskIds: ['task-1', 'task-2', 'task-3'],
    },
    'column-2': {
      id: 'column-2',
      title: 'In Progress',
      taskIds: ['task-5'],
    },
    'column-3': {
      id: 'column-3',
      title: 'Done',
      taskIds: ['task-4', 'task-6'],
    },
  },
  columnOrder: ['column-1', 'column-2', 'column-3'],
};