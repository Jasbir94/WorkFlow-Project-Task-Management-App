import { Calendar, Clock, MessageSquare, Paperclip } from 'lucide-react';
import Badge from '../ui/Badge';
import Avatar from '../ui/Avatar';

const TaskCard = ({ task, onDragStart }) => {
  const priorityColors = {
    low: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
    medium: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400',
    high: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400',
    critical: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400',
  };

  return (
    <div 
      draggable
      onDragStart={(e) => onDragStart(e, task._id)}
      className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 cursor-grab hover:shadow-md transition-shadow active:cursor-grabbing"
    >
      <div className="flex justify-between items-start mb-2">
        <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${priorityColors[task.priority]}`}>
          {task.priority}
        </span>
      </div>
      
      <h4 className="font-medium text-slate-900 dark:text-white mb-2 line-clamp-2">
        {task.title}
      </h4>
      
      {task.description && (
        <p className="text-xs text-slate-500 line-clamp-2 mb-3">
          {task.description}
        </p>
      )}

      <div className="flex items-center justify-between mt-4">
        <div className="flex space-x-3 text-slate-400">
          {(task.comments?.length > 0 || true) && ( // Mocking always true for demo UI
            <div className="flex items-center text-xs">
              <MessageSquare className="w-3.5 h-3.5 mr-1" />
              <span>{task.comments?.length || 2}</span>
            </div>
          )}
          {(task.attachments?.length > 0 || true) && (
            <div className="flex items-center text-xs">
              <Paperclip className="w-3.5 h-3.5 mr-1" />
              <span>{task.attachments?.length || 1}</span>
            </div>
          )}
        </div>

        <div className="flex -space-x-1.5">
          {task.assignees?.map(assignee => (
            <Avatar 
              key={assignee._id} 
              src={assignee.avatar} 
              fallback={assignee.name.charAt(0)} 
              size="sm" 
              className="w-6 h-6 text-[10px] border border-white dark:border-slate-800" 
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
