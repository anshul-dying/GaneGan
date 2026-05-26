'use client';

import { useEffect, useRef, useState } from 'react';
import Script from 'next/script';
import axios from 'axios';
import { useAuthStore } from '@/store/useAuthStore';
import { useRouter } from 'next/navigation';

interface GoogleLoginButtonProps {
  callbackUrl?: string;
  onError?: (message: string) => void;
}

declare global {
  interface Window {
    google?: any;
  }
}

export default function GoogleLoginButton({ callbackUrl = '/', onError }: GoogleLoginButtonProps) {
  const buttonRef = useRef<HTMLDivElement>(null);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const { setUser } = useAuthStore();
  const router = useRouter();

  // Check if script is already loaded on mount (supports client-side routing)
  useEffect(() => {
    if (window.google) {
      const timer = setTimeout(() => setScriptLoaded(true), 0);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleCredentialResponse = async (response: any) => {
    try {
      setIsAuthenticating(true);
      if (onError) onError('');

      const backendApi = process.env.NEXT_PUBLIC_BACKEND_API || 'http://localhost:5001/api';
      const { data } = await axios.post(`${backendApi}/auth/google`, {
        credential: response.credential,
      });

      // Update global user state
      setUser(data.user, data.token);

      // Navigate back
      router.push(callbackUrl);
    } catch (err: any) {
      console.error('Google Auth backend error:', err);
      if (onError) {
        onError(err.response?.data?.message || 'Failed to authenticate with Google. Please try again.');
      }
    } finally {
      setIsAuthenticating(false);
    }
  };

  useEffect(() => {
    if (!scriptLoaded || !buttonRef.current || !window.google) return;

    try {
      const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
      if (!clientId) {
        console.error('Google Client ID is missing in environment variables.');
        if (onError) onError('Google Sign-In is currently unavailable (missing client config).');
        return;
      }

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleCredentialResponse,
        auto_select: false,
        cancel_on_tap_outside: true,
      });

      window.google.accounts.id.renderButton(buttonRef.current, {
        type: 'standard',
        theme: 'filled_black',
        size: 'large',
        text: 'continue_with',
        shape: 'rectangular',
        logo_alignment: 'left',
        width: buttonRef.current.parentElement?.clientWidth || 380,
      });
    } catch (err) {
      console.error('Error rendering Google button:', err);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scriptLoaded]);

  // Adjust button width on window resize so it stays responsive
  useEffect(() => {
    const handleResize = () => {
      if (window.google && buttonRef.current && scriptLoaded) {
        try {
          const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
          if (!clientId) return;
          window.google.accounts.id.renderButton(buttonRef.current, {
            type: 'standard',
            theme: 'filled_black',
            size: 'large',
            text: 'continue_with',
            shape: 'rectangular',
            logo_alignment: 'left',
            width: buttonRef.current.parentElement?.clientWidth || 380,
          });
        } catch {
          // Silent catch for size re-renders
        }
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [scriptLoaded]);

  return (
    <div className="w-full flex flex-col items-center justify-center mt-4">
      <Script
        src="https://accounts.google.com/gsi/client"
        onLoad={() => setScriptLoaded(true)}
        onError={() => {
          console.error('Google Identity Services script failed to load.');
          if (onError) onError('Failed to load Google login services.');
        }}
        strategy="afterInteractive"
      />
      
      <div className="w-full relative min-h-[44px] flex items-center justify-center">
        {isAuthenticating && (
          <div className="absolute inset-0 bg-black/60 rounded flex items-center justify-center z-10">
            <span className="text-sm font-medium text-green-500 animate-pulse">Authenticating...</span>
          </div>
        )}
        
        <div 
          ref={buttonRef} 
          id="google-signin-btn" 
          className="w-full max-w-full flex justify-center hover:opacity-90 transition-opacity duration-200"
        />
      </div>
    </div>
  );
}
