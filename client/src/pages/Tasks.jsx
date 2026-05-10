import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckSquare, Filter, Search, AlertCircle } from 'lucide-react';
import { getProjects } from '../api/projects';
import { getProjectTasks } from '../api/projects';
import { updateTask, deleteTask } from '../api/tasks';
import { useAuth } from '../hooks/useAuth';
import { PriorityBadge, StatusBadge } from '../components/Badge';
import { SkeletonTable } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import Button from '../components/Button';
import { formatDate, isOverdue } from '../utils/formatDate';
import { getInitials, getAvatarColor } from '../utils/getRoleColor';
import toast from 'react-hot-toast';

const Tasks = () => {
  const { user, isAdminOrManager } = useAuth();
  const [allTasks, setAllTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const projRes = await getProjects();
        const projectList = projRes.data.data || [];
        const projectIds = projectList.map((p) => p._id);

        const taskArrays = await Promise.all(
          projectIds.map((pid) =>
            getProjectTasks(pid).then((r) =>
              (r.data.data || []).map((t) => ({
                ...t,
                projectName: projectList.find((p) => p._id === pid)?.name,
              }))
            ).catch(() => [])
          )
        );

        const merged = taskArrays.flat().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setAllTasks(isAdminOrManager ? merged : merged.filter((t) => t.assignees?.some(a => a._id === user?.id)));
      } catch (err) {
        toast.error('Failed to load tasks');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleStatusChange = async (task, status) => {
    setAllTasks((prev) => prev.map((t) => t._id === task._id ? { ...t, status } : t));
    try {
      await updateTask(task._id, { status });
      toast.success('Status updated');
    } catch {
      setAllTasks((prev) => prev.map((t) => t._id === task._id ? { ...t, status: task.status } : t));
      toast.error('Failed to update');
    }
  };

  const handleDelete = async () => {
    try {
      await deleteTask(deleteTarget._id);
      setAllTasks((prev) => prev.filter((t) => t._id !== deleteTarget._id));
      setDeleteTarget(null);
      toast.success('Task deleted');
    } catch { toast.error('Failed to delete task'); }
  };

  const filtered = allTasks.filter((t) => {
    if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterStatus && t.status !== filterStatus) return false;
    if (filterPriority && t.priority !== filterPriority) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Tasks</h1>
        <p className="text-slate-500 text-sm mt-0.5">{filtered.length} tasks</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tasks..." className="input-field pl-9 w-full" />
        </div>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="input-field w-full sm:w-40">
          <option value="">All Status</option>
          <option value="todo">To Do</option>
          <option value="in-progress">In Progress</option>
          <option value="done">Done</option>
        </select>
        <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className="input-field w-full sm:w-40">
          <option value="">All Priority</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <SkeletonTable rows={8} />
      ) : filtered.length === 0 ? (
        <EmptyState icon={CheckSquare} title="No tasks found" description="Try adjusting your filters or search term." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="text-left px-6 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Task</th>
                  <th className="text-left px-4 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden md:table-cell">Project</th>
                  <th className="text-left px-4 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Priority</th>
                  <th className="text-left px-4 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="text-left px-4 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden lg:table-cell">Assignee</th>
                  <th className="text-left px-4 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden lg:table-cell">Due Date</th>
                  <th className="px-4 py-3.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((task) => {
                  const overdue = isOverdue(task.dueDate, task.status);
                  return (
                    <tr key={task._id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {overdue && <AlertCircle className="w-4 h-4 text-danger-500 flex-shrink-0" title="Overdue" />}
                          <span className="font-medium text-slate-700 truncate max-w-xs">{task.title}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 hidden md:table-cell">
                        <Link to={`/projects/${task.project?._id || task.project}`} className="text-primary-600 hover:underline text-xs">
                          {task.projectName || task.project?.name || '—'}
                        </Link>
                      </td>
                      <td className="px-4 py-4"><PriorityBadge priority={task.priority} /></td>
                      <td className="px-4 py-4">
                        {isAdminOrManager || task.assignees?.some(a => a._id === user?.id) ? (
                          <select
                            value={task.status}
                            onChange={(e) => handleStatusChange(task, e.target.value)}
                            className="input-field py-1 text-xs w-36"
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
                        ) : <span className="text-slate-400 text-xs">Unassigned</span>}
                      </td>
                      <td className={`px-4 py-4 text-xs hidden lg:table-cell ${overdue ? 'text-danger-500 font-medium' : 'text-slate-400'}`}>
                        {formatDate(task.dueDate)}
                      </td>
                      <td className="px-4 py-4">
                        {isAdminOrManager && (
                          <button onClick={() => setDeleteTarget(task)} className="p-1.5 rounded text-slate-400 hover:text-danger-600 hover:bg-danger-50 transition-colors">
                            ✕
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Task">
        <p className="text-slate-600 mb-6">Delete <strong>{deleteTarget?.title}</strong>?</p>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => setDeleteTarget(null)} fullWidth>Cancel</Button>
          <Button variant="danger" onClick={handleDelete} fullWidth>Delete</Button>
        </div>
      </Modal>
    </div>
  );
};

export default Tasks;
