"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "@iconify/react";

interface Activity {
  id: string;
  action: string;
  description: string;
  createdAt: string;
}

const DailyActivity = () => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActivity = async () => {
      try {
        const token = localStorage.getItem('saas_auth_token');
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const response = await fetch(`${API_URL}/dashboard/user`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          setActivities(data.recentActivity);
        }
      } catch (err) {
        console.error('Failed to fetch activity');
      } finally {
        setLoading(false);
      }
    };

    fetchActivity();
  }, []);

  const getColorClass = (action: string) => {
    switch (action) {
      case 'PROJECT_CREATED': return 'bg-primary';
      case 'PAYMENT_SUCCESS': return 'bg-success';
      case 'LOGIN': return 'bg-secondary';
      default: return 'bg-warning';
    }
  };

  const getTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="rounded-xl h-full shadow-xs bg-white dark:bg-darkgray p-8 relative w-full words-break">
      <h5 className="text-lg card-title mb-8 font-bold text-dark dark:text-white">Recent Activity</h5>

      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
        </div>
      ) : activities.length === 0 ? (
        <div className="text-center py-8 text-gray-500 text-sm">
          No recent activity found.
        </div>
      ) : (
        <div className="flex flex-col">
          <ul>
            {activities.map((item, index) => (
              <li key={item.id}>
                <div className="flex gap-4 min-h-16">
                  <div className="w-16">
                    <p className="text-xs text-gray-500">{getTime(item.createdAt)}</p>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className={`rounded-full ${getColorClass(item.action)} p-1.5 w-fit`}></div>
                    {index !== activities.length - 1 && (
                      <div className="h-full w-px bg-gray-200 dark:bg-gray-700"></div>
                    )}
                  </div>
                  <div className="flex-1 pb-6">
                    <p className="text-sm font-semibold text-dark dark:text-white text-start">
                      {item.action.replace('_', ' ')}
                    </p>
                    <p className="text-xs text-gray-500 text-start mt-1">
                      {item.description}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default DailyActivity;
