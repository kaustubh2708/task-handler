import { BoardData } from '../types';

export const initialData: BoardData = {
  tasks: {
    'task-1': {
      id: 'task-1',
      content: 'Learn React basics',
      priority: 'medium',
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
      priority: 'medium',
      createdAt: new Date('2024-01-03'),
    },
  },
  columns: {
    'column-1': {
      id: 'column-1',
      title: 'To Do',
      taskIds: ['task-1', 'task-2'],
    },
    'column-2': {
      id: 'column-2',
      title: 'In Progress',
      taskIds: ['task-3'],
    },
    'column-3': {
      id: 'column-3',
      title: 'Done',
      taskIds: [],
    },
  },
  columnOrder: ['column-1', 'column-2', 'column-3'],
};