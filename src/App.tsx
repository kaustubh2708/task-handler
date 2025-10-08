import React, { useState, useEffect, useCallback } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { BoardData, Task } from './types';
import { initialData } from './data/initialData';
import Column from './components/Column';
import AddTaskForm from './components/AddTaskForm';
import TaskComponent from './components/Task';
import { 
  saveToStorage, 
  loadFromStorage, 
  cleanupExpiredTasks, 
  markTaskAsCompleted,
  initializeCleanupInterval 
} from './utils/storage';

function App() {
  const [data, setData] = useState<BoardData>(() => {
    // Load from localStorage on initial render, fallback to initialData
    const storedData = loadFromStorage();
    if (storedData) {
      // Clean up expired tasks on app load
      return cleanupExpiredTasks(storedData);
    }
    return initialData;
  });
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  // Update data and save to localStorage
  const updateData = useCallback((newData: BoardData) => {
    setData(newData);
    saveToStorage(newData);
  }, []);

  // Initialize cleanup interval on component mount
  useEffect(() => {
    const cleanup = initializeCleanupInterval(updateData);
    return cleanup; // Cleanup interval on unmount
  }, [updateData]);

  // Save to localStorage whenever data changes
  useEffect(() => {
    saveToStorage(data);
  }, [data]);

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = data.tasks[active.id as string];
    setActiveTask(task);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // Find the containers
    const activeContainer = findContainer(activeId);
    const overContainer = findContainer(overId) || overId;

    if (!activeContainer || !overContainer || activeContainer === overContainer) {
      return;
    }

    setData((prev) => {
      const activeItems = prev.columns[activeContainer].taskIds;
      const overItems = prev.columns[overContainer].taskIds;

      // Find the indexes for the items
      const activeIndex = activeItems.indexOf(activeId);
      const overIndex = overItems.indexOf(overId);

      let newIndex: number;
      if (overId in prev.columns) {
        // We're at the root droppable of a container
        newIndex = overItems.length + 1;
      } else {
        const isBelowOverItem = over && overIndex < overItems.length - 1;
        const modifier = isBelowOverItem ? 1 : 0;
        newIndex = overIndex >= 0 ? overIndex + modifier : overItems.length + 1;
      }

      let updatedData = {
        ...prev,
        columns: {
          ...prev.columns,
          [activeContainer]: {
            ...prev.columns[activeContainer],
            taskIds: activeItems.filter((item) => item !== activeId),
          },
          [overContainer]: {
            ...prev.columns[overContainer],
            taskIds: [
              ...overItems.slice(0, newIndex),
              activeId,
              ...overItems.slice(newIndex, overItems.length),
            ],
          },
        },
      };

      // Mark task as completed/uncompleted based on target column
      updatedData = markTaskAsCompleted(updatedData, activeId, overContainer);

      return updatedData;
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) {
      setActiveTask(null);
      return;
    }

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeContainer = findContainer(activeId);
    const overContainer = findContainer(overId) || overId;

    if (!activeContainer || !overContainer) {
      setActiveTask(null);
      return;
    }

    if (activeContainer === overContainer) {
      const activeIndex = data.columns[activeContainer].taskIds.indexOf(activeId);
      const overIndex = data.columns[overContainer].taskIds.indexOf(overId);

      if (activeIndex !== overIndex) {
        setData((prev) => {
          let updatedData = {
            ...prev,
            columns: {
              ...prev.columns,
              [overContainer]: {
                ...prev.columns[overContainer],
                taskIds: arrayMove(prev.columns[overContainer].taskIds, activeIndex, overIndex),
              },
            },
          };

          // Mark task as completed/uncompleted based on target column
          updatedData = markTaskAsCompleted(updatedData, activeId, overContainer);

          return updatedData;
        });
      }
    }

    setActiveTask(null);
  };

  const findContainer = (id: string) => {
    if (id in data.columns) {
      return id;
    }

    return Object.keys(data.columns).find((key) =>
      data.columns[key].taskIds.includes(id)
    );
  };

  const addTask = (taskData: Omit<Task, 'id' | 'createdAt'>) => {
    const newTaskId = `task-${Date.now()}`;
    const newTask: Task = {
      id: newTaskId,
      ...taskData,
      createdAt: new Date(),
    };

    const todoColumn = data.columns['column-1'];
    const newTodoColumn = {
      ...todoColumn,
      taskIds: [...todoColumn.taskIds, newTaskId],
    };

    setData({
      ...data,
      tasks: {
        ...data.tasks,
        [newTaskId]: newTask,
      },
      columns: {
        ...data.columns,
        [todoColumn.id]: newTodoColumn,
      },
    });
  };

  const removeTask = (taskId: string) => {
    // Find which column contains the task
    const columnId = Object.keys(data.columns).find(colId =>
      data.columns[colId].taskIds.includes(taskId)
    );

    if (!columnId) return;

    // Remove task from tasks object
    const updatedTasks = { ...data.tasks };
    delete updatedTasks[taskId];

    // Remove task from column
    const updatedColumn = {
      ...data.columns[columnId],
      taskIds: data.columns[columnId].taskIds.filter(id => id !== taskId),
    };

    setData({
      ...data,
      tasks: updatedTasks,
      columns: {
        ...data.columns,
        [columnId]: updatedColumn,
      },
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Task Handler</h1>
          <p className="text-gray-600">Simple task management with drag and drop</p>
          
          {/* Task Statistics and Cleanup */}
          <div className="mt-4 flex justify-center items-center gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-4">
              <span>Total Tasks: {Object.keys(data.tasks).length}</span>
              <span>Completed: {data.columns['column-3']?.taskIds.length || 0}</span>
              <span>
                Expiring Soon: {
                  data.columns['column-3']?.taskIds.filter(taskId => {
                    const task = data.tasks[taskId];
                    if (!task.completedAt) return false;
                    const timeSinceCompletion = Date.now() - task.completedAt.getTime();
                    const hoursLeft = (48 * 60 * 60 * 1000 - timeSinceCompletion) / (60 * 60 * 1000);
                    return hoursLeft <= 24 && hoursLeft > 0;
                  }).length || 0
                }
              </span>
            </div>
            <button
              onClick={() => {
                const cleanedData = cleanupExpiredTasks(data);
                if (cleanedData !== data) {
                  updateData(cleanedData);
                }
              }}
              className="px-3 py-1 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors text-xs"
            >
              Clean Expired Tasks
            </button>
          </div>
        </header>

        <div className="mb-6">
          <AddTaskForm onAddTask={addTask} />
        </div>

        <DndContext
          sensors={sensors}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-6">
            {data.columnOrder.map((columnId) => {
              const column = data.columns[columnId];
              const tasks = column.taskIds.map((taskId) => data.tasks[taskId]);

              return <Column key={column.id} column={column} tasks={tasks} onRemoveTask={removeTask} />;
            })}
          </div>

          <DragOverlay>
            {activeTask ? <TaskComponent task={activeTask} onRemove={() => {}} /> : null}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  );
}

export default App;