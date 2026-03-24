import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { User, Mail, Shield, Save, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';

import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';

export const Profile: React.FC = () => {
  const { user, profile } = useAuth();
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [status, setStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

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
    <div className="flex-1 max-w-5xl mx-auto px-4 py-12 w-full">
      <div className="mb-12">
        <h1 className="text-3xl font-bold text-white mb-2">Profile Settings</h1>
        <p className="text-gray-400">Manage your account settings and preferences.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/5 border border-white/10 p-8 rounded-2xl text-center shadow-xl"
          >
            <div className="w-24 h-24 bg-[#c9a84c]/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <User className="w-12 h-12 text-[#c9a84c]" />
            </div>
            <h3 className="text-xl font-bold text-white mb-1">{profile.displayName || 'Maître'}</h3>
            <p className="text-sm text-gray-500 mb-6">{user.email}</p>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold bg-[#c9a84c] text-[#0a1628] uppercase tracking-wider shadow-lg">
              <Shield className="w-4 h-4" />
              {profile.plan} Plan
            </div>
          </motion.div>
        </div>

        <div className="md:col-span-2">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white/5 border border-white/10 p-8 rounded-2xl shadow-xl"
          >
            <h3 className="text-lg font-bold text-white mb-8">Account Information</h3>
            
            <form onSubmit={handleSave} className="space-y-6">
              {status === 'error' && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-sm flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <p>{errorMessage}</p>
                </div>
              )}
              
              {status === 'success' && (
                <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg text-green-500 text-sm flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 shrink-0" />
                  <p>Profile updated successfully.</p>
                </div>
              )}

              <div className="space-y-2">
                <label htmlFor="email" className="block text-sm font-medium text-gray-400">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-600" />
                  </div>
                  <input
                    type="email"
                    id="email"
                    disabled
                    value={user.email || ''}
                    className="w-full bg-white/5 border border-white/10 rounded-lg py-3 pl-10 pr-4 text-gray-500 cursor-not-allowed"
                  />
                </div>
                <p className="text-xs text-gray-600">Email address cannot be changed.</p>
              </div>

              <div className="space-y-2">
                <label htmlFor="displayName" className="block text-sm font-medium text-gray-400">Full Name / Firm Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-gray-600" />
                  </div>
                  <input
                    type="text"
                    id="displayName"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg py-3 pl-10 pr-4 text-white focus:outline-none focus:border-[#c9a84c] transition-colors"
                    placeholder="Maître Ahmed El Mansouri"
                  />
                </div>
              </div>

              <div className="pt-6 border-t border-white/10">
                <button
                  type="submit"
                  disabled={status === 'saving' || displayName === profile.displayName}
                  className="bg-[#c9a84c] text-[#0a1628] font-bold px-8 py-3 rounded-lg hover:bg-[#b8973b] transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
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
          </motion.div>
        </div>
      </div>
    </div>
  );
};
