import { BoardData, Task } from '../types';

const STORAGE_KEY = 'task-handler-data';
const CLEANUP_INTERVAL = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
const TASK_EXPIRY_TIME = 48 * 60 * 60 * 1000; // 48 hours in milliseconds

// Save data to localStorage
export const saveToStorage = (data: BoardData): void => {
  try {
    const serializedData = {
      ...data,
      tasks: Object.fromEntries(
        Object.entries(data.tasks).map(([id, task]) => [
          id,
          {
            ...task,
            createdAt: task.createdAt.toISOString(),
            completedAt: task.completedAt?.toISOString(),
          },
        ])
      ),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(serializedData));
  } catch (error) {
    console.error('Failed to save data to localStorage:', error);
  }
};

// Load data from localStorage
export const loadFromStorage = (): BoardData | null => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;

    const data = JSON.parse(stored);
    
    // Convert date strings back to Date objects
    const tasks = Object.fromEntries(
      Object.entries(data.tasks).map(([id, task]: [string, any]) => [
        id,
        {
          ...task,
          createdAt: new Date(task.createdAt),
          completedAt: task.completedAt ? new Date(task.completedAt) : undefined,
        },
      ])
    );

    return {
      ...data,
      tasks,
    };
  } catch (error) {
    console.error('Failed to load data from localStorage:', error);
    return null;
  }
};

// Clean up expired completed tasks
export const cleanupExpiredTasks = (data: BoardData): BoardData => {
  const now = new Date().getTime();
  const doneColumnId = 'column-3'; // Assuming 'Done' column is column-3
  
  // Find tasks that have been completed for more than 48 hours
  const expiredTaskIds = data.columns[doneColumnId]?.taskIds.filter(taskId => {
    const task = data.tasks[taskId];
    if (!task.completedAt) return false;
    
    const timeSinceCompletion = now - task.completedAt.getTime();
    return timeSinceCompletion > TASK_EXPIRY_TIME;
  }) || [];

  if (expiredTaskIds.length === 0) {
    return data;
  }

  // Remove expired tasks from tasks object
  const updatedTasks = { ...data.tasks };
  expiredTaskIds.forEach(taskId => {
    delete updatedTasks[taskId];
  });

  // Remove expired tasks from done column
  const updatedDoneColumn = {
    ...data.columns[doneColumnId],
    taskIds: data.columns[doneColumnId].taskIds.filter(
      taskId => !expiredTaskIds.includes(taskId)
    ),
  };

  const updatedData = {
    ...data,
    tasks: updatedTasks,
    columns: {
      ...data.columns,
      [doneColumnId]: updatedDoneColumn,
    },
  };

  console.log(`Cleaned up ${expiredTaskIds.length} expired tasks`);
  return updatedData;
};

// Mark task as completed when moved to done column
export const markTaskAsCompleted = (data: BoardData, taskId: string, targetColumnId: string): BoardData => {
  const doneColumnId = 'column-3'; // Assuming 'Done' column is column-3
  
  if (targetColumnId === doneColumnId) {
    const updatedTask = {
      ...data.tasks[taskId],
      completedAt: new Date(),
    };

    return {
      ...data,
      tasks: {
        ...data.tasks,
        [taskId]: updatedTask,
      },
    };
  }

  // If moving away from done column, remove completedAt
  if (data.tasks[taskId].completedAt) {
    const updatedTask = {
      ...data.tasks[taskId],
    };
    delete updatedTask.completedAt;

    return {
      ...data,
      tasks: {
        ...data.tasks,
        [taskId]: updatedTask,
      },
    };
  }

  return data;
};

// Initialize cleanup interval
export const initializeCleanupInterval = (updateData: (data: BoardData) => void): () => void => {
  const intervalId = setInterval(() => {
    const currentData = loadFromStorage();
    if (currentData) {
      const cleanedData = cleanupExpiredTasks(currentData);
      if (cleanedData !== currentData) {
        saveToStorage(cleanedData);
        updateData(cleanedData);
      }
    }
  }, CLEANUP_INTERVAL);

  // Return cleanup function
  return () => clearInterval(intervalId);
};