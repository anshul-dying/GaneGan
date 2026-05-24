'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { usePlayerStore } from '@/store/usePlayerStore';
import { useTerms } from '@/hooks/useTerms';
import { api } from '@/lib/api';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { User, Lock, AlertTriangle, Sparkles, Wand2 } from 'lucide-react';
import { UpdateProfileSchema, UpdatePasswordSchema } from '@repo/contracts';

export default function SettingsPage() {
  const { user, updateUser, logout } = useAuthStore();
  const { isBrainrotMode, toggleBrainrotMode } = usePlayerStore();
  const { t } = useTerms();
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

  useEffect(() => {
    if (!user) {
      router.push('/login');
    } else {
      /* eslint-disable react-hooks/set-state-in-effect */
      setName(user.name || '');
      setEmail(user.email || '');
      /* eslint-enable react-hooks/set-state-in-effect */
    }
  }, [user, router]);

  if (!user) {
    return null;
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true);
    setMessage(null);
    try {
      const preferredLanguages = user.preferredLanguages || [];
      const preferredArtists = user.preferredArtists || [];
      const preferredArtistMbids = user.preferredArtistMbids || [];
      
      // Client-side validation
      const validation = UpdateProfileSchema.safeParse({ name, email, preferredLanguages, preferredArtists, preferredArtistMbids });
      if (!validation.success) {
        setMessage({ type: 'error', text: validation.error.errors[0].message });
        setProfileLoading(false);
        return;
      }

      const updatedUser = await api.updateProfile(name, email, preferredLanguages, preferredArtists, preferredArtistMbids);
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
      <h1 className="text-3xl font-bold">{t('navSettings')}</h1>

      {message && (
        <div className={`p-4 rounded-md ${message.type === 'success' ? 'bg-green-500/10 text-green-500 border border-green-500/50' : 'bg-red-500/10 text-red-500 border border-red-500/50'}`}>
          {message.text}
        </div>
      )}

      {/* App Preferences Section */}
      <section className="bg-zinc-900/40 border border-zinc-800 rounded-lg overflow-hidden backdrop-blur-md">
        <div className="p-6 border-b border-zinc-800 flex items-center gap-3">
          <Sparkles className="text-green-500 animate-pulse" />
          <h2 className="text-xl font-semibold">App Preferences</h2>
        </div>
        <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <h3 className="text-lg font-medium text-white flex items-center gap-2">
              Brainrot Mode (Cyber-Rizz Theme)
              {isBrainrotMode && (
                <span className="bg-green-500/20 text-green-400 text-xs px-2 py-0.5 rounded-full font-bold uppercase tracking-wider animate-pulse">
                  Active
                </span>
              )}
            </h3>
            <p className="text-zinc-400 text-sm max-w-xl">
              Enables maximum skibidi factor, renaming interface controls into futuristic, high-aura slang (e.g. "Sigma Lair", "Aura Vault", "Mew Mode"). Toggle off for standard music player terminology.
            </p>
          </div>
          <button
            onClick={toggleBrainrotMode}
            aria-label="Toggle Brainrot Mode"
            className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-green-500/50 ${
              isBrainrotMode ? 'bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.5)]' : 'bg-zinc-700'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                isBrainrotMode ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </section>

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

      {/* Music Taste & Personalization Section */}
      <section className="bg-zinc-900/20 border border-zinc-800 rounded-2xl overflow-hidden backdrop-blur-md relative p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 glass-panel">
        <div className="absolute top-0 right-0 -mr-24 -mt-24 w-80 h-80 bg-purple-500/10 rounded-full blur-[100px] pointer-events-none breathing-glow" />
        
        <div className="space-y-2 relative z-10">
          <div className="flex items-center gap-2">
            <Wand2 className="w-5 h-5 text-purple-400 animate-pulse" />
            <span className="text-[10px] sm:text-xs uppercase tracking-widest font-black text-purple-400">High-Aura Taste Synthesizer</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white">
            {isBrainrotMode ? "Sigma Audio Personalizer 🔮" : "Dynamic Music Personalization"}
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-xl leading-relaxed">
            {isBrainrotMode 
              ? "Re-tune your music dials, follow top artists, pick genres & mood gradients, and compile a brand-new synthesized audio universe." 
              : "Re-run our full-scale visual personalization flow to adjust your languages, artists, visual genres, and situational moods to instantly rebuild your homepage mixes."
            }
          </p>
        </div>

        <Link
          href="/onboarding"
          className="relative group bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-extrabold px-8 py-3.5 rounded-full hover:scale-105 transition-all duration-300 shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40 text-center flex-shrink-0 text-sm cursor-pointer z-10"
        >
          <span className="relative z-10 flex items-center justify-center gap-2">
            {isBrainrotMode ? "Synthesize My Aura ✨" : "Tune Taste Profile ✨"}
          </span>
          <div className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </Link>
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
