import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createUserWithEmailAndPassword, updateProfile, signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { logActivity } from '../utils/activityLogger';
import SignupPage from '../components/ui/gaming-signup';

export const SignUp: React.FC = () => {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  const handleSignup = async (name: string, email: string, password: string) => {
    setError(null);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(userCredential.user, { displayName: name });
      
      // Log Activity
      await logActivity({
        userId: userCredential.user.uid,
        type: 'signup',
        description: 'Nouvelle inscription via email'
      });

      navigate('/dashboard');
    } catch (err: any) {
      console.error('Signup error:', err);
      setError(err.message || 'Failed to create account.');
    }
  };

  const handleGoogleSignup = async () => {
    setError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      
      // Log Activity
      if (result.user) {
        await logActivity({
          userId: result.user.uid,
          type: 'signup',
          description: 'Nouvelle inscription via Google'
        });
      }

      navigate('/dashboard');
    } catch (err: any) {
      console.error('Google signup error:', err);
      setError(err.message || 'Failed to sign up with Google.');
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center px-4 py-12 bg-[#0a1628]">
      <SignupPage.VideoBackground videoUrl="https://videos.pexels.com/video-files/8128311/8128311-uhd_2560_1440_25fps.mp4" />

      <div className="relative z-20 w-full max-w-md animate-fadeIn">
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-sm text-center">
            {error}
          </div>
        )}
        <SignupPage.SignupForm onSubmit={handleSignup} onGoogleSignup={handleGoogleSignup} />
      </div>

      <footer className="absolute bottom-4 left-0 right-0 text-center text-white/60 text-sm z-20">
        © 2025 MarocLegal. All rights reserved.
      </footer>
    </div>
  );
};
