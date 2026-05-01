"use client";
import React, { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";

const UsageWidget = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('saas_auth_token');
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const response = await fetch(`${API_URL}/dashboard/user`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          setData(await response.json());
        }
      } catch (err) {
        console.error('Failed to fetch usage data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="bg-white dark:bg-darkgray rounded-xl shadow-xs p-8 h-full">
        <div className="flex justify-between items-center mb-8">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-5 w-12" />
        </div>
        <div className="space-y-8">
          <div>
            <div className="flex justify-between mb-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-12" />
            </div>
            <Skeleton className="h-2 w-full" />
          </div>
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  const percentage = data?.projectLimit === Infinity ? 100 : (data?.projectCount / data?.projectLimit) * 100;
  const isLimitReached = data?.projectLimit !== Infinity && data?.projectCount >= data?.projectLimit;

  return (
    <div className="bg-white dark:bg-darkgray rounded-xl shadow-xs p-8 h-full">
      <div className="flex justify-between items-center mb-8">
        <h5 className="text-lg card-title font-bold text-dark dark:text-white">Resource Usage</h5>
        {data?.plan === 'PRO' && (
          <div className="flex items-center gap-1.5 text-warning">
            <Icon icon="solar:crown-minimalistic-bold-duotone" height={20} />
            <span className="text-xs font-bold uppercase tracking-wider">PRO</span>
          </div>
        )}
      </div>

      <div className="space-y-8">
        <div>
          <div className="flex justify-between mb-3">
            <div className="flex items-center gap-2">
              <Icon icon="solar:folder-2-linear" height={18} className="text-primary" />
              <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Projects</p>
            </div>
            <p className="text-sm font-bold text-dark dark:text-white">
              {data?.projectCount} / {data?.projectLimit === Infinity ? '∞' : data?.projectLimit}
            </p>
          </div>
          <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2">
            <div 
              className={`h-2 rounded-full transition-all duration-500 ${isLimitReached ? 'bg-error' : 'bg-primary'}`}
              style={{ width: `${Math.min(percentage, 100)}%` }}
            ></div>
          </div>
          {isLimitReached && (
            <div className="mt-3 flex items-center gap-1.5">
              <span className="text-[10px] font-bold text-error uppercase">Limit Reached</span>
              <Link href="/billing" className="text-[10px] font-bold text-primary hover:underline">
                Upgrade to Pro →
              </Link>
            </div>
          )}
        </div>

        <div className="bg-blue-50 dark:bg-blue-900/10 p-4 rounded-xl border border-blue-100 dark:border-blue-900/20">
          <p className="text-xs font-bold text-blue-700 dark:text-blue-400 mb-3 uppercase tracking-wider">Quick Actions</p>
          <div className="flex gap-2">
            <Link 
              href="/projects" 
              className="flex-1 bg-primary text-white text-center py-2 px-3 rounded-lg text-xs font-bold hover:bg-primary/90 transition-colors flex items-center justify-center gap-1.5"
            >
              <Icon icon="solar:add-circle-linear" height={16} />
              New Project
            </Link>
            {data?.plan === 'FREE' && (
              <Link 
                href="/billing" 
                className="flex-1 border border-warning text-warning text-center py-2 px-3 rounded-lg text-xs font-bold hover:bg-warning/5 transition-colors"
              >
                Go Pro
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UsageWidget;
