'use client';
import React, { useState, useRef, useEffect } from 'react';
import { Eye, EyeOff, Mail, Lock, User, Chrome, Twitter, Gamepad2 } from 'lucide-react';
import { motion } from 'motion/react';
import { Logo } from '../Logo';

interface SignupFormProps {
    onSubmit: (name: string, email: string, password: string) => void;
    onGoogleSignup: () => void;
}

interface VideoBackgroundProps {
    videoUrl: string;
}

interface FormInputProps {
    icon: React.ReactNode;
    type: string;
    placeholder: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    required?: boolean;
}

interface SocialButtonProps {
    icon: React.ReactNode;
    name: string;
}

// FormInput Component
const FormInput: React.FC<FormInputProps> = ({ icon, type, placeholder, value, onChange, required }) => {
    return (
        <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2">
                {icon}
            </div>
            <input
                type={type}
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                required={required}
                className="w-full pl-10 pr-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/60 focus:outline-none focus:border-[#c9a84c]/50 transition-colors"
            />
        </div>
    );
};

// SocialButton Component
const SocialButton: React.FC<SocialButtonProps> = ({ icon }) => {
    return (
        <button className="flex items-center justify-center p-2 bg-white/5 border border-white/10 rounded-lg text-white/80 hover:bg-white/10 hover:text-white transition-colors">
            {icon}
        </button>
    );
};

// VideoBackground Component
const VideoBackground: React.FC<VideoBackgroundProps> = ({ videoUrl }) => {
    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        if (videoRef.current) {
            videoRef.current.play().catch(error => {
                console.error("Video autoplay failed:", error);
            });
        }
    }, []);

    return (
        <div className="absolute inset-0 w-full h-full overflow-hidden">
            <div className="absolute inset-0 bg-[#0a1628]/60 z-10" />
            <video
                ref={videoRef}
                className="absolute inset-0 min-w-full min-h-full object-cover w-auto h-auto"
                autoPlay
                loop
                muted
                playsInline
            >
                <source src={videoUrl} type="video/mp4" />
                Your browser does not support the video tag.
            </video>
        </div>
    );
};

// Main SignupForm Component
const SignupForm: React.FC<SignupFormProps> = ({ onSubmit, onGoogleSignup }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        await onSubmit(name, email, password);
        setIsSubmitting(false);
    };

    return (
        <div className="p-8 rounded-2xl backdrop-blur-sm bg-[#0a1628]/80 border border-white/10 shadow-2xl">
            <div className="mb-8 text-center flex flex-col items-center">
                <Logo className="mb-6" />
                <h2 className="text-3xl font-bold mb-2 text-white">
                    Create Account
                </h2>
                <p className="text-white/60">
                    Join MarocLegal and start analyzing contracts.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <FormInput
                    icon={<User className="text-white/60" size={18} />}
                    type="text"
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                />

                <FormInput
                    icon={<Mail className="text-white/60" size={18} />}
                    type="email"
                    placeholder="Email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <div className="relative">
                    <FormInput
                        icon={<Lock className="text-white/60" size={18} />}
                        type={showPassword ? "text" : "password"}
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    <button
                        type="button"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-white focus:outline-none transition-colors"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                </div>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 rounded-lg bg-[#c9a84c] hover:bg-[#b8973b] text-[#0a1628] font-bold transition-all duration-200 ease-in-out transform hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-[#c9a84c] focus:ring-opacity-50 disabled:opacity-70 disabled:cursor-not-allowed shadow-lg"
                >
                    {isSubmitting ? 'Creating Account...' : 'Sign Up'}
                </button>
            </form>

            <div className="mt-8">
                <div className="relative flex items-center justify-center">
                    <div className="border-t border-white/10 absolute w-full"></div>
                    <div className="bg-[#0a1628] px-4 relative text-white/60 text-sm">
                        or sign up with
                    </div>
                </div>

                <button
                    onClick={onGoogleSignup}
                    className="mt-6 w-full flex items-center justify-center p-3 bg-white/5 border border-white/10 rounded-lg text-white hover:bg-white/10 transition-colors font-medium gap-3"
                >
                    <Chrome size={20} />
                    Continue with Google
                </button>
            </div>

            <p className="mt-8 text-center text-sm text-white/60">
                Already have an account?{' '}
                <a href="/login" className="font-medium text-[#c9a84c] hover:text-[#b8973b] transition-colors">
                    Login
                </a>
            </p>
        </div>
    );
};

const SignupPage = {
    SignupForm,
    VideoBackground
};

export default SignupPage;
