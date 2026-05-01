'use client'

import { useState, useEffect } from 'react'
import { Icon } from '@iconify/react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { API_URL } from '@/lib/constants'
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "react-hot-toast"

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  avatarUrl: string;
  createdAt: string;
}

interface Team {
  id: string;
  name: string;
  ownerId: string;
  members: TeamMember[];
}

const TeamPage = () => {
  const [team, setTeam] = useState<Team | null>(null)
  const [loading, setLoading] = useState(true)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviting, setInviting] = useState(false)
  const [isInviteOpen, setIsInviteOpen] = useState(false)

  const fetchTeam = async () => {
    try {
      const token = localStorage.getItem('saas_auth_token');
      const res = await fetch(`${API_URL}/teams`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setTeam(data);
      }
    } catch (err) {
      console.error('Failed to fetch team');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeam();
  }, []);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviting(true);
    try {
      const token = localStorage.getItem('saas_auth_token');
      const res = await fetch(`${API_URL}/teams/invite`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ email: inviteEmail }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success('Member added successfully');
        setInviteEmail('');
        setIsInviteOpen(false);
        fetchTeam();
      } else {
        toast.error(data.message || 'Failed to invite member');
      }
    } catch (err) {
      toast.error('Failed to invite member');
    } finally {
      setInviting(false);
    }
  };

  const handleRemove = async (memberId: string) => {
    if (!confirm('Are you sure you want to remove this member?')) return;
    try {
      const token = localStorage.getItem('saas_auth_token');
      const res = await fetch(`${API_URL}/teams/members/${memberId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        toast.success('Member removed');
        fetchTeam();
      }
    } catch (err) {
      toast.error('Failed to remove member');
    }
  };

  if (loading) {
    return (
      <div className="p-8 max-w-6xl mx-auto">
        <Skeleton className="h-10 w-48 mb-4" />
        <Skeleton className="h-4 w-96 mb-10" />
        <div className="space-y-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full rounded-2xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-extrabold text-dark dark:text-white mb-2 tracking-tight">
            {team?.name || 'Team Management'}
          </h1>
          <p className="text-gray-500 text-sm">Manage your team members, roles, and permissions.</p>
        </div>
        
        <Dialog open={isInviteOpen} onOpenChange={setIsInviteOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-xl px-6 py-6 font-bold shadow-lg shadow-primary/20 hover:scale-105 transition-transform flex items-center gap-2">
              <Icon icon="solar:user-plus-bold-duotone" height={20} />
              Invite Member
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black">Invite Member</DialogTitle>
              <DialogDescription>
                Enter the email of the person you want to add to your team.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleInvite}>
              <div className="grid gap-4 py-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="email" className="font-bold">Email Address</Label>
                  <Input 
                    id="email" 
                    placeholder="name@example.com" 
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    required
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" className="w-full font-bold" disabled={inviting}>
                  {inviting ? 'Inviting...' : 'Send Invitation'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white dark:bg-darkgray rounded-3xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50 dark:bg-gray-900/50 border-b border-gray-100 dark:border-gray-800">
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Member</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Role</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Joined</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {team?.members.map((member) => {
                const isOwner = member.id === team.ownerId;
                return (
                  <tr key={member.id} className="group hover:bg-gray-50/50 dark:hover:bg-gray-900/50 transition-colors">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <Avatar className="h-10 w-10 border-2 border-white dark:border-gray-800 shadow-sm">
                          <AvatarImage src={member.avatarUrl} />
                          <AvatarFallback className="bg-primary/10 text-primary font-bold">
                            {member.name ? member.name.substring(0, 2).toUpperCase() : '??'}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h4 className="text-sm font-bold text-dark dark:text-white">{member.name || 'Invited User'}</h4>
                          <p className="text-xs text-gray-500">{member.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                        isOwner ? 'bg-primary/10 text-primary' : 'bg-gray-100 dark:bg-gray-800 text-gray-500'
                      }`}>
                        {isOwner ? 'Owner' : 'Member'}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-xs font-semibold text-gray-500">
                        {new Date(member.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      {!isOwner && (
                        <button 
                          onClick={() => handleRemove(member.id)}
                          className="p-2 text-gray-400 hover:text-error transition-colors"
                        >
                          <Icon icon="solar:trash-bin-minimalistic-bold-duotone" height={20} />
                        </button>
                      )}
                      {isOwner && (
                        <span className="text-[10px] font-bold text-gray-300 uppercase tracking-tighter">Owner</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-blue-50 dark:bg-blue-900/10 p-6 rounded-3xl border border-blue-100 dark:border-blue-900/20">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-100 dark:bg-blue-800/20 text-blue-600 dark:text-blue-400 rounded-xl">
              <Icon icon="solar:shield-check-bold-duotone" height={24} />
            </div>
            <h3 className="font-bold text-blue-900 dark:text-blue-100 uppercase text-xs tracking-widest">Role Permissions</h3>
          </div>
          <p className="text-xs text-blue-700 dark:text-blue-300 leading-relaxed">
            Need custom permissions for your team? Upgrade to the <strong>Enterprise Plan</strong> to create custom roles and granular access control.
          </p>
          <button className="mt-4 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">Compare plans →</button>
        </div>
        
        <div className="bg-gray-50 dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-xl">
                <Icon icon="solar:share-circle-bold-duotone" height={24} />
                </div>
                <h3 className="font-bold text-gray-900 dark:text-gray-100 uppercase text-xs tracking-widest">Share Workspace</h3>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed">
                Allow other teams to view your analytics without giving them full access to your workspace.
            </p>
            <button className="mt-4 text-xs font-bold text-primary hover:underline">Manage shared links →</button>
        </div>
      </div>
    </div>
  )
}

export default TeamPage
