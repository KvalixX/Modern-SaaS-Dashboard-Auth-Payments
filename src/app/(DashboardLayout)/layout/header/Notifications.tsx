'use client'

import { useState, useEffect } from 'react'
import { Icon } from '@iconify/react'
import Link from 'next/link'
import SimpleBar from 'simplebar-react'
import 'simplebar-react/dist/simplebar.min.css'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu'

interface Activity {
  id: string;
  action: string;
  description: string;
  createdAt: string;
}

const Notifications = () => {
  const [notifications, setNotifications] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const token = localStorage.getItem('saas_auth_token');
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const response = await fetch(`${API_URL}/dashboard/user`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          setNotifications(data.recentActivity || []);
        }
      } catch (err) {
        console.error('Failed to fetch notifications');
      } finally {
        setLoading(false)
      }
    }

    fetchNotifications()
    // Poll every 30 seconds for new notifications
    const interval = setInterval(fetchNotifications, 30000)
    return () => clearInterval(interval)
  }, [])

  const getTimeAgo = (dateStr: string) => {
    const date = new Date(dateStr)
    const now = new Date()
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000)
    
    if (diff < 60) return 'Just now'
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
    return date.toLocaleDateString()
  }

  return (
    <div className='relative group/menu px-15'>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <div className='relative'>
            <span className='relative after:absolute after:w-10 after:h-10 after:rounded-full hover:text-primary after:-top-1/2 hover:after:bg-lightprimary rounded-full flex justify-center items-center cursor-pointer group-hover/menu:after:bg-lightprimary group-hover/menu:text-primary'>
              <Icon icon='tabler:bell-ringing' height={20} />
            </span>
            {notifications.length > 0 && (
              <span className='rounded-full absolute -end-[6px] -top-[5px] text-[10px] h-4 w-4 bg-primary text-white flex justify-center items-center font-bold'>
                {notifications.length}
              </span>
            )}
          </div>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align='end'
          className='w-screen sm:w-[320px] py-4 rounded-xl shadow-xl border border-gray-100 dark:border-gray-800'>
          {/* Header */}
          <div className='flex items-center px-6 justify-between mb-2'>
            <h3 className='text-lg font-bold text-dark dark:text-white'>Notifications</h3>
            <span className='text-[10px] bg-primary/10 text-primary font-black px-2 py-0.5 rounded-full uppercase'>New</span>
          </div>

          {/* Scrollable content */}
          <SimpleBar className='max-h-80 mt-3'>
            {loading ? (
              <div className="p-10 text-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-sm text-gray-500">No new notifications</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50 dark:divide-gray-800">
                {notifications.map((item) => (
                  <DropdownMenuItem key={item.id} asChild>
                    <Link
                      href='#'
                      className='px-6 py-4 flex flex-col items-start group/link w-full hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors'>
                      <div className='flex justify-between w-full mb-1'>
                        <h5 className='text-sm font-bold text-dark dark:text-white group-hover/link:text-primary'>
                          {item.action.replace('_', ' ')}
                        </h5>
                        <span className='text-[10px] text-gray-400 font-medium'>
                          {getTimeAgo(item.createdAt)}
                        </span>
                      </div>
                      <p className='text-xs text-gray-500 line-clamp-2 leading-relaxed'>
                        {item.description}
                      </p>
                    </Link>
                  </DropdownMenuItem>
                ))}
              </div>
            )}
          </SimpleBar>
          
          <div className="px-6 pt-4 mt-2 border-t border-gray-100 dark:border-gray-800">
            <button className="w-full py-2 text-xs font-bold text-primary hover:bg-primary/5 rounded-lg transition-colors">
              View all notifications
            </button>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

export default Notifications
