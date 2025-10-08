import React, { useState } from 'react';
import { Plus, Flag } from 'lucide-react';
import { Task } from '../types';

interface AddTaskFormProps {
  onAddTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
}

const AddTaskForm: React.FC<AddTaskFormProps> = ({ onAddTask }) => {
  const [content, setContent] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (content.trim()) {
      onAddTask({
        content: content.trim(),
        priority,
      });
      setContent('');
      setPriority('medium');
    }
  };

  const priorityOptions = [
    { value: 'low', label: 'Low Priority', color: 'text-green-600', bgColor: 'bg-green-50 border-green-200' },
    { value: 'medium', label: 'Medium Priority', color: 'text-yellow-600', bgColor: 'bg-yellow-50 border-yellow-200' },
    { value: 'high', label: 'High Priority', color: 'text-red-600', bgColor: 'bg-red-50 border-red-200' },
  ];

  return (
    <form onSubmit={handleSubmit} className="mb-6">
      <div className="flex gap-2 mb-2">
        <input
          type="text"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Add a new task..."
          className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Task
        </button>
      </div>
      
      {/* Priority Selector */}
      <div className="flex gap-2">
        <span className="text-sm text-gray-600 flex items-center py-2">
          <Flag className="w-4 h-4 mr-1" />
          Priority:
        </span>
        {priorityOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => setPriority(option.value as 'low' | 'medium' | 'high')}
            className={`px-3 py-1 text-xs font-medium rounded-full border transition-colors ${
              priority === option.value
                ? `${option.bgColor} ${option.color} border-current`
                : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </form>
  );
};

export default AddTaskForm;