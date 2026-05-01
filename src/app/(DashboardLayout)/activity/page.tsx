'use client'

import { useState, useEffect } from 'react'
import { Icon } from '@iconify/react'
import SimpleBar from 'simplebar-react'

interface Activity {
  id: string;
  action: string;
  description: string;
  createdAt: string;
}

const ActivityPage = () => {
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const token = localStorage.getItem('saas_auth_token');
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const response = await fetch(`${API_URL}/dashboard/user`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          setActivities(data.recentActivity || []);
        }
      } catch (err) {
        console.error('Failed to fetch activity log');
      } finally {
        setLoading(false)
      }
    }

    fetchActivities()
  }, [])

  const getIcon = (action: string) => {
    switch (action.toLowerCase()) {
      case 'login': return { icon: 'solar:login-2-bold-duotone', color: 'text-primary' };
      case 'subscription_updated': return { icon: 'solar:crown-bold-duotone', color: 'text-warning' };
      case 'profile_updated': return { icon: 'solar:user-edit-bold-duotone', color: 'text-secondary' };
      default: return { icon: 'solar:info-circle-bold-duotone', color: 'text-gray-400' };
    }
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-10">
        <h1 className="text-3xl font-extrabold text-dark dark:text-white mb-2 tracking-tight">Activity Log</h1>
        <p className="text-gray-500 text-sm">Monitor all account actions and system events</p>
      </div>

      <div className="bg-white dark:bg-darkgray rounded-3xl p-8 shadow-sm border border-gray-100 dark:border-gray-800">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
            <p className="text-gray-500 font-medium">Loading history...</p>
          </div>
        ) : activities.length === 0 ? (
          <div className="py-20 text-center">
            <div className="w-20 h-20 bg-gray-50 dark:bg-gray-900 rounded-full flex items-center justify-center mx-auto mb-6">
              <Icon icon="solar:history-linear" className="text-gray-300" height={40} />
            </div>
            <h3 className="text-xl font-bold text-dark dark:text-white mb-2">No activity recorded</h3>
            <p className="text-gray-500">Your account actions will appear here automatically.</p>
          </div>
        ) : (
          <div className="space-y-8 relative before:absolute before:left-[19px] before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-100 dark:before:bg-gray-800">
            {activities.map((item) => {
              const { icon, color } = getIcon(item.action);
              return (
                <div key={item.id} className="relative pl-12 group">
                  <div className={`absolute left-0 top-0 w-10 h-10 rounded-xl bg-white dark:bg-dark border-2 border-gray-100 dark:border-gray-800 flex items-center justify-center z-1 ${color} shadow-sm group-hover:scale-110 transition-transform`}>
                    <Icon icon={icon} height={20} />
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <h4 className="font-bold text-dark dark:text-white uppercase text-xs tracking-widest">
                        {item.action.replace('_', ' ')}
                      </h4>
                      <span className="text-[10px] font-bold text-gray-400 bg-gray-50 dark:bg-gray-900 px-2 py-0.5 rounded uppercase">
                        {formatDate(item.createdAt)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default ActivityPage
