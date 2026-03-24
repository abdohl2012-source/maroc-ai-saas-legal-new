import React, { useRef, useState, useEffect } from 'react';
import { Settings as SettingsIcon, Bell, Shield, Globe, CreditCard, Zap, Loader2, CheckCircle } from 'lucide-react';
import { Sparkles as SparklesComp } from '../components/ui/sparkles';
import { TimelineContent } from '../components/ui/timeline-animation';
import { VerticalCutReveal } from '../components/ui/vertical-cut-reveal';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';

export const Settings: React.FC = () => {
  const { user, profile } = useAuth();
  const pageRef = useRef<HTMLDivElement>(null);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const [localSettings, setLocalSettings] = useState({
    notifications: true,
    emailAlerts: true,
    marketingEmails: false,
    deadlineAlerts: true,
    twoFactor: false,
    language: 'French',
    theme: 'dark',
    publicProfile: false,
    autoRenewal: true,
  });

  useEffect(() => {
    if (profile?.settings) {
      setLocalSettings({
        notifications: profile.settings.notifications ?? true,
        emailAlerts: profile.settings.emailAlerts ?? true,
        marketingEmails: profile.settings.marketingEmails ?? false,
        deadlineAlerts: profile.settings.deadlineAlerts ?? true,
        twoFactor: profile.settings.twoFactor ?? false,
        language: profile.settings.language ?? 'French',
        theme: profile.settings.theme ?? 'dark',
        publicProfile: profile.settings.publicProfile ?? false,
        autoRenewal: profile.settings.autoRenewal ?? true,
      });
    }
  }, [profile]);

  const handleToggle = (key: keyof typeof localSettings) => {
    setLocalSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    setSuccess(false);
    try {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        settings: localSettings
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`, { uid: user.uid, email: user.email });
    } finally {
      setSaving(false);
    }
  };

  const revealVariants = {
    visible: (i: number) => ({
      y: 0,
      opacity: 1,
      filter: "blur(0px)",
      transition: { delay: i * 0.4, duration: 0.5 },
    }),
    hidden: { filter: "blur(10px)", y: -20, opacity: 0 },
  };

  const settingsSections = [
    {
      title: "Notifications",
      description: "Manage how you receive alerts and updates.",
      icon: Bell,
      options: [
        { label: "Email Notifications", description: "Receive contract analysis results via email.", key: "emailAlerts" as const },
        { label: "Deadline Alerts", description: "Get notified before contract deadlines.", key: "deadlineAlerts" as const },
        { label: "Marketing Emails", description: "Receive news and special offers.", key: "marketingEmails" as const },
      ]
    },
    {
      title: "Security",
      description: "Protect your account and data.",
      icon: Shield,
      options: [
        { label: "Two-Factor Authentication", description: "Add an extra layer of security.", key: "twoFactor" as const },
        { label: "Public Profile", description: "Allow others to see your professional profile.", key: "publicProfile" as const },
      ]
    },
    {
      title: "Preferences",
      description: "Customize your application experience.",
      icon: Globe,
      options: [
        { label: "Language", description: "Select your preferred language (French/Arabic).", key: "language" as const, type: 'select', values: ['French', 'Arabic'] },
        { label: "Dark Mode", description: "Toggle between light and dark themes.", key: "theme" as const, type: 'toggle', transform: (v: string) => v === 'dark', reverse: (v: boolean) => v ? 'dark' : 'light' },
      ]
    },
    {
      title: "Subscription",
      description: "Manage your plan and billing.",
      icon: CreditCard,
      options: [
        { label: "Current Plan", description: `You are currently on the ${profile?.plan || 'free'} plan.`, value: profile?.plan || 'free' },
        { label: "Auto-Renewal", description: "Automatically renew your subscription.", key: "autoRenewal" as const },
      ]
    }
  ];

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
              Application Settings
            </VerticalCutReveal>
          </h1>
          <TimelineContent
            as="p"
            animationNum={0}
            timelineRef={pageRef}
            customVariants={revealVariants}
            className="text-gray-300 max-w-2xl mx-auto"
          >
            Configure your MarocLegal experience to suit your legal workflow.
          </TimelineContent>
        </div>

        <div className="space-y-8">
          {settingsSections.map((section, idx) => (
            <TimelineContent
              key={section.title}
              as="div"
              animationNum={idx + 1}
              timelineRef={pageRef}
              customVariants={revealVariants}
              className="bg-gradient-to-r from-[#00264d] via-[#001a33] to-[#00264d] border border-[#d4af37]/30 p-8 rounded-2xl shadow-[0px_-13px_300px_0px_#d4af3710]"
            >
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-[#d4af37]/10 rounded-xl flex items-center justify-center border border-[#d4af37]/30">
                  <section.icon className="w-6 h-6 text-[#d4af37]" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white font-serif">{section.title}</h3>
                  <p className="text-sm text-gray-400">{section.description}</p>
                </div>
              </div>

              <div className="space-y-6">
                {section.options.map((option: any, oIdx) => (
                  <div key={oIdx} className="flex items-center justify-between py-4 border-b border-[#d4af37]/10 last:border-0">
                    <div>
                      <h4 className="text-white font-medium mb-1">{option.label}</h4>
                      <p className="text-sm text-gray-500">{option.description}</p>
                    </div>
                    <div>
                      {option.key ? (
                        option.type === 'select' ? (
                          <select 
                            value={(localSettings as any)[option.key]}
                            onChange={(e) => setLocalSettings(prev => ({ ...prev, [option.key]: e.target.value }))}
                            className="bg-[#001a33] text-[#d4af37] border border-[#d4af37]/30 rounded px-2 py-1 outline-none"
                          >
                            {option.values.map((v: string) => (
                              <option key={v} value={v}>{v}</option>
                            ))}
                          </select>
                        ) : (
                          <div 
                            onClick={() => {
                              if (option.transform) {
                                const currentVal = (localSettings as any)[option.key];
                                const isEnabled = option.transform(currentVal);
                                setLocalSettings(prev => ({ ...prev, [option.key]: option.reverse(!isEnabled) }));
                              } else {
                                handleToggle(option.key);
                              }
                            }}
                            className={`w-12 h-6 rounded-full relative transition-colors cursor-pointer ${
                              (option.transform ? option.transform((localSettings as any)[option.key]) : (localSettings as any)[option.key]) 
                                ? 'bg-[#d4af37]' 
                                : 'bg-gray-700'
                            }`}
                          >
                            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${
                              (option.transform ? option.transform((localSettings as any)[option.key]) : (localSettings as any)[option.key]) 
                                ? 'right-1' 
                                : 'left-1'
                            }`} />
                          </div>
                        )
                      ) : (
                        <span className="text-[#d4af37] font-bold">{option.value}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </TimelineContent>
          ))}
        </div>

        <TimelineContent
          as="div"
          animationNum={6}
          timelineRef={pageRef}
          customVariants={revealVariants}
          className="mt-12 text-center"
        >
          <button 
            onClick={handleSave}
            disabled={saving}
            className="bg-gradient-to-t from-[#d4af37] to-[#b8973b] text-[#001a33] font-bold px-12 py-4 rounded-lg hover:opacity-90 transition-all shadow-lg shadow-[#d4af37]/20 border border-[#d4af37] disabled:opacity-50 flex items-center gap-2 mx-auto"
          >
            {saving ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Saving...
              </>
            ) : success ? (
              <>
                <CheckCircle className="w-5 h-5" />
                Changes Saved
              </>
            ) : (
              'Save All Changes'
            )}
          </button>
        </TimelineContent>
      </div>
    </div>
  );
};
