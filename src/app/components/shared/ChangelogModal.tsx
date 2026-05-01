'use client'

import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogTrigger
} from "@/components/ui/dialog"
import { Button } from '@/components/ui/button'
import { Icon } from '@iconify/react'

const UPDATES = [
  {
    date: 'Oct 2023',
    version: 'v2.4.0',
    title: 'Advanced Team Management',
    description: 'You can now invite, manage roles, and remove team members directly from your dashboard.',
    icon: 'solar:users-group-rounded-bold-duotone',
    color: 'text-primary bg-primary/10'
  },
  {
    date: 'Sep 2023',
    version: 'v2.3.5',
    title: 'Stripe Tax Integration',
    description: 'Automatic tax calculation is now supported for all subscription plans.',
    icon: 'solar:bill-list-bold-duotone',
    color: 'text-success bg-success/10'
  },
  {
    date: 'Aug 2023',
    version: 'v2.3.0',
    title: 'Command Palette (Beta)',
    description: 'Press Cmd+K from anywhere to search projects, settings, and navigation.',
    icon: 'solar:keyboard-bold-duotone',
    color: 'text-secondary bg-secondary/10'
  }
]

export const ChangelogModal = () => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-gray-500 hover:text-primary transition-colors rounded-lg hover:bg-gray-50 dark:hover:bg-gray-900/50">
            <Icon icon="solar:rocket-bold-duotone" height={16} />
            What's New
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black">Changelog</DialogTitle>
          <DialogDescription>
            Stay up to date with the latest features and improvements to Kvalix.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 my-6 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
            {UPDATES.map((update, index) => (
                <div key={index} className="relative pl-8 border-l-2 border-gray-100 dark:border-gray-800 pb-6 last:pb-0">
                    <div className="absolute -left-[9px] top-0 h-4 w-4 rounded-full border-2 border-white dark:border-darkgray bg-primary shadow-sm"></div>
                    <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-black text-primary uppercase tracking-widest">{update.version}</span>
                        <span className="text-[10px] font-bold text-gray-400">{update.date}</span>
                    </div>
                    <div className="bg-gray-50/50 dark:bg-gray-900/30 p-4 rounded-2xl border border-gray-100 dark:border-gray-800">
                        <div className="flex items-center gap-3 mb-2">
                            <div className={`p-1.5 rounded-lg ${update.color}`}>
                                <Icon icon={update.icon} height={18} />
                            </div>
                            <h4 className="text-sm font-bold text-dark dark:text-white">{update.title}</h4>
                        </div>
                        <p className="text-xs text-gray-500 leading-relaxed">
                            {update.description}
                        </p>
                    </div>
                </div>
            ))}
        </div>
        
        <div className="bg-primary/5 p-4 rounded-2xl border border-primary/10 text-center">
            <p className="text-xs text-primary font-bold">Want to suggest a feature? Click the feedback button below!</p>
        </div>
      </DialogContent>
    </Dialog>
  )
}
