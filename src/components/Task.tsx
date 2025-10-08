import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Task as TaskType } from '../types';
import { Flag, X } from 'lucide-react';

interface TaskProps {
    task: TaskType;
    onRemove: (taskId: string) => void;
}

const Task: React.FC<TaskProps> = ({ task, onRemove }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: task.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    // Priority border colors
    const priorityBorderColors = {
        high: 'border-l-red-500',
        medium: 'border-l-yellow-500',
        low: 'border-l-green-500',
    };

    // Priority text colors for the badge
    const priorityTextColors = {
        high: 'text-red-700 bg-red-50',
        medium: 'text-yellow-700 bg-yellow-50',
        low: 'text-green-700 bg-green-50',
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            className={`p-3 mb-2 bg-white rounded-md shadow-sm border border-gray-200 border-l-4 ${priorityBorderColors[task.priority]} cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow ${isDragging ? 'opacity-50' : ''
                }`}
        >
            <div className="flex items-start justify-between mb-2">
                <p className="text-sm text-gray-800 flex-1 mr-2">{task.content}</p>
                <div className="flex items-center gap-2">
                    <div className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${priorityTextColors[task.priority]}`}>
                        <Flag className="w-3 h-3" />
                        {task.priority}
                    </div>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onRemove(task.id);
                        }}
                        className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                        title="Remove task"
                    >
                        <X className="w-3 h-3" />
                    </button>
                </div>
            </div>
            <div className="text-xs text-gray-500 space-y-1">
                <div>Created: {task.createdAt.toLocaleDateString()}</div>
                {task.completedAt && (
                    <div className="text-orange-600 font-medium">
                        Completed: {task.completedAt.toLocaleDateString()} 
                        <span className="ml-1 text-orange-500">
                            (Auto-delete in {Math.max(0, Math.ceil((48 * 60 * 60 * 1000 - (Date.now() - task.completedAt.getTime())) / (24 * 60 * 60 * 1000)))} days)
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Task;