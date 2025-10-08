import React, { useState } from 'react';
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

function App() {
  const [data, setData] = useState<BoardData>(initialData);
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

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

      return {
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
        setData((prev) => ({
          ...prev,
          columns: {
            ...prev.columns,
            [overContainer]: {
              ...prev.columns[overContainer],
              taskIds: arrayMove(prev.columns[overContainer].taskIds, activeIndex, overIndex),
            },
          },
        }));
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

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Task Handler</h1>
          <p className="text-gray-600">Simple task management with drag and drop</p>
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

              return <Column key={column.id} column={column} tasks={tasks} />;
            })}
          </div>

          <DragOverlay>
            {activeTask ? <TaskComponent task={activeTask} /> : null}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  );
}

export default App;