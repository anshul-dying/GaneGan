'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Star, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';

interface FeedbackModalProps {
  onClose: () => void;
}

export function FeedbackModal({ onClose }: FeedbackModalProps) {
  const { user } = useAuthStore();
  
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const feedbackSheetUrl = process.env.NEXT_PUBLIC_FEEDBACK_SHEET_URL;

  useEffect(() => {
    let active = true;
    requestAnimationFrame(() => {
      if (active) setMounted(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Pre-fill user details if logged in
  useEffect(() => {
    if (user) {
      const timer = setTimeout(() => {
        setName((prev) => prev || user.name || '');
        setEmail((prev) => prev || user.email || '');
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim() || name.toLowerCase() === 'anonymous') {
      setStatus('error');
      setErrorMessage('Name is mandatory and cannot be anonymous.');
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      setStatus('error');
      setErrorMessage('A valid email address is mandatory.');
      return;
    }

    if (!message.trim()) {
      setStatus('error');
      setErrorMessage('Feedback message is mandatory.');
      return;
    }

    if (!feedbackSheetUrl) {
      setStatus('error');
      setErrorMessage('Feedback URL is not configured. Please add NEXT_PUBLIC_FEEDBACK_SHEET_URL in apps/web/.env.local');
      return;
    }

    setIsLoading(true);
    setStatus('idle');
    setErrorMessage('');

    try {
      // Apps Script web app requests must be done with POST and no-cors mode, 
      // but if we want to read JSON responses, they require CORS. 
      // Apps Script redirect handling is best solved by simple fetch.
      await fetch(feedbackSheetUrl, {
        method: 'POST',
        mode: 'no-cors', // Standard Apps Script cross-origin POST works via no-cors
        headers: {
          'Content-Type': 'text/plain', // Use text/plain or no headers to avoid pre-flight issues with Apps Script
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          rating,
          message: message.trim(),
        }),
      });

      // With no-cors, response.ok will be false and status will be 0, but the data will be sent successfully.
      // So we assume success if no actual network error occurs.
      setStatus('success');
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (err: any) {
      console.error('Error submitting feedback:', err);
      setStatus('error');
      setErrorMessage('Failed to send feedback. Please check your network connection.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-zinc-950 rounded-2xl p-6 w-full max-w-md space-y-5 border border-zinc-800/80 shadow-2xl shadow-emerald-500/10">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2 bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
            Share Your Feedback
          </h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-white transition cursor-pointer">
            <X size={22} />
          </button>
        </div>

        {status === 'success' ? (
          <div className="flex flex-col items-center justify-center py-8 text-center space-y-3">
            <div className="bg-emerald-500/20 text-emerald-400 p-4 rounded-full animate-bounce">
              <CheckCircle size={48} />
            </div>
            <h3 className="text-lg font-bold text-white">Thank You!</h3>
            <p className="text-zinc-400 text-sm">Your feedback has been submitted successfully directly to our sheet.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {!feedbackSheetUrl && (
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3 flex items-start gap-2.5 text-amber-400 text-xs leading-relaxed">
                <Info size={18} className="flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Setup Note:</span> Set <code className="bg-black/30 px-1 py-0.5 rounded text-zinc-300 font-mono">NEXT_PUBLIC_FEEDBACK_SHEET_URL</code> in your <code className="bg-black/30 px-1 py-0.5 rounded text-zinc-300 font-mono">apps/web/.env.local</code> to see it write live to your Google Sheet!
                </div>
              </div>
            )}

            {status === 'error' && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg p-3 flex items-center gap-2 text-sm">
                <AlertCircle size={18} className="flex-shrink-0" />
                <span className="font-medium">{errorMessage}</span>
              </div>
            )}

            {/* Rating Stars */}
            <div className="flex flex-col items-center justify-center space-y-2 py-2 bg-zinc-900/40 rounded-xl border border-zinc-800/40">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Rate your experience</span>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(null)}
                    className="text-zinc-600 hover:scale-125 active:scale-95 transition-all duration-200 cursor-pointer"
                  >
                    <Star
                      size={28}
                      className={
                        (hoverRating !== null ? star <= hoverRating : star <= rating)
                          ? 'fill-amber-400 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]'
                          : 'text-zinc-600'
                      }
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Name Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-emerald-400/80">Full Name *</label>
              <input
                type="text"
                required
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-zinc-900 text-white rounded-xl px-3.5 py-2.5 border border-zinc-800 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 focus:outline-none transition placeholder-zinc-600 text-sm"
              />
            </div>

            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-emerald-400/80">Email Address *</label>
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-zinc-900 text-white rounded-xl px-3.5 py-2.5 border border-zinc-800 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 focus:outline-none transition placeholder-zinc-600 text-sm"
              />
            </div>

            {/* Message Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-emerald-400/80">Message *</label>
              <textarea
                required
                placeholder="What can we improve? Let us know!"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full bg-zinc-900 text-white rounded-xl px-3.5 py-2.5 border border-zinc-800 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 focus:outline-none resize-none h-24 transition placeholder-zinc-600 text-sm"
              />
            </div>

            <div className="flex gap-3 justify-end pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-full text-sm font-bold text-zinc-400 hover:text-white hover:bg-zinc-900 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading || !name.trim() || !email.trim() || !message.trim()}
                className="px-6 py-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-cyan-400 text-black font-extrabold text-sm hover:scale-105 active:scale-95 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-emerald-500/10 cursor-pointer"
              >
                {isLoading ? 'Submitting...' : 'Submit Feedback'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}
