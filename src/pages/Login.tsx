import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword, signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { logActivity } from '../utils/activityLogger';
import SignupPage from '../components/ui/gaming-signup';
import { Eye, EyeOff, Mail, Lock, Chrome } from 'lucide-react';
import { Logo } from '../components/Logo';

// Reusing FormInput from gaming-signup.tsx would be better, but for now I'll implement a simple version here.
const FormInput = ({ icon, type, placeholder, value, onChange, required }: any) => (
    <div className="relative">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-white/60">
            {icon}
        </div>
        <input
            type={type}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            required={required}
            className="w-full pl-10 pr-3 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/60 focus:outline-none focus:border-[#c9a84c]/50 transition-colors"
        />
    </div>
);

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      if (result.user) {
        await logActivity({
          userId: result.user.uid,
          type: 'login',
          description: 'Connexion réussie via email'
        });
      }
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Failed to sign in.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        await logActivity({
          userId: result.user.uid,
          type: 'login',
          description: 'Connexion réussie via Google'
        });
      }
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Failed to sign in with Google.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center px-4 py-12 bg-[#0a1628]">
      <SignupPage.VideoBackground videoUrl="https://videos.pexels.com/video-files/8128311/8128311-uhd_2560_1440_25fps.mp4" />

      <div className="relative z-20 w-full max-w-md animate-fadeIn p-8 rounded-2xl backdrop-blur-sm bg-[#0a1628]/80 border border-white/10 shadow-2xl">
        <div className="mb-8 text-center flex flex-col items-center">
            <Logo className="mb-6" />
            <h2 className="text-3xl font-bold mb-2 text-white">Welcome Back</h2>
            <p className="text-white/60">Sign in to your account</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleEmailLogin} className="space-y-6">
          <FormInput
            icon={<Mail size={18} />}
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e: any) => setEmail(e.target.value)}
            required
          />
          <div className="relative">
            <FormInput
                icon={<Lock size={18} />}
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e: any) => setPassword(e.target.value)}
                required
            />
            <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-white focus:outline-none transition-colors"
                onClick={() => setShowPassword(!showPassword)}
            >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg bg-[#c9a84c] hover:bg-[#b8973b] text-[#0a1628] font-bold transition-all duration-200 ease-in-out transform hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-[#c9a84c] focus:ring-opacity-50 disabled:opacity-70 disabled:cursor-not-allowed shadow-lg"
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-8">
            <div className="relative flex items-center justify-center">
                <div className="border-t border-white/10 absolute w-full"></div>
                <div className="bg-[#0a1628] px-4 relative text-white/60 text-sm">
                    or sign in with
                </div>
            </div>

            <button
                onClick={handleGoogleLogin}
                className="mt-6 w-full flex items-center justify-center p-3 bg-white/5 border border-white/10 rounded-lg text-white hover:bg-white/10 transition-colors font-medium gap-3"
            >
                <Chrome size={20} />
                Continue with Google
            </button>
        </div>

        <p className="mt-8 text-center text-sm text-white/60">
            Don't have an account? <a href="/signup" className="font-medium text-[#c9a84c] hover:text-[#b8973b] transition-colors">Sign up</a>
        </p>
      </div>

      <footer className="absolute bottom-4 left-0 right-0 text-center text-white/60 text-sm z-20">
        © 2025 MarocLegal. All rights reserved.
      </footer>
    </div>
  );
};
