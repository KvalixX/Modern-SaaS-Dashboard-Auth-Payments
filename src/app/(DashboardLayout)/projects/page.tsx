'use client';
import React, { useState, useEffect } from 'react';
import { Icon } from "@iconify/react";
import Link from "next/link";
import { useAuth } from '@/app/context/AuthContext';

interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: string;
}

const ProjectsPage = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchProjects = async () => {
    try {
      const token = localStorage.getItem('saas_auth_token');
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const response = await fetch(`${API_URL}/projects`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setProjects(data);
      }
    } catch (err) {
      console.error('Failed to fetch projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreate = async () => {
    setSubmitting(true);
    setError('');
    try {
      const token = localStorage.getItem('saas_auth_token');
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const response = await fetch(`${API_URL}/projects`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: newName, description: newDesc }),
      });

      if (response.ok) {
        setOpen(false);
        setNewName('');
        setNewDesc('');
        fetchProjects();
      } else {
        const data = await response.json();
        setError(data.message || 'Failed to create project');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this project?')) return;
    try {
      const token = localStorage.getItem('saas_auth_token');
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      await fetch(`${API_URL}/projects/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchProjects();
    } catch (err) {
      console.error('Failed to delete project');
    }
  };

  const isLimitReached = user?.plan === 'FREE' && projects.length >= 3;
  const percentage = user?.plan === 'FREE' ? (projects.length / 3) * 100 : 100;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-extrabold text-dark dark:text-white mb-2 tracking-tight">My Projects</h1>
          <p className="text-gray-500 text-sm">Organize and manage your professional workspace</p>
        </div>
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
        >
          {isLimitReached ? <Icon icon="solar:lock-bold-duotone" height={20} /> : <Icon icon="solar:add-circle-bold-duotone" height={20} />}
          New Project
        </button>
      </div>

      {/* Usage Header Card */}
      <div className={`rounded-2xl border ${isLimitReached ? 'border-error/20 bg-error/5' : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-darkgray'} p-6 mb-10 shadow-sm`}>
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <span className={`p-2 rounded-lg ${isLimitReached ? 'bg-error/10 text-error' : 'bg-primary/10 text-primary'}`}>
              <Icon icon="solar:chart-2-bold-duotone" height={20} />
            </span>
            <p className="text-sm font-bold text-dark dark:text-white">Workspace Usage</p>
          </div>
          <p className={`text-sm font-black ${isLimitReached ? 'text-error' : 'text-primary'}`}>
             {projects.length} / {user?.plan === 'FREE' ? '3' : '∞'} Projects
          </p>
        </div>
        <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-3">
          <div 
            className={`h-3 rounded-full transition-all duration-700 ease-out ${isLimitReached ? 'bg-error shadow-[0_0_10px_rgba(255,0,0,0.3)]' : 'bg-primary shadow-[0_0_10px_rgba(93,135,255,0.3)]'}`}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          ></div>
        </div>
        {isLimitReached && (
          <div className="mt-4 flex items-center gap-2 bg-error/10 p-3 rounded-lg border border-error/20">
            <Icon icon="solar:info-circle-bold-duotone" className="text-error" height={20} />
            <p className="text-xs text-error font-bold flex-1">FREE LIMIT REACHED: You've maximized your projects.</p>
            <Link href="/billing" className="bg-error text-white px-3 py-1.5 rounded-md text-[10px] font-black uppercase tracking-wider hover:bg-error/90 transition-colors">
              Upgrade to Pro
            </Link>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : projects.length === 0 ? (
        <div className="text-center py-24 bg-white dark:bg-darkgray rounded-3xl border-2 border-dashed border-gray-200 dark:border-gray-800">
          <div className="bg-gray-50 dark:bg-gray-900 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Icon icon="solar:folder-2-linear" height={40} className="text-gray-300" />
          </div>
          <h3 className="text-xl font-bold text-dark dark:text-white mb-2">No projects yet</h3>
          <p className="text-gray-500 mb-8 max-w-xs mx-auto text-sm">Kickstart your productivity by creating your first project today.</p>
          <button onClick={() => setOpen(true)} className="text-primary font-bold hover:underline inline-flex items-center gap-1 text-sm">
            Create project <Icon icon="solar:arrow-right-linear" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project) => (
            <div key={project.id} className="group bg-white dark:bg-darkgray rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 hover:shadow-xl hover:border-primary/20 transition-all duration-300 flex flex-col h-full">
              <div className="flex justify-between items-start mb-6">
                <div className="bg-primary/10 text-primary p-3 rounded-xl group-hover:scale-110 transition-transform">
                  <Icon icon="solar:folder-2-bold-duotone" height={28} />
                </div>
                <button 
                  onClick={() => handleDelete(project.id)}
                  className="p-2 text-gray-300 hover:text-error hover:bg-error/5 rounded-lg transition-colors"
                >
                  <Icon icon="solar:trash-bin-trash-linear" height={20} />
                </button>
              </div>
              <h3 className="text-lg font-bold text-dark dark:text-white mb-2 truncate">{project.name}</h3>
              <p className="text-gray-500 text-xs mb-6 flex-1 line-clamp-3 leading-relaxed">
                {project.description || 'No description provided for this project.'}
              </p>
              <div className="pt-4 border-t border-gray-50 dark:border-gray-800 flex justify-between items-center">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">
                  Created {new Date(project.createdAt).toLocaleDateString()}
                </span>
                <Link href="#" className="text-primary font-black text-[10px] uppercase tracking-widest hover:translate-x-1 transition-transform">
                  Open Project
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal / Dialog */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white dark:bg-darkgray rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-black text-dark dark:text-white">
                  {isLimitReached ? 'Unlock Pro Plan' : 'New Project'}
                </h2>
                <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-dark dark:hover:text-white transition-colors">
                  <Icon icon="solar:close-circle-linear" height={24} />
                </button>
              </div>

              {isLimitReached ? (
                <div className="text-center py-4">
                  <div className="bg-warning/10 text-warning w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
                    <Icon icon="solar:crown-bold-duotone" height={32} />
                  </div>
                  <p className="text-dark dark:text-white font-bold mb-2">Maximum projects reached</p>
                  <p className="text-sm text-gray-500 mb-8 px-4">Your current FREE plan is limited to 3 projects. Upgrade to Pro to build as many as you want!</p>
                  <div className="flex gap-3">
                    <button onClick={() => setOpen(false)} className="flex-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 py-4 rounded-2xl font-bold hover:bg-gray-200 transition-colors">Later</button>
                    <Link href="/billing" onClick={() => setOpen(false)} className="flex-1 bg-primary text-white py-4 rounded-2xl font-bold hover:shadow-lg hover:shadow-primary/30 transition-all text-center">Upgrade Now</Link>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {error && (
                    <div className="bg-error/10 text-error p-4 rounded-xl text-xs font-bold border border-error/20 flex items-center gap-2">
                      <Icon icon="solar:danger-bold-duotone" /> {error}
                    </div>
                  )}
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 ml-1">Project Title</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Q2 Marketing Campaign"
                      className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl px-5 py-4 text-dark dark:text-white placeholder:text-gray-400 focus:ring-2 focus:ring-primary transition-all"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 ml-1">Description (Optional)</label>
                    <textarea 
                      placeholder="Briefly describe what this project is about..."
                      rows={3}
                      className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl px-5 py-4 text-dark dark:text-white placeholder:text-gray-400 focus:ring-2 focus:ring-primary transition-all resize-none"
                      value={newDesc}
                      onChange={(e) => setNewDesc(e.target.value)}
                    />
                  </div>
                  <div className="flex gap-3 pt-4">
                    <button 
                      onClick={() => setOpen(false)} 
                      className="flex-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 py-4 rounded-2xl font-bold hover:bg-gray-200 transition-colors"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={handleCreate}
                      disabled={submitting || !newName}
                      className="flex-1 bg-primary text-white py-4 rounded-2xl font-bold hover:shadow-lg hover:shadow-primary/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {submitting ? <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : 'Create Project'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectsPage;
