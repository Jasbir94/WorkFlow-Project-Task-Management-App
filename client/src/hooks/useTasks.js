import { useState, useCallback } from 'react';
import { getProjectTasks, createTask } from '../api/projects';
import { updateTask, deleteTask } from '../api/tasks';
import toast from 'react-hot-toast';

export const useTasks = (projectId) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchTasks = useCallback(async (filters = {}) => {
    if (!projectId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await getProjectTasks(projectId, filters);
      setTasks(res.data.tasks);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  const create = async (data) => {
    try {
      const res = await createTask(projectId, data);
      setTasks((prev) => [res.data.task, ...prev]);
      toast.success('Task created!');
      return { success: true, task: res.data.task };
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to create task';
      toast.error(msg);
      return { success: false, message: msg };
    }
  };

  const update = async (id, data) => {
    try {
      const res = await updateTask(id, data);
      setTasks((prev) => prev.map((t) => (t._id === id ? res.data.task : t)));
      return { success: true, task: res.data.task };
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update task';
      toast.error(msg);
      return { success: false, message: msg };
    }
  };

  const remove = async (id) => {
    try {
      await deleteTask(id);
      setTasks((prev) => prev.filter((t) => t._id !== id));
      toast.success('Task deleted');
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to delete task';
      toast.error(msg);
      return { success: false, message: msg };
    }
  };

  return { tasks, setTasks, loading, error, fetchTasks, createTask: create, updateTask: update, deleteTask: remove };
};
