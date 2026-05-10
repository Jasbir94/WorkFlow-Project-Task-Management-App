import { useState, useEffect, useCallback } from 'react';
import { getProjects, createProject, updateProject, deleteProject } from '../api/projects';
import toast from 'react-hot-toast';

export const useProjects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getProjects();
      setProjects(res.data.projects);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchProjects(); }, [fetchProjects]);

  const create = async (data) => {
    try {
      const res = await createProject(data);
      setProjects((prev) => [res.data.project, ...prev]);
      toast.success('Project created!');
      return { success: true, project: res.data.project };
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to create project';
      toast.error(msg);
      return { success: false, message: msg };
    }
  };

  const update = async (id, data) => {
    try {
      const res = await updateProject(id, data);
      setProjects((prev) => prev.map((p) => (p._id === id ? res.data.project : p)));
      toast.success('Project updated!');
      return { success: true, project: res.data.project };
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update project';
      toast.error(msg);
      return { success: false, message: msg };
    }
  };

  const remove = async (id) => {
    try {
      await deleteProject(id);
      setProjects((prev) => prev.filter((p) => p._id !== id));
      toast.success('Project deleted');
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to delete project';
      toast.error(msg);
      return { success: false, message: msg };
    }
  };

  return { projects, loading, error, refetch: fetchProjects, createProject: create, updateProject: update, deleteProject: remove };
};
