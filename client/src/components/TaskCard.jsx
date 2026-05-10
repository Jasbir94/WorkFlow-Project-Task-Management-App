import { Calendar, AlertCircle, Edit2, Trash2 } from 'lucide-react';
import { Draggable } from '@hello-pangea/dnd';
import { PriorityBadge, StatusBadge } from './Badge';
import { formatDate, isOverdue } from '../utils/formatDate';
import { getInitials, getAvatarColor } from '../utils/getRoleColor';
import { useAuth } from '../hooks/useAuth';

const TaskCard = ({ task, index, onEdit, onDelete }) => {
  const { user, isAdminOrManager } = useAuth();
  const overdue = isOverdue(task.dueDate, task.status);
  const canEdit = isAdminOrManager || (task.assignee?._id === user?.id);
  const canDelete = isAdminOrManager;

  return (
    <Draggable draggableId={task._id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`task-card mb-3 ${snapshot.isDragging ? 'shadow-modal rotate-1 scale-105' : ''}`}
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-2 mb-3">
            <h4 className="text-sm font-semibold text-slate-800 leading-snug line-clamp-2 flex-1">
              {task.title}
            </h4>
            <div className="flex items-center gap-1 flex-shrink-0">
              {canEdit && (
                <button
                  onClick={(e) => { e.stopPropagation(); onEdit?.(task); }}
                  className="p-1 rounded text-slate-400 hover:text-primary-600 hover:bg-primary-50 transition-colors"
                  title="Edit task"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              )}
              {canDelete && (
                <button
                  onClick={(e) => { e.stopPropagation(); onDelete?.(task); }}
                  className="p-1 rounded text-slate-400 hover:text-danger-600 hover:bg-danger-50 transition-colors"
                  title="Delete task"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Description */}
          {task.description && (
            <p className="text-xs text-slate-400 mb-3 line-clamp-2">{task.description}</p>
          )}

          {/* Badges */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            <PriorityBadge priority={task.priority} />
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-50">
            {/* Due date */}
            {task.dueDate ? (
              <div className={`flex items-center gap-1 text-xs ${overdue ? 'text-danger-500' : 'text-slate-400'}`}>
                {overdue ? <AlertCircle className="w-3 h-3" /> : <Calendar className="w-3 h-3" />}
                <span>{formatDate(task.dueDate)}</span>
              </div>
            ) : (
              <span />
            )}

            {/* Assignee avatar */}
            {task.assignee && (
              <div
                className={`w-6 h-6 rounded-full ${getAvatarColor(task.assignee.name)} flex items-center justify-center text-white text-xs font-semibold`}
                title={task.assignee.name}
              >
                {getInitials(task.assignee.name)}
              </div>
            )}
          </div>

          {/* Subtasks progress */}
          {task.subtasks?.length > 0 && (
            <div className="mt-2">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span>Subtasks</span>
                <span>{task.subtasks.filter(s => s.done).length}/{task.subtasks.length}</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1">
                <div
                  className="bg-primary-500 h-1 rounded-full transition-all duration-300"
                  style={{ width: `${(task.subtasks.filter(s => s.done).length / task.subtasks.length) * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </Draggable>
  );
};

export default TaskCard;
