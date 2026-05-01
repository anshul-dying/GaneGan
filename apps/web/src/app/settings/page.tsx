'use client';

import { useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { api } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { User, Lock, Trash2, AlertTriangle } from 'lucide-react';
import { UpdateProfileSchema, UpdatePasswordSchema } from '@repo/contracts';

export default function SettingsPage() {
  const { user, updateUser, logout } = useAuthStore();
  const router = useRouter();
  
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  if (!user) {
    router.push('/login');
    return null;
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true);
    setMessage(null);
    try {
      // Client-side validation
      const validation = UpdateProfileSchema.safeParse({ name, email });
      if (!validation.success) {
        setMessage({ type: 'error', text: validation.error.errors[0].message });
        setProfileLoading(false);
        return;
      }

      const updatedUser = await api.updateProfile(name, email);
      updateUser(updatedUser);
      setMessage({ type: 'success', text: 'Profile updated successfully' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to update profile' });
    } finally {
      setProfileLoading(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match' });
      return;
    }
    setPasswordLoading(true);
    setMessage(null);
    try {
      // Client-side validation
      const validation = UpdatePasswordSchema.safeParse({ currentPassword, newPassword });
      if (!validation.success) {
        setMessage({ type: 'error', text: validation.error.errors[0].message });
        setPasswordLoading(false);
        return;
      }

      await api.updatePassword(currentPassword, newPassword);
      setMessage({ type: 'success', text: 'Password updated successfully' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to update password' });
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleteLoading(true);
    try {
      await api.deleteAccount();
      logout();
      router.push('/');
    } catch (err: any) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to delete account' });
      setDeleteLoading(false);
      setShowDeleteConfirm(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-20">
      <h1 className="text-3xl font-bold">Settings</h1>

      {message && (
        <div className={`p-4 rounded-md ${message.type === 'success' ? 'bg-green-500/10 text-green-500 border border-green-500/50' : 'bg-red-500/10 text-red-500 border border-red-500/50'}`}>
          {message.text}
        </div>
      )}

      {/* Profile Section */}
      <section className="bg-zinc-900/40 border border-zinc-800 rounded-lg overflow-hidden">
        <div className="p-6 border-b border-zinc-800 flex items-center gap-3">
          <User className="text-zinc-400" />
          <h2 className="text-xl font-semibold">Profile</h2>
        </div>
        <form onSubmit={handleUpdateProfile} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm text-zinc-400">Name</label>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500/50"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-zinc-400">Email</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500/50"
              />
            </div>
          </div>
          <button 
            type="submit"
            disabled={profileLoading}
            className="bg-white text-black font-bold px-6 py-2 rounded-full hover:scale-105 transition disabled:opacity-50"
          >
            {profileLoading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </section>

      {/* Password Section */}
      <section className="bg-zinc-900/40 border border-zinc-800 rounded-lg overflow-hidden">
        <div className="p-6 border-b border-zinc-800 flex items-center gap-3">
          <Lock className="text-zinc-400" />
          <h2 className="text-xl font-semibold">Change Password</h2>
        </div>
        <form onSubmit={handleUpdatePassword} className="p-6 space-y-4">
          <div className="space-y-2 max-w-md">
            <label className="text-sm text-zinc-400">Current Password</label>
            <input 
              type="password" 
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500/50"
              required
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm text-zinc-400">New Password</label>
              <input 
                type="password" 
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500/50"
                required
                minLength={6}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-zinc-400">Confirm New Password</label>
              <input 
                type="password" 
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500/50"
                required
              />
            </div>
          </div>
          <button 
            type="submit"
            disabled={passwordLoading}
            className="bg-white text-black font-bold px-6 py-2 rounded-full hover:scale-105 transition disabled:opacity-50"
          >
            {passwordLoading ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </section>

      {/* Danger Zone */}
      <section className="bg-red-900/10 border border-red-900/30 rounded-lg overflow-hidden">
        <div className="p-6 border-b border-red-900/30 flex items-center gap-3">
          <AlertTriangle className="text-red-500" />
          <h2 className="text-xl font-semibold text-red-500">Danger Zone</h2>
        </div>
        <div className="p-6 space-y-4">
          <p className="text-zinc-400">
            Once you delete your account, there is no going back. Please be certain.
          </p>
          {!showDeleteConfirm ? (
            <button 
              onClick={() => setShowDeleteConfirm(true)}
              className="bg-red-600 text-white font-bold px-6 py-2 rounded-full hover:bg-red-700 transition"
            >
              Delete Account
            </button>
          ) : (
            <div className="flex items-center gap-4 p-4 bg-red-900/20 border border-red-900/50 rounded-md">
              <p className="flex-1 font-semibold">Are you absolutely sure?</p>
              <button 
                onClick={() => setShowDeleteConfirm(false)}
                className="text-zinc-400 hover:text-white"
              >
                Cancel
              </button>
              <button 
                onClick={handleDeleteAccount}
                disabled={deleteLoading}
                className="bg-red-600 text-white font-bold px-4 py-2 rounded-md hover:bg-red-700 transition disabled:opacity-50"
              >
                {deleteLoading ? 'Deleting...' : 'Yes, Delete My Account'}
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
