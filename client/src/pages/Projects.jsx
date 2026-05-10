import { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';
import { FolderPlus, Clock, MoreVertical, Edit2, Trash2 } from 'lucide-react';
import Modal from '../components/Modal';
import { createProject, updateProject, deleteProject } from '../api/projects';
import toast from 'react-hot-toast';

import { useAuth } from '../context/AuthContext';

const fetchProjects = async () => {
  const res = await api.get('/projects');
  return res.data.data;
};

const Projects = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: projects, isLoading } = useQuery({ queryKey: ['projects'], queryFn: fetchProjects });
  const [openDropdownId, setOpenDropdownId] = useState(null);
  const dropdownRef = useRef(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '', status: 'active', color: '#6366f1', icon: '📁', deadline: '' });

  const handleOpenModal = (project = null) => {
    if (project) {
      setEditingProject(project);
      setFormData({
        name: project.name || '',
        description: project.description || '',
        status: project.status || 'active',
        color: project.color || '#6366f1',
        icon: project.icon || '📁',
        deadline: project.deadline ? new Date(project.deadline).toISOString().split('T')[0] : ''
      });
    } else {
      setEditingProject(null);
      setFormData({ name: '', description: '', status: 'active', color: '#6366f1', icon: '📁', deadline: '' });
    }
    setIsModalOpen(true);
    setOpenDropdownId(null);
  };

  const deleteMutation = useMutation({
    mutationFn: deleteProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Project deleted');
      setOpenDropdownId(null);
    },
    onError: () => toast.error('Failed to delete project')
  });

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      deleteMutation.mutate(id);
    } else {
      setOpenDropdownId(null);
    }
  };

  const saveMutation = useMutation({
    mutationFn: (data) => editingProject ? updateProject(editingProject._id, data) : createProject(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success(editingProject ? 'Project updated' : 'Project created');
      setIsModalOpen(false);
    },
    onError: () => toast.error('Failed to save project')
  });

  const handleSave = (e) => {
    e.preventDefault();
    saveMutation.mutate(formData);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpenDropdownId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (isLoading) {
    return <div className="p-6">Loading projects...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Projects</h1>
        <Button className="flex items-center" onClick={() => handleOpenModal()}>
          <FolderPlus className="w-4 h-4 mr-2" />
          New Project
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {projects?.map(project => (
          <div key={project._id} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow group">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center text-xl mr-3" style={{ backgroundColor: `${project.color}20`, color: project.color }}>
                    {project.icon}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white group-hover:text-primary transition-colors">
                      <Link to={`/projects/${project._id}`}>{project.name}</Link>
                    </h3>
                    <Badge variant={project.status === 'completed' ? 'success' : (project.status === 'active' ? 'primary' : 'default')} className="mt-1">
                      {project.status.charAt(0).toUpperCase() + project.status.slice(1)}
                    </Badge>
                  </div>
                </div>
                {(user?.role === 'admin' || project.members.some(m => m.user._id === user?._id && m.role === 'owner')) && (
                  <div className="relative" ref={openDropdownId === project._id ? dropdownRef : null}>
                    <button 
                      onClick={(e) => { e.preventDefault(); setOpenDropdownId(openDropdownId === project._id ? null : project._id); }}
                      className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                    >
                      <MoreVertical className="w-5 h-5" />
                    </button>
                    
                    {openDropdownId === project._id && (
                      <div className="absolute right-0 top-8 w-36 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-100 dark:border-slate-700 py-1.5 z-10 animate-fade-in">
                        <p className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Project Actions</p>
                        <button 
                          onClick={() => handleOpenModal(project)}
                          className="w-full text-left px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors flex items-center gap-2"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          Edit Project
                        </button>
                        <div className="my-1 border-t border-slate-100 dark:border-slate-700" />
                        <button 
                          onClick={() => handleDelete(project._id)}
                          className="w-full text-left px-3 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors flex items-center gap-2"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete Project
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 line-clamp-2 min-h-[40px]">
                {project.description || 'No description provided.'}
              </p>

              <div className="flex justify-between items-center mt-auto border-t border-slate-100 dark:border-slate-700 pt-4">
                <div className="flex -space-x-2">
                  {project.members.slice(0, 3).map((member, i) => (
                    <Avatar 
                      key={member.user._id} 
                      src={member.user.avatar} 
                      fallback={member.user.name.charAt(0)}
                      size="sm"
                      className="border-2 border-white dark:border-slate-800"
                      style={{ zIndex: 10 - i }}
                    />
                  ))}
                  {project.members.length > 3 && (
                    <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 border-2 border-white dark:border-slate-800 flex items-center justify-center text-xs font-medium text-slate-600 dark:text-slate-300 z-0">
                      +{project.members.length - 3}
                    </div>
                  )}
                </div>

                {project.deadline && (
                  <div className="flex items-center text-xs text-slate-500 font-medium">
                    <Clock className="w-4 h-4 mr-1 text-slate-400" />
                    {new Date(project.deadline).toLocaleDateString()}
                  </div>
                )}
              </div>

              {/* Progress Bar */}
              <div className="mt-4">
                <div className="flex justify-between text-xs font-medium mb-1">
                  <span className="text-slate-500">Progress</span>
                  <span className="text-slate-900 dark:text-white">{project.progress}%</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-indigo-600 h-1.5 rounded-full transition-all duration-500" style={{ width: `${project.progress}%` }}></div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingProject ? "Edit Project" : "New Project"}>
        <form onSubmit={handleSave} className="space-y-5 text-left">
          <div>
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Project Name</label>
            <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g. Website Redesign" className="w-full mt-1.5 p-2.5 border border-slate-200 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" />
          </div>
          <div>
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Description</label>
            <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Brief details about this project..." className="w-full mt-1.5 p-2.5 border border-slate-200 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-900/50 resize-none text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" rows="3" />
          </div>
          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Status</label>
              <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full mt-1.5 p-2.5 border border-slate-200 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all cursor-pointer">
                <option value="active">🟢 Active</option>
                <option value="completed">✓ Completed</option>
                <option value="on-hold">⏸ On Hold</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Deadline</label>
              <input type="date" value={formData.deadline} onChange={e => setFormData({...formData, deadline: e.target.value})} className="w-full mt-1.5 p-2.5 border border-slate-200 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all cursor-pointer" />
            </div>
          </div>
          
          <div className="grid grid-cols-[auto_1fr] gap-6 items-start pt-2">
            <div>
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">Icon</label>
              <input value={formData.icon} onChange={e => setFormData({...formData, icon: e.target.value})} maxLength={2} className="w-16 h-16 text-center text-3xl border border-slate-200 dark:border-slate-600 rounded-2xl bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all cursor-text shadow-sm" />
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block mb-2.5">Color Theme</label>
              <div className="flex flex-wrap gap-2.5">
                {[
                  '#6366f1', '#0ea5e9', '#10b981', '#f59e0b', 
                  '#ef4444', '#ec4899', '#8b5cf6', '#64748b'
                ].map(color => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setFormData({...formData, color})}
                    className={`w-8 h-8 rounded-full transition-all duration-200 shadow-sm ${formData.color === color ? 'ring-2 ring-offset-2 ring-slate-400 dark:ring-offset-slate-800 scale-110' : 'hover:scale-110 hover:shadow-md'}`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          </div>
          
          <div className="pt-6 flex justify-end gap-3 border-t border-slate-100 dark:border-slate-700 mt-2">
            <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={saveMutation.isPending} className="min-w-[120px] shadow-md shadow-indigo-600/20 bg-indigo-600 text-white">
              {saveMutation.isPending ? 'Saving...' : (editingProject ? 'Save Changes' : 'Create Project')}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Projects;
