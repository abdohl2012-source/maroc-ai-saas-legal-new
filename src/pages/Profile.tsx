import React, { useState, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { User, Mail, Shield, Save, Loader2, AlertCircle, CheckCircle, UserCog } from 'lucide-react';
import { motion } from 'motion/react';

import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';
import { Sparkles as SparklesComp } from '../components/ui/sparkles';
import { TimelineContent } from '../components/ui/timeline-animation';
import { VerticalCutReveal } from '../components/ui/vertical-cut-reveal';

export const Profile: React.FC = () => {
  const { user, profile } = useAuth();
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [status, setStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const pageRef = useRef<HTMLDivElement>(null);

  const revealVariants = {
    visible: (i: number) => ({
      y: 0,
      opacity: 1,
      filter: "blur(0px)",
      transition: { delay: i * 0.4, duration: 0.5 },
    }),
    hidden: { filter: "blur(10px)", y: -20, opacity: 0 },
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setStatus('saving');
    try {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        displayName: displayName
      });
      setStatus('success');
      setTimeout(() => setStatus('idle'), 3000);
    } catch (error: any) {
      console.error('Error updating profile:', error);
      setStatus('error');
      try {
        handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
      } catch (err: any) {
        setErrorMessage(err.message || 'Failed to update profile.');
      }
    }
  };

  if (!user || !profile) return null;

  return (
    <div className="min-h-screen mx-auto relative bg-[#001a33] overflow-x-hidden w-full" ref={pageRef}>
      <TimelineContent
        animationNum={4}
        timelineRef={pageRef}
        customVariants={revealVariants}
        className="absolute top-0 h-96 w-screen overflow-hidden [mask-image:radial-gradient(50%_50%,white,transparent)] "
      >
        <div className="absolute bottom-0 left-0 right-0 top-0 bg-[linear-gradient(to_right,#d4af3710_1px,transparent_1px),linear-gradient(to_bottom,#d4af3710_1px,transparent_1px)] bg-[size:70px_80px] "></div>
        <SparklesComp
          density={1800}
          speed={1}
          color="#d4af37"
          className="absolute inset-x-0 bottom-0 h-full w-full [mask-image:radial-gradient(50%_50%,white,transparent_85%)]"
        />
      </TimelineContent>

      <div className="relative z-50 pt-32 pb-12 max-w-5xl mx-auto px-4">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-serif font-medium text-white mb-4">
            <VerticalCutReveal
              splitBy="words"
              staggerDuration={0.15}
              staggerFrom="first"
              reverse={true}
              containerClassName="justify-center"
              transition={{ type: "spring", stiffness: 250, damping: 40, delay: 0 }}
            >
              Profile Settings
            </VerticalCutReveal>
          </h1>
          <TimelineContent
            as="p"
            animationNum={0}
            timelineRef={pageRef}
            customVariants={revealVariants}
            className="text-gray-300 max-w-2xl mx-auto"
          >
            Manage your account settings and legal professional profile.
          </TimelineContent>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          <TimelineContent
            as="div"
            animationNum={1}
            timelineRef={pageRef}
            customVariants={revealVariants}
            className="space-y-8"
          >
            <div className="bg-gradient-to-r from-[#00264d] via-[#001a33] to-[#00264d] border border-[#d4af37]/30 p-8 rounded-2xl shadow-[0px_-13px_300px_0px_#d4af3720] text-center">
              <div className="w-24 h-24 bg-[#d4af37]/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-[#d4af37]/30">
                <User className="w-12 h-12 text-[#d4af37]" />
              </div>
              <h3 className="text-xl font-bold text-white mb-1 font-serif">{profile.displayName || 'Maître'}</h3>
              <p className="text-sm text-gray-400 mb-6">{user.email}</p>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold bg-gradient-to-t from-[#d4af37] to-[#b8973b] text-[#001a33] uppercase tracking-wider shadow-lg shadow-[#d4af37]/20 border border-[#d4af37]">
                <Shield className="w-4 h-4" />
                {profile.plan} Plan
              </div>
            </div>
          </TimelineContent>

          <TimelineContent
            as="div"
            animationNum={2}
            timelineRef={pageRef}
            customVariants={revealVariants}
            className="md:col-span-2 bg-gradient-to-r from-[#00264d] via-[#001a33] to-[#00264d] border border-[#d4af37]/30 p-8 rounded-2xl shadow-[0px_-13px_300px_0px_#d4af3720]"
          >
            <h3 className="text-xl font-bold text-white mb-8 font-serif flex items-center gap-3">
              <UserCog className="w-6 h-6 text-[#d4af37]" />
              Account Information
            </h3>
            
            <form onSubmit={handleSave} className="space-y-6">
              {status === 'error' && (
                <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-500 text-sm flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <p>{errorMessage}</p>
                </div>
              )}
              
              {status === 'success' && (
                <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg text-green-500 text-sm flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 shrink-0" />
                  <p>Profile updated successfully.</p>
                </div>
              )}

              <div className="space-y-2">
                <label htmlFor="email" className="block text-sm font-medium text-gray-300">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-[#d4af37]/50" />
                  </div>
                  <input
                    type="email"
                    id="email"
                    disabled
                    value={user.email || ''}
                    className="w-full bg-[#001a33]/50 border border-[#d4af37]/30 rounded-lg py-3 pl-12 pr-4 text-gray-500 cursor-not-allowed"
                  />
                </div>
                <p className="text-xs text-gray-500">Email address cannot be changed.</p>
              </div>

              <div className="space-y-2">
                <label htmlFor="displayName" className="block text-sm font-medium text-gray-300">Full Name / Firm Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-[#d4af37]/50" />
                  </div>
                  <input
                    type="text"
                    id="displayName"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full bg-[#001a33]/50 border border-[#d4af37]/30 rounded-lg py-3 pl-12 pr-4 text-white focus:outline-none focus:border-[#d4af37] transition-colors"
                    placeholder="Maître Ahmed El Mansouri"
                  />
                </div>
              </div>

              <div className="pt-6 border-t border-[#d4af37]/30">
                <button
                  type="submit"
                  disabled={status === 'saving' || displayName === profile.displayName}
                  className="bg-gradient-to-t from-[#d4af37] to-[#b8973b] text-[#001a33] font-bold px-8 py-3 rounded-lg hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-[#d4af37]/20 border border-[#d4af37]"
                >
                  {status === 'saving' ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" /> Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-5 h-5" /> Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </TimelineContent>
        </div>
      </div>
    </div>
  );
};
