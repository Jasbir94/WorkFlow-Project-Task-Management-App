import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import KanbanBoard from '../components/kanban/KanbanBoard';
import Button from '../components/ui/Button';
import { LayoutGrid, List as ListIcon, Plus, AlertCircle } from 'lucide-react';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';
import { useSocket } from '../context/SocketContext';
import { useEffect } from 'react';
import { getProjectTasks, createTask } from '../api/projects';
import { updateTask, deleteTask } from '../api/tasks';
import { useAuth } from '../hooks/useAuth';
import { PriorityBadge, StatusBadge } from '../components/Badge';
import { formatDate, isOverdue } from '../utils/formatDate';
import { getInitials, getAvatarColor } from '../utils/getRoleColor';
import toast from 'react-hot-toast';
import Modal from '../components/Modal';

const fetchProject = async (projectId) => {
  const res = await api.get(`/projects/${projectId}`);
  return res.data.data;
};

const ProjectDetail = () => {
  const { projectId } = useParams();
  const [view, setView] = useState('kanban'); // 'kanban' | 'list'
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskFormData, setTaskFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    status: 'todo',
    dueDate: ''
  });

  const queryClient = useQueryClient();

  const taskMutation = useMutation({
    mutationFn: (data) => editingTask ? updateTask(editingTask._id, data) : createTask(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projectTasks', projectId] });
      setIsTaskModalOpen(false);
      setEditingTask(null);
      setTaskFormData({ title: '', description: '', priority: 'medium', status: 'todo', dueDate: '' });
      toast.success(editingTask ? 'Task updated' : 'Task created');
    },
    onError: () => toast.error('Failed to save task')
  });

  const handleTaskSubmit = (e) => {
    e.preventDefault();
    taskMutation.mutate(taskFormData);
  };

  const openNewTaskModal = () => {
    setEditingTask(null);
    setTaskFormData({ title: '', description: '', priority: 'medium', status: 'todo', dueDate: '' });
    setIsTaskModalOpen(true);
  };
  
  const { socket } = useSocket();

  const { data: project, isLoading } = useQuery({ 
    queryKey: ['project', projectId], 
    queryFn: () => fetchProject(projectId) 
  });

  const { data: tasksData, refetch: refetchTasks } = useQuery({
    queryKey: ['projectTasks', projectId],
    queryFn: () => getProjectTasks(projectId).then(res => res.data.data),
    enabled: view === 'list'
  });

  const { isAdminOrManager, user } = useAuth();

  const handleStatusChange = async (task, status) => {
    try {
      await updateTask(task._id, { status });
      toast.success('Status updated');
      refetchTasks();
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (taskId) => {
    if(!window.confirm("Are you sure you want to delete this task?")) return;
    try {
      await deleteTask(taskId);
      toast.success('Task deleted');
      refetchTasks();
    } catch { 
      toast.error('Failed to delete task'); 
    }
  };

  // Real-time integration
  useEffect(() => {
    if (socket && projectId) {
      socket.emit('join:project', projectId);
      
      return () => {
        socket.emit('leave:project', projectId);
      };
    }
  }, [socket, projectId]);

  if (isLoading) {
    return <div className="p-6">Loading project...</div>;
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center space-x-3 mb-1">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{project?.name}</h1>
            <Badge variant={project?.status === 'active' ? 'primary' : 'default'}>
              {project?.status}
            </Badge>
          </div>
          <p className="text-sm text-slate-500">{project?.description}</p>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex -space-x-2 mr-4">
            {project?.members?.map((m, i) => (
              <Avatar key={m.user._id} src={m.user.avatar} fallback={m.user.name.charAt(0)} size="sm" className="border-2 border-slate-50 dark:border-slate-900" style={{ zIndex: 10 - i }} />
            ))}
          </div>

          <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
            <button 
              onClick={() => setView('kanban')}
              className={`p-1.5 rounded-md transition-colors ${view === 'kanban' ? 'bg-white dark:bg-slate-700 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setView('list')}
              className={`p-1.5 rounded-md transition-colors ${view === 'list' ? 'bg-white dark:bg-slate-700 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
            >
              <ListIcon className="w-4 h-4" />
            </button>
          </div>

          <Button onClick={openNewTaskModal}>
            <Plus className="w-4 h-4 mr-2" />
            New Task
          </Button>
        </div>
      </div>

      {/* Main Content Area - Fill remaining height */}
      <div className="flex-1 overflow-hidden flex flex-col -mx-6 px-6">
        {view === 'kanban' ? (
          <KanbanBoard projectId={projectId} />
        ) : (
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden flex-1 m-6 mt-0">
            <div className="overflow-x-auto h-full">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
                    <th className="text-left px-6 py-3.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Task</th>
                    <th className="text-left px-4 py-3.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Priority</th>
                    <th className="text-left px-4 py-3.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</th>
                    <th className="text-left px-4 py-3.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider hidden lg:table-cell">Assignee</th>
                    <th className="text-left px-4 py-3.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider hidden lg:table-cell">Due Date</th>
                    <th className="px-4 py-3.5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                  {(!tasksData || tasksData.length === 0) ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-slate-500 dark:text-slate-400">
                        No tasks in this project yet.
                      </td>
                    </tr>
                  ) : (
                    tasksData.map((task) => {
                      const overdue = isOverdue(task.dueDate, task.status);
                      return (
                        <tr key={task._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              {overdue && <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" title="Overdue" />}
                              <span className="font-medium text-slate-900 dark:text-white truncate max-w-xs">{task.title}</span>
                            </div>
                          </td>
                          <td className="px-4 py-4"><PriorityBadge priority={task.priority} /></td>
                          <td className="px-4 py-4">
                            {isAdminOrManager || task.assignee?._id === user?.id ? (
                              <select
                                value={task.status}
                                onChange={(e) => handleStatusChange(task, e.target.value)}
                                className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md px-2 py-1 text-xs text-slate-700 dark:text-slate-300 outline-none w-36 focus:ring-1 focus:ring-indigo-500"
                              >
                                <option value="todo">To Do</option>
                                <option value="in-progress">In Progress</option>
                                <option value="done">Done</option>
                              </select>
                            ) : (
                              <StatusBadge status={task.status} />
                            )}
                          </td>
                          <td className="px-4 py-4 hidden lg:table-cell">
                            {task.assignees?.length > 0 ? (
                              <div className="flex -space-x-2">
                                {task.assignees.map((a, i) => (
                                  <div key={a._id} className={`w-6 h-6 rounded-full ${getAvatarColor(a.name)} flex items-center justify-center text-white text-[10px] font-bold border border-white dark:border-slate-800`} style={{ zIndex: 10 - i }} title={a.name}>
                                    {getInitials(a.name)}
                                  </div>
                                ))}
                              </div>
                            ) : <span className="text-slate-400 dark:text-slate-500 text-xs">Unassigned</span>}
                          </td>
                          <td className={`px-4 py-4 text-xs hidden lg:table-cell ${overdue ? 'text-red-500 dark:text-red-400 font-medium' : 'text-slate-500 dark:text-slate-400'}`}>
                            {formatDate(task.dueDate)}
                          </td>
                          <td className="px-4 py-4 text-right">
                            {isAdminOrManager && (
                              <button onClick={() => handleDelete(task._id)} className="p-1.5 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors">
                                ✕
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
      {/* Task Creation/Edit Modal */}
      <Modal 
        isOpen={isTaskModalOpen} 
        onClose={() => setIsTaskModalOpen(false)} 
        title={editingTask ? "Edit Task" : "New Task"}
      >
        <form onSubmit={handleTaskSubmit} className="space-y-4 text-left">
          <div>
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Title</label>
            <input 
              required 
              value={taskFormData.title} 
              onChange={e => setTaskFormData({...taskFormData, title: e.target.value})}
              placeholder="What needs to be done?"
              className="w-full mt-1.5 p-2.5 border border-slate-200 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Description</label>
            <textarea 
              value={taskFormData.description} 
              onChange={e => setTaskFormData({...taskFormData, description: e.target.value})}
              placeholder="Add some details..."
              className="w-full mt-1.5 p-2.5 border border-slate-200 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-900/50 resize-none text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              rows="3"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Priority</label>
              <select 
                value={taskFormData.priority} 
                onChange={e => setTaskFormData({...taskFormData, priority: e.target.value})}
                className="w-full mt-1.5 p-2.5 border border-slate-200 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all appearance-none cursor-pointer"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Due Date</label>
              <input 
                type="date" 
                value={taskFormData.dueDate} 
                onChange={e => setTaskFormData({...taskFormData, dueDate: e.target.value})}
                className="w-full mt-1.5 p-2.5 border border-slate-200 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all cursor-pointer"
              />
            </div>
          </div>
          <div className="pt-4 flex justify-end gap-3 border-t border-slate-100 dark:border-slate-700">
            <Button variant="secondary" type="button" onClick={() => setIsTaskModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={taskMutation.isPending}>
              {taskMutation.isPending ? 'Saving...' : (editingTask ? 'Update Task' : 'Create Task')}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ProjectDetail;
