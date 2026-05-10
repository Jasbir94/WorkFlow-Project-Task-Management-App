import { DragDropContext, Droppable } from '@hello-pangea/dnd';
import TaskCard from './TaskCard';
import EmptyState from './EmptyState';
import { CheckSquare, Clock, ListTodo } from 'lucide-react';

const COLUMNS = [
  { id: 'todo', label: 'To Do', color: 'text-blue-600 bg-blue-50 border-blue-100', icon: ListTodo },
  { id: 'in-progress', label: 'In Progress', color: 'text-amber-600 bg-amber-50 border-amber-100', icon: Clock },
  { id: 'done', label: 'Done', color: 'text-green-600 bg-green-50 border-green-100', icon: CheckSquare },
];

const KanbanBoard = ({ tasks, onDragEnd, onEdit, onDelete }) => {
  const getColumnTasks = (status) => tasks.filter((t) => t.status === status);

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {COLUMNS.map(({ id, label, color, icon: Icon }) => {
          const colTasks = getColumnTasks(id);
          return (
            <div key={id} className="flex flex-col">
              {/* Column header */}
              <div className={`flex items-center justify-between px-4 py-3 rounded-t-xl border ${color} mb-0`}>
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4" />
                  <span className="font-semibold text-sm">{label}</span>
                </div>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white/70">
                  {colTasks.length}
                </span>
              </div>

              {/* Droppable column */}
              <Droppable droppableId={id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`
                      flex-1 min-h-[400px] p-3 rounded-b-xl border border-t-0
                      transition-colors duration-200
                      ${snapshot.isDraggingOver ? 'bg-primary-50 border-primary-200' : 'bg-slate-50 border-slate-100'}
                    `}
                  >
                    {colTasks.length === 0 ? (
                      <EmptyState
                        icon={Icon}
                        title={`No ${label} tasks`}
                        description="Drag tasks here or create new ones"
                      />
                    ) : (
                      colTasks.map((task, index) => (
                        <TaskCard
                          key={task._id}
                          task={task}
                          index={index}
                          onEdit={onEdit}
                          onDelete={onDelete}
                        />
                      ))
                    )}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          );
        })}
      </div>
    </DragDropContext>
  );
};

export default KanbanBoard;
