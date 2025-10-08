import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Column as ColumnType, Task as TaskType } from '../types';
import Task from './Task';

interface ColumnProps {
  column: ColumnType;
  tasks: TaskType[];
  onRemoveTask: (taskId: string) => void;
}

const Column: React.FC<ColumnProps> = ({ column, tasks, onRemoveTask }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
  });

  return (
    <div className="flex-1 bg-gray-100 rounded-lg p-4 min-h-[500px]">
      <h3 className="font-semibold text-gray-700 mb-4 text-center">
        {column.title} ({tasks.length})
      </h3>
      <div
        ref={setNodeRef}
        className={`min-h-[400px] transition-colors ${
          isOver ? 'bg-gray-200' : ''
        }`}
      >
        <SortableContext items={tasks.map(task => task.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <Task key={task.id} task={task} onRemove={onRemoveTask} />
          ))}
        </SortableContext>
      </div>
    </div>
  );
};

export default Column;