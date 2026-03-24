import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  ChevronRight, 
  Zap, 
  ShieldAlert, 
  CheckCircle, 
  AlertTriangle,
  Bell,
  Plus,
  X,
  Loader2,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { cn } from '../utils/cn';
import { Sparkles as SparklesComp } from '../components/ui/sparkles';
import { TimelineContent } from '../components/ui/timeline-animation';
import { VerticalCutReveal } from '../components/ui/vertical-cut-reveal';

export const Deadlines: React.FC = () => {
  const { user } = useAuth();
  const [deadlines, setDeadlines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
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

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'deadlines'), where('userId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setDeadlines(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user]);

  const getStatusColor = (date: string) => {
    const deadline = new Date(date);
    const now = new Date();
    const diff = deadline.getTime() - now.getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));

    if (days < 0) return 'text-red-500 bg-red-500/10 border-red-500/30';
    if (days <= 7) return 'text-orange-500 bg-orange-500/10 border-orange-500/30';
    return 'text-green-500 bg-green-500/10 border-green-500/30';
  };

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

      <div className="relative z-50 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        <TimelineContent
          as="div"
          animationNum={0}
          timelineRef={pageRef}
          customVariants={revealVariants}
          className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-20"
        >
          <div>
            <Link to="/dashboard" className="inline-flex items-center gap-3 text-gray-400 hover:text-white transition-colors font-bold uppercase tracking-widest text-xs mb-8 group">
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Dashboard
            </Link>
            <h1 className="text-5xl font-bold tracking-tighter leading-none mb-4 text-white font-serif">
              <VerticalCutReveal
                splitBy="words"
                staggerDuration={0.15}
                staggerFrom="first"
                transition={{ type: "spring", stiffness: 250, damping: 40, delay: 0 }}
              >
                Critical Deadlines
              </VerticalCutReveal>
            </h1>
            <p className="text-gray-300 font-medium text-lg max-w-xl">Never miss a renewal, expiration, or compliance milestone again.</p>
          </div>
          <div className="flex items-center gap-4 p-6 bg-[#00264d] border border-[#d4af37]/30 rounded-3xl shadow-[0px_-13px_300px_0px_#d4af3710]">
            <div className="w-12 h-12 bg-[#d4af37]/10 rounded-2xl flex items-center justify-center border border-[#d4af37]/30">
              <Bell className="w-6 h-6 text-[#d4af37]" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 mb-1">Active Alerts</p>
              <p className="text-2xl font-bold tracking-tighter text-white">{deadlines.length}</p>
            </div>
          </div>
        </TimelineContent>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-32">
            <Loader2 className="w-12 h-12 text-[#d4af37] animate-spin mb-6" />
            <p className="text-gray-400 font-black uppercase tracking-[0.4em] text-[10px]">Loading Schedule...</p>
          </div>
        ) : deadlines.length === 0 ? (
          <TimelineContent
            as="div"
            animationNum={1}
            timelineRef={pageRef}
            customVariants={revealVariants}
            className="bg-[#00264d] border border-[#d4af37]/30 rounded-[3rem] p-20 text-center shadow-[0px_-13px_300px_0px_#d4af3710]"
          >
            <div className="w-24 h-24 rounded-full bg-[#d4af37]/5 flex items-center justify-center mx-auto mb-10 border border-[#d4af37]/20">
              <Calendar className="w-10 h-10 text-[#d4af37]" />
            </div>
            <h2 className="text-3xl font-bold text-white tracking-tight mb-4 font-serif">No Deadlines Found</h2>
            <p className="text-gray-400 max-w-md mx-auto font-medium text-lg leading-relaxed">
              Upload a contract and let our AI extract key dates automatically, or add your first manual deadline.
            </p>
            <button className="mt-12 bg-gradient-to-t from-[#d4af37] to-[#b8973b] text-[#001a33] px-12 py-5 rounded-full font-bold text-sm uppercase tracking-widest hover:opacity-90 transition-all shadow-2xl shadow-[#d4af37]/20">
              Add Manual Deadline
            </button>
          </TimelineContent>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
            {deadlines.map((deadline, i) => (
              <TimelineContent
                key={deadline.id}
                as="div"
                animationNum={i % 3}
                timelineRef={pageRef}
                customVariants={revealVariants}
                className="bg-[#00264d] border border-[#d4af37]/30 rounded-3xl p-8 hover:border-[#d4af37]/50 transition-all group shadow-[0px_-13px_300px_0px_#d4af3710] flex flex-col"
              >
                <div className="flex items-start justify-between mb-8">
                  <div className="w-14 h-14 rounded-2xl bg-[#d4af37]/5 flex items-center justify-center border border-[#d4af37]/20 group-hover:bg-[#d4af37]/10 transition-colors">
                    <Clock className="w-7 h-7 text-[#d4af37]" />
                  </div>
                  <div className={cn(
                    "px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-[0.3em] border",
                    getStatusColor(deadline.date)
                  )}>
                    {new Date(deadline.date) < new Date() ? 'Overdue' : 'Upcoming'}
                  </div>
                </div>

                <h3 className="text-2xl font-bold text-white tracking-tight mb-3 font-serif line-clamp-2 group-hover:text-[#d4af37] transition-colors">
                  {deadline.title}
                </h3>
                <p className="text-gray-400 text-sm font-medium mb-8 line-clamp-3 leading-relaxed">
                  {deadline.description}
                </p>

                <div className="mt-auto pt-8 border-t border-white/5 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">Deadline Date</span>
                    <span className="text-white font-bold tracking-tight">{new Date(deadline.date).toLocaleDateString(undefined, { dateStyle: 'long' })}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">Contract</span>
                    <span className="text-[#d4af37] font-bold tracking-tight flex items-center gap-2">
                      <FileText className="w-3 h-3" /> {deadline.contractName || 'General'}
                    </span>
                  </div>
                </div>
              </TimelineContent>
            ))}
          </div>
        )}

        {/* Strategic Note */}
        <TimelineContent
          as="div"
          animationNum={3}
          timelineRef={pageRef}
          customVariants={revealVariants}
          className="bg-gradient-to-t from-[#d4af37]/10 to-transparent border border-[#d4af37]/30 rounded-[3rem] p-12 shadow-2xl flex flex-col md:flex-row items-center gap-10"
        >
          <div className="w-20 h-20 rounded-full bg-[#d4af37]/10 flex items-center justify-center shrink-0 border border-[#d4af37]/30">
            <Zap className="w-10 h-10 text-[#d4af37]" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-white tracking-tight mb-2 font-serif">Automated Monitoring</h3>
            <p className="text-gray-400 font-medium leading-relaxed">
              Our AI continuously scans your contracts for hidden dates and obligations. You'll receive email notifications 30, 15, and 7 days before any critical deadline.
            </p>
          </div>
        </TimelineContent>
      </div>
    </div>
  );
};
