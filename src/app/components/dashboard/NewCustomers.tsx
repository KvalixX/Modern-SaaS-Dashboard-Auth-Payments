"use client";
import React, { useState, useEffect } from "react";
import { Icon } from "@iconify/react";
import { Progress } from "@/components/ui/progress";

const NewCustomers = () => {
  const [userCount, setUserCount] = useState<number>(0);

  useEffect(() => {
    const fetchStats = async () => {
      const token = localStorage.getItem('saas_auth_token');
      if (!token) return;
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const res = await fetch(`${API_URL}/dashboard/stats`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setUserCount(data.userCount);
        }
      } catch (error) {
        console.error('Error fetching user count:', error);
      }
    };
    fetchStats();
  }, []);

  const goal = 100; // Example goal
  const progress = Math.min((userCount / goal) * 100, 100);

  return (
    <div className="bg-white dark:bg-darkgray rounded-xl shadow-xs p-8">
      <div className="flex items-center gap-4 mb-8">
        <div className="bg-lightsecondary text-secondary p-3 rounded-md">
          <Icon icon="solar:football-outline" height={24} />
        </div>
        <p className="text-lg card-title">Total Users</p>
      </div>

      <div className="flex items-center justify-between mb-3">
        <p className="text-sm text-ld">Active Users</p>
        <p className="text-sm text-ld">{userCount} / {goal}</p>
      </div>

      <Progress
        value={progress}
        className="h-2 bg-lightsecondary [&>div]:bg-secondary"
      />
    </div>
  );
};

export default NewCustomers;
