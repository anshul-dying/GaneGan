'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { usePlayerStore } from '@/store/usePlayerStore';
import { useTerms } from '@/hooks/useTerms';
import { api } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { User, Lock, AlertTriangle, Sparkles } from 'lucide-react';
import { UpdateProfileSchema, UpdatePasswordSchema } from '@repo/contracts';

export default function SettingsPage() {
  const { user, updateUser, logout } = useAuthStore();
  const { isBrainrotMode, toggleBrainrotMode } = usePlayerStore();
  const { t } = useTerms();
  const router = useRouter();
  
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [preferredLanguages, setPreferredLanguages] = useState<string[]>(user?.preferredLanguages || []);
  const [preferredArtists, setPreferredArtists] = useState<string[]>(user?.preferredArtists || []);
  const [newArtist, setNewArtist] = useState('');
  
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [profileLoading, setProfileLoading] = useState(false);
  const [tasteLoading, setTasteLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    if (!user) {
      router.push('/login');
    } else {
      setName(user.name || '');
      setEmail(user.email || '');
      setPreferredLanguages(user.preferredLanguages || []);
      setPreferredArtists(user.preferredArtists || []);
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
      // Client-side validation
      const validation = UpdateProfileSchema.safeParse({ name, email, preferredLanguages, preferredArtists });
      if (!validation.success) {
        setMessage({ type: 'error', text: validation.error.errors[0].message });
        setProfileLoading(false);
        return;
      }

      const updatedUser = await api.updateProfile(name, email, preferredLanguages, preferredArtists);
      updateUser(updatedUser);
      setMessage({ type: 'success', text: 'Profile updated successfully' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to update profile' });
    } finally {
      setProfileLoading(false);
    }
  };

  const handleUpdateTaste = async (e: React.FormEvent) => {
    e.preventDefault();
    setTasteLoading(true);
    setMessage(null);
    try {
      const updatedUser = await api.updateProfile(name, email, preferredLanguages, preferredArtists);
      updateUser(updatedUser);
      setMessage({ type: 'success', text: 'Personalized music taste updated successfully' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to update music taste' });
    } finally {
      setTasteLoading(false);
    }
  };

  const handleAddArtist = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const artist = newArtist.trim();
    if (artist && !preferredArtists.includes(artist)) {
      setPreferredArtists([...preferredArtists, artist]);
    }
    setNewArtist('');
  };

  const handleRemoveArtist = (artistToRemove: string) => {
    setPreferredArtists(preferredArtists.filter(artist => artist !== artistToRemove));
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
      <section className="bg-zinc-900/40 border border-zinc-800 rounded-lg overflow-hidden backdrop-blur-md">
        <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Sparkles className="text-emerald-400 animate-pulse" />
            <h2 className="text-xl font-semibold text-white">
              {isBrainrotMode ? "Vibe Curation & Music Taste" : "Music Taste & Personalization"}
            </h2>
          </div>
        </div>
        <form onSubmit={handleUpdateTaste} className="p-6 space-y-6">
          {/* Preferred Languages */}
          <div className="space-y-3">
            <h3 className="text-base font-semibold text-white">
              {isBrainrotMode ? "Select Music Aura Dialects (Languages)" : "Preferred Music Languages"}
            </h3>
            <p className="text-xs text-zinc-400">
              Customize which language tracks show up in your recommendations and mixes on the homepage shelf.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {['Hindi', 'English', 'Punjabi', 'Telugu', 'Tamil', 'Kannada', 'Marathi', 'Gujarati', 'Bengali', 'Bhojpuri', 'Malayalam', 'Odia', 'Rajasthani', 'Haryanvi', 'Assamese', 'Urdu', 'Sanskrit', 'Arabic', 'Spanish', 'French', 'Korean', 'Japanese'].map((lang) => {
                const isSelected = preferredLanguages.includes(lang);
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => {
                      if (isSelected) {
                        setPreferredLanguages(preferredLanguages.filter(l => l !== lang));
                      } else {
                        setPreferredLanguages([...preferredLanguages, lang]);
                      }
                    }}
                    className={`px-4 py-2 rounded-full text-xs font-semibold border transition cursor-pointer select-none ${
                      isSelected
                        ? 'bg-emerald-500 text-black border-transparent font-bold shadow-[0_0_10px_rgba(16,185,129,0.25)] hover:scale-[1.03]'
                        : 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-700 hover:text-white'
                    }`}
                  >
                    {lang}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Preferred Artists */}
          <div className="space-y-3">
            <h3 className="text-base font-semibold text-white">
              {isBrainrotMode ? "Sigma Chef Creators (Favorite Artists)" : "Favorite Artists"}
            </h3>
            <p className="text-xs text-zinc-400">
              Type the names of your favorite artists and press Enter or click Add to curate your recommendation shelf.
            </p>
            <div className="flex gap-2 max-w-md">
              <input
                type="text"
                value={newArtist}
                onChange={(e) => setNewArtist(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddArtist();
                  }
                }}
                placeholder={isBrainrotMode ? "Add a legendary artist..." : "e.g. Arijit Singh, Taylor Swift"}
                className="flex-1 bg-zinc-800 border border-zinc-700 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500/50 text-sm text-white"
              />
              <button
                type="button"
                onClick={() => handleAddArtist()}
                className="bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white text-sm px-4 py-2 rounded-md font-bold transition cursor-pointer"
              >
                Add
              </button>
            </div>

            {/* Favorite Artists Tags Grid */}
            {preferredArtists.length > 0 ? (
              <div className="flex flex-wrap gap-2 pt-2">
                {preferredArtists.map((artist) => (
                  <div
                    key={artist}
                    className="bg-zinc-800/80 border border-zinc-700 rounded-full px-3 py-1.5 text-xs text-zinc-200 flex items-center gap-2 shadow-sm"
                  >
                    <span>{artist}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveArtist(artist)}
                      className="w-4 h-4 rounded-full bg-zinc-700 hover:bg-rose-600 hover:text-white flex items-center justify-center text-[10px] font-bold transition cursor-pointer"
                      title={`Remove ${artist}`}
                    >
                      &times;
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-zinc-500 italic pt-1">No favorite artists added yet.</p>
            )}
          </div>

          {/* Submit button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={tasteLoading}
              className="bg-emerald-500 text-black font-extrabold px-6 py-2.5 rounded-full hover:scale-105 transition disabled:opacity-50 shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 cursor-pointer"
            >
              {tasteLoading ? 'Saving Taste...' : 'Save Taste Preferences'}
            </button>
          </div>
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
