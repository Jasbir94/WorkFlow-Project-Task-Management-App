import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axios';
import TaskCard from './TaskCard';

const COLUMNS = [
  { id: 'backlog', title: 'Backlog' },
  { id: 'todo', title: 'To Do' },
  { id: 'in-progress', title: 'In Progress' },
  { id: 'in-review', title: 'In Review' },
  { id: 'done', title: 'Done' }
];

const fetchTasks = async (projectId) => {
  const res = await api.get(`/projects/${projectId}/tasks`);
  return res.data.data;
};

const KanbanBoard = ({ projectId }) => {
  const queryClient = useQueryClient();
  const [tasks, setTasks] = useState([]);
  
  const { data, isLoading } = useQuery({
    queryKey: ['tasks', projectId],
    queryFn: () => fetchTasks(projectId)
  });

  useEffect(() => {
    if (data) {
      setTasks(data);
    }
  }, [data]);

  const moveTaskMutation = useMutation({
    mutationFn: ({ taskId, newStatus }) => api.patch(`/tasks/${taskId}/move`, { status: newStatus }),
    onSuccess: () => {
      // Background refetch to ensure consistency
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
    }
  });

  const onDragStart = (e, taskId) => {
    e.dataTransfer.setData('taskId', taskId);
  };

  const onDragOver = (e) => {
    e.preventDefault(); // allow drop
  };

  const onDrop = (e, status) => {
    const taskId = e.dataTransfer.getData('taskId');
    if (!taskId) return;

    // Optimistic UI update
    setTasks(prev => prev.map(t => t._id === taskId ? { ...t, status } : t));

    // Call API
    moveTaskMutation.mutate({ taskId, newStatus: status });
  };

  if (isLoading) return <div className="p-4">Loading board...</div>;

  return (
    <div className="flex-1 flex overflow-x-auto pb-4 space-x-6">
      {COLUMNS.map(col => {
        const colTasks = tasks.filter(t => t.status === col.id).sort((a, b) => a.position - b.position);
        
        return (
          <div 
            key={col.id} 
            className="flex-shrink-0 w-80 flex flex-col bg-slate-100/50 dark:bg-slate-800/50 rounded-xl"
            onDragOver={onDragOver}
            onDrop={(e) => onDrop(e, col.id)}
          >
            <div className="p-4 flex items-center justify-between">
              <h3 className="font-semibold text-slate-700 dark:text-slate-300 flex items-center">
                {col.title}
                <span className="ml-2 bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400 text-xs py-0.5 px-2 rounded-full">
                  {colTasks.length}
                </span>
              </h3>
            </div>
            
            <div className="flex-1 p-3 overflow-y-auto space-y-3 custom-scrollbar min-h-[150px]">
              {colTasks.map(task => (
                <TaskCard key={task._id} task={task} onDragStart={onDragStart} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default KanbanBoard;
