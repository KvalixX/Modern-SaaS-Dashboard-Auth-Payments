'use client';
import React, { useState } from 'react';
import { Icon } from "@iconify/react";
import { useAuth } from '@/app/context/AuthContext';

const SettingsPage = () => {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ text: string, severity: 'success' | 'error' } | null>(null);

  const showToast = (text: string, severity: 'success' | 'error') => {
    setToast({ text, severity });
    setTimeout(() => setToast(null), 5000);
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('saas_auth_token');
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const response = await fetch(`${API_URL}/users/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name }),
      });

      if (response.ok) {
        showToast('Profile updated successfully!', 'success');
      } else {
        throw new Error('Failed to update profile');
      }
    } catch (error: any) {
      showToast(error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('saas_auth_token');
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const response = await fetch(`${API_URL}/users/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ password: newPassword }),
      });

      if (response.ok) {
        showToast('Password changed successfully!', 'success');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        throw new Error('Failed to change password');
      }
    } catch (error: any) {
      showToast(error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-10">
        <h1 className="text-3xl font-extrabold text-dark dark:text-white mb-2 tracking-tight">Account Settings</h1>
        <p className="text-gray-500 text-sm">Manage your professional profile and account security</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Profile Card */}
        <div className="lg:col-span-7">
          <div className="bg-white dark:bg-darkgray rounded-3xl p-8 shadow-sm border border-gray-100 dark:border-gray-800">
            <h2 className="text-xl font-bold text-dark dark:text-white mb-8 flex items-center gap-2">
              <Icon icon="solar:user-circle-bold-duotone" className="text-primary" height={24} />
              Personal Information
            </h2>

            <form onSubmit={handleUpdateProfile} className="space-y-8">
              <div className="flex items-center gap-6 p-6 bg-gray-50 dark:bg-gray-900 rounded-2xl">
                <div className="relative group">
                  <div className="w-24 h-24 rounded-2xl bg-primary/10 overflow-hidden border-2 border-white dark:border-gray-800 shadow-xl flex items-center justify-center text-primary">
                    {user?.avatarUrl ? (
                      <img src={user.avatarUrl} alt={user.name || 'User'} className="w-full h-full object-cover" />
                    ) : (
                      <Icon icon="solar:user-bold-duotone" height={48} />
                    )}
                  </div>
                  <button type="button" className="absolute -bottom-2 -right-2 bg-white dark:bg-gray-800 p-2 rounded-lg shadow-lg text-primary border border-gray-100 dark:border-gray-700 hover:scale-110 transition-transform">
                    <Icon icon="solar:camera-bold-duotone" height={18} />
                  </button>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-dark dark:text-white">{user?.name || 'User Name'}</h3>
                  <p className="text-sm text-gray-500 mb-2">{user?.email}</p>
                  <span className="bg-primary/10 text-primary text-[10px] font-black uppercase px-2 py-1 rounded-md tracking-widest">
                    {user?.plan || 'FREE'} Plan
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 ml-1">Full Name</label>
                  <input 
                    type="text" 
                    className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl px-5 py-4 text-dark dark:text-white focus:ring-2 focus:ring-primary transition-all font-semibold"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 ml-1">Email Address</label>
                  <input 
                    type="email" 
                    className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl px-5 py-4 text-gray-400 cursor-not-allowed font-semibold"
                    value={user?.email || ''}
                    disabled
                  />
                  <p className="text-[10px] text-gray-400 mt-2 ml-1 font-bold italic">* Email cannot be changed</p>
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button 
                  type="submit"
                  disabled={loading}
                  className="bg-primary text-white px-8 py-4 rounded-xl font-bold shadow-lg shadow-primary/20 hover:shadow-primary/30 hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-2"
                >
                  {loading && <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Security Card */}
        <div className="lg:col-span-5">
          <div className="bg-white dark:bg-darkgray rounded-3xl p-8 shadow-sm border border-gray-100 dark:border-gray-800 h-full">
            <h2 className="text-xl font-bold text-dark dark:text-white mb-8 flex items-center gap-2">
              <Icon icon="solar:shield-keyhole-bold-duotone" className="text-error" height={24} />
              Account Security
            </h2>

            <form onSubmit={handleChangePassword} className="space-y-6">
              <p className="text-sm text-gray-500 mb-6 leading-relaxed">
                Ensure your account is using a long, random password to stay secure.
              </p>
              
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 ml-1">New Password</label>
                <input 
                  type="password" 
                  className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl px-5 py-4 text-dark dark:text-white focus:ring-2 focus:ring-error transition-all font-semibold"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 ml-1">Confirm Password</label>
                <input 
                  type="password" 
                  className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl px-5 py-4 text-dark dark:text-white focus:ring-2 focus:ring-error transition-all font-semibold"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>

              <div className="pt-4">
                <button 
                  type="submit"
                  disabled={loading || !newPassword}
                  className="w-full bg-error text-white py-4 rounded-xl font-bold shadow-lg shadow-error/20 hover:shadow-error/30 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading && <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>}
                  Update Password
                </button>
              </div>
            </form>

            <div className="mt-12 pt-8 border-t border-gray-50 dark:border-gray-800">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-error/10 text-error rounded-lg">
                  <Icon icon="solar:danger-bold-duotone" height={18} />
                </div>
                <h3 className="text-sm font-black text-error uppercase tracking-widest">Danger Zone</h3>
              </div>
              <p className="text-[11px] text-gray-400 mb-6 font-semibold">
                Once you delete your account, there is no going back. All your projects will be permanently removed.
              </p>
              <button className="text-[10px] font-black text-error uppercase border border-error/30 px-4 py-2 rounded-lg hover:bg-error/5 transition-colors tracking-widest">
                Delete My Account
              </button>
            </div>
          </div>
        </div>

        {/* API Keys Card */}
        <div className="lg:col-span-12">
          <div className="bg-white dark:bg-darkgray rounded-3xl p-8 shadow-sm border border-gray-100 dark:border-gray-800">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-xl font-bold text-dark dark:text-white flex items-center gap-2">
                <Icon icon="solar:code-bold-duotone" className="text-warning" height={24} />
                API Key Management
              </h2>
              <button className="bg-primary/10 text-primary px-4 py-2 rounded-xl text-xs font-bold hover:bg-primary/20 transition-colors flex items-center gap-2">
                <Icon icon="solar:add-circle-bold-duotone" />
                Generate New Key
              </button>
            </div>

            <div className="space-y-4">
              <div className="p-6 bg-gray-50 dark:bg-gray-900 rounded-2xl flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white dark:bg-dark rounded-xl shadow-sm border border-gray-100 dark:border-gray-800">
                    <Icon icon="solar:key-minimalistic-bold-duotone" className="text-warning" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-dark dark:text-white mb-1">Production Key</h4>
                    <div className="flex items-center gap-2">
                      <code className="text-[10px] bg-gray-200 dark:bg-gray-800 px-2 py-0.5 rounded text-gray-500">pk_live_************************4242</code>
                      <button className="text-primary hover:scale-110 transition-transform">
                        <Icon icon="solar:copy-bold-duotone" height={14} />
                      </button>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Last used: 2h ago</span>
                  <button className="p-2 text-gray-400 hover:text-error transition-colors opacity-0 group-hover:opacity-100">
                    <Icon icon="solar:trash-bin-minimalistic-bold-duotone" height={18} />
                  </button>
                </div>
              </div>

              <div className="p-6 bg-gray-50 dark:bg-gray-900 rounded-2xl flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white dark:bg-dark rounded-xl shadow-sm border border-gray-100 dark:border-gray-800">
                    <Icon icon="solar:key-minimalistic-bold-duotone" className="text-success" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-dark dark:text-white mb-1">Test Key</h4>
                    <div className="flex items-center gap-2">
                      <code className="text-[10px] bg-gray-200 dark:bg-gray-800 px-2 py-0.5 rounded text-gray-500">pk_test_************************9999</code>
                      <button className="text-primary hover:scale-110 transition-transform">
                        <Icon icon="solar:copy-bold-duotone" height={14} />
                      </button>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Last used: Never</span>
                  <button className="p-2 text-gray-400 hover:text-error transition-colors opacity-0 group-hover:opacity-100">
                    <Icon icon="solar:trash-bin-minimalistic-bold-duotone" height={18} />
                  </button>
                </div>
              </div>
            </div>
            
            <div className="mt-8 p-4 bg-warning/5 border border-warning/10 rounded-2xl flex items-start gap-3">
              <Icon icon="solar:info-circle-bold-duotone" className="text-warning mt-0.5" height={20} />
              <p className="text-xs text-warning/80 font-medium leading-relaxed">
                Your API keys carry full access to your account data. Never share them or expose them in client-side code. Use environment variables to keep them secure.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-8 right-8 z-[100] p-4 rounded-2xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-bottom-5 duration-300 ${toast.severity === 'success' ? 'bg-success text-white' : 'bg-error text-white'}`}>
          <Icon icon={toast.severity === 'success' ? "solar:check-circle-bold-duotone" : "solar:danger-bold-duotone"} height={24} />
          <p className="font-bold text-sm pr-4">{toast.text}</p>
          <button onClick={() => setToast(null)} className="opacity-70 hover:opacity-100 transition-opacity">
            <Icon icon="solar:close-circle-linear" height={20} />
          </button>
        </div>
      )}
    </div>
  );
};

export default SettingsPage;
