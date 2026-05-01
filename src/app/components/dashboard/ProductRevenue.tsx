"use client";

import { useState, useEffect } from "react";
import { Icon } from "@iconify/react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";

interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: string;
}

const PRIORITY_COLORS = [
  { label: 'Active', color: 'text-green-600', bg: 'bg-green-100 dark:bg-green-900/20' },
  { label: 'In Review', color: 'text-yellow-600', bg: 'bg-yellow-100 dark:bg-yellow-900/20' },
  { label: 'Planning', color: 'text-purple-600', bg: 'bg-purple-100 dark:bg-purple-900/20' },
  { label: 'Archived', color: 'text-red-600', bg: 'bg-red-100 dark:bg-red-900/20' },
];

const ProductRevenue = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const token = localStorage.getItem('saas_auth_token');
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const response = await fetch(`${API_URL}/projects`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          setProjects(data.slice(0, 5)); // show latest 5
        }
      } catch (err) {
        console.error('Failed to fetch projects');
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  if (loading) {
    return (
      <div className="rounded-xl shadow-xs bg-white dark:bg-darkgray pt-6 px-0 w-full">
        <div className="px-6 mb-6"><Skeleton className="h-6 w-40" /></div>
        <div className="px-6 space-y-4 pb-6">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl shadow-xs bg-white dark:bg-darkgray pt-6 px-0 w-full">
      <div className="px-6 flex justify-between items-center mb-6">
        <h5 className="card-title text-lg font-semibold">Recent Projects</h5>
        <Link href="/projects" className="text-xs font-bold text-primary hover:underline flex items-center gap-1">
          View All <Icon icon="solar:arrow-right-linear" />
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="px-6 pb-8 text-center">
          <div className="w-14 h-14 bg-gray-50 dark:bg-gray-900 rounded-full flex items-center justify-center mx-auto mb-3">
            <Icon icon="solar:folder-2-linear" className="text-gray-300" height={28} />
          </div>
          <p className="text-sm text-gray-500">No projects yet.</p>
          <Link href="/projects" className="mt-2 text-xs font-bold text-primary hover:underline inline-block">
            Create your first project →
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <th className="px-6 pb-3 text-[10px] font-black text-gray-400 uppercase tracking-widest">Project</th>
                <th className="px-6 pb-3 text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                <th className="px-6 pb-3 text-[10px] font-black text-gray-400 uppercase tracking-widest">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800/50">
              {projects.map((project, index) => {
                const priority = PRIORITY_COLORS[index % PRIORITY_COLORS.length];
                return (
                  <tr key={project.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/30 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 text-primary rounded-lg group-hover:scale-110 transition-transform">
                          <Icon icon="solar:folder-2-bold-duotone" height={18} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-dark dark:text-white truncate max-w-[180px]">{project.name}</p>
                          <p className="text-xs text-gray-400 truncate max-w-[180px]">{project.description || 'No description'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${priority.bg} ${priority.color}`}>
                        {priority.label}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs text-gray-500 font-medium">
                        {new Date(project.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ProductRevenue;
