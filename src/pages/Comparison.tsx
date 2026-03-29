import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { 
  ArrowLeft, 
  FileText, 
  ChevronRight, 
  Zap, 
  ShieldAlert, 
  CheckCircle, 
  AlertTriangle,
  Scale,
  Plus,
  X,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { cn } from '../utils/cn';
import { logActivity } from '../utils/activityLogger';
import { Sparkles as SparklesComp } from '../components/ui/sparkles';
import { TimelineContent } from '../components/ui/timeline-animation';
import { VerticalCutReveal } from '../components/ui/vertical-cut-reveal';

export const Comparison: React.FC = () => {
  const { user } = useAuth();
  const [contracts, setContracts] = useState<any[]>([]);
  const [selectedA, setSelectedA] = useState<any>(null);
  const [selectedB, setSelectedB] = useState<any>(null);
  const [comparison, setComparison] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [isSelecting, setIsSelecting] = useState<'A' | 'B' | null>(null);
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
    const q = query(collection(db, 'contracts'), where('userId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setContracts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, [user]);

  const handleCompare = async () => {
    if (!selectedA || !selectedB) return;
    setLoading(true);
    try {
      const response = await fetch('/api/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          fileUrl1: selectedA.fileUrl, 
          fileUrl2: selectedB.fileUrl 
        }),
      });
      const data = await response.json();
      setComparison(data.comparison);

      // Log Activity
      await logActivity({
        userId: user.uid,
        type: 'comparison',
        description: `Comparaison effectuée entre: ${selectedA.fileName} et ${selectedB.fileName}`,
        metadata: { 
          contractId1: selectedA.id,
          contractId2: selectedB.id
        }
      });
    } catch (err) {
      console.error("Comparison error:", err);
    } finally {
      setLoading(false);
    }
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
                Legal Comparison
              </VerticalCutReveal>
            </h1>
            <p className="text-gray-300 font-medium text-lg max-w-xl">Identify legal shifts and risks between different versions of your contracts.</p>
          </div>
          <div className="flex items-center gap-4 p-6 bg-[#00264d] border border-[#d4af37]/30 rounded-3xl shadow-[0px_-13px_300px_0px_#d4af3710]">
            <div className="w-12 h-12 bg-[#d4af37]/10 rounded-2xl flex items-center justify-center border border-[#d4af37]/30">
              <Scale className="w-6 h-6 text-[#d4af37]" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 mb-1">Available Contracts</p>
              <p className="text-2xl font-bold tracking-tighter text-white">{contracts.length}</p>
            </div>
          </div>
        </TimelineContent>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-16">
          {/* Slot A */}
          <TimelineContent
            as="div"
            animationNum={1}
            timelineRef={pageRef}
            customVariants={revealVariants}
            onClick={() => setIsSelecting('A')}
            className={cn(
              "relative h-64 bg-[#00264d] border border-[#d4af37]/30 rounded-3xl flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden group shadow-[0px_-13px_300px_0px_#d4af3710]",
              selectedA ? "border-[#d4af37]/50" : "hover:border-[#d4af37]/50"
            )}
          >
            {selectedA ? (
              <div className="text-center p-8">
                <FileText className="w-14 h-14 text-[#d4af37] mx-auto mb-6 opacity-50 group-hover:opacity-100 transition-opacity" />
                <p className="font-bold text-white truncate max-w-[280px] text-xl tracking-tight font-serif">{selectedA.fileName}</p>
                <p className="text-[9px] font-black uppercase tracking-[0.3em] text-[#d4af37] mt-3">Version A</p>
                <button 
                  onClick={(e) => { e.stopPropagation(); setSelectedA(null); }}
                  className="absolute top-6 right-6 p-2 hover:bg-white/5 rounded-xl transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400 hover:text-white" />
                </button>
              </div>
            ) : (
              <div className="text-center">
                <div className="w-14 h-14 rounded-2xl border border-[#d4af37]/30 flex items-center justify-center mx-auto mb-6 group-hover:border-[#d4af37]/50 transition-all bg-[#d4af37]/5">
                  <Plus className="w-6 h-6 text-[#d4af37]" />
                </div>
                <p className="text-gray-400 font-black uppercase tracking-[0.3em] text-[10px] group-hover:text-white transition-colors">Select Version A</p>
              </div>
            )}
          </TimelineContent>

          {/* Slot B */}
          <TimelineContent
            as="div"
            animationNum={2}
            timelineRef={pageRef}
            customVariants={revealVariants}
            onClick={() => setIsSelecting('B')}
            className={cn(
              "relative h-64 bg-[#00264d] border border-[#d4af37]/30 rounded-3xl flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden group shadow-[0px_-13px_300px_0px_#d4af3710]",
              selectedB ? "border-[#d4af37]/50" : "hover:border-[#d4af37]/50"
            )}
          >
            {selectedB ? (
              <div className="text-center p-8">
                <FileText className="w-14 h-14 text-[#d4af37] mx-auto mb-6 opacity-50 group-hover:opacity-100 transition-opacity" />
                <p className="font-bold text-white truncate max-w-[280px] text-xl tracking-tight font-serif">{selectedB.fileName}</p>
                <p className="text-[9px] font-black uppercase tracking-[0.3em] text-[#d4af37] mt-3">Version B</p>
                <button 
                  onClick={(e) => { e.stopPropagation(); setSelectedB(null); }}
                  className="absolute top-6 right-6 p-2 hover:bg-white/5 rounded-xl transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400 hover:text-white" />
                </button>
              </div>
            ) : (
              <div className="text-center">
                <div className="w-14 h-14 rounded-2xl border border-[#d4af37]/30 flex items-center justify-center mx-auto mb-6 group-hover:border-[#d4af37]/50 transition-all bg-[#d4af37]/5">
                  <Plus className="w-6 h-6 text-[#d4af37]" />
                </div>
                <p className="text-gray-400 font-black uppercase tracking-[0.3em] text-[10px] group-hover:text-white transition-colors">Select Version B</p>
              </div>
            )}
          </TimelineContent>
        </div>

        {selectedA && selectedB && !comparison && (
          <div className="flex justify-center mb-16">
            <button 
              onClick={handleCompare}
              disabled={loading}
              className="bg-gradient-to-t from-[#d4af37] to-[#b8973b] text-[#001a33] px-16 py-6 rounded-full font-bold text-sm uppercase tracking-widest hover:opacity-90 transition-all flex items-center gap-4 disabled:opacity-50 shadow-2xl shadow-[#d4af37]/20 border border-[#d4af37]"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> Analyzing...
                </>
              ) : (
                <>
                  <Scale className="w-5 h-5" /> Compare Versions
                </>
              )}
            </button>
          </div>
        )}

        {comparison && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-20"
          >
            {/* Summary */}
            <div className="bg-[#00264d] border border-[#d4af37]/30 rounded-3xl p-12 shadow-[0px_-13px_300px_0px_#d4af3710]">
              <div className="flex items-center justify-between mb-10">
                <h2 className="text-[10px] font-black text-[#d4af37] uppercase tracking-[0.4em] flex items-center gap-4">
                  <Zap className="w-4 h-4" /> Executive Summary
                </h2>
                {comparison.risk_delta && (
                  <div className={cn(
                    "px-4 py-2 rounded-xl text-xs font-bold border",
                    comparison.risk_delta.includes('+') ? "bg-red-500/10 text-red-500 border-red-500/30" : "bg-emerald-500/10 text-emerald-500 border-emerald-500/30"
                  )}>
                    Risk Delta: {comparison.risk_delta}
                  </div>
                )}
              </div>
              <p className="text-gray-300 leading-relaxed text-2xl font-medium tracking-tight font-serif">
                {comparison.change_summary}
              </p>
            </div>

            {/* Differences Table */}
            <div className="space-y-10">
              <h3 className="text-[10px] font-black text-[#d4af37] uppercase tracking-[0.4em] px-4">Detailed Legal Shifts</h3>
              <div className="grid grid-cols-1 gap-10">
                {comparison.detailed_changes?.map((diff: any, i: number) => (
                  <div key={i} className="bg-[#00264d] border border-[#d4af37]/30 rounded-3xl overflow-hidden shadow-[0px_-13px_300px_0px_#d4af3710]">
                    <div className="p-10 border-b border-white/5 flex items-center justify-between bg-white/[0.01]">
                      <h4 className="font-bold text-2xl tracking-tight text-white font-serif">{diff.section}</h4>
                      <div className={cn(
                        "px-5 py-2 rounded-full text-[9px] font-black uppercase tracking-[0.3em] shadow-lg border",
                        diff.verdict?.includes('Favors Party A') ? 'bg-blue-500/10 text-blue-500 border-blue-500/30' : 
                        diff.verdict?.includes('Favors Party B') ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30' : 
                        'bg-gray-500/10 text-gray-500 border-gray-500/30'
                      )}>
                        {diff.verdict}
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2">
                      <div className="p-10 border-r border-white/5 bg-white/[0.02]">
                        <p className="text-[9px] font-black text-[#d4af37] uppercase tracking-[0.3em] mb-6">Original Text</p>
                        <p className="text-lg text-gray-400 italic font-serif leading-relaxed">"{diff.original_text}"</p>
                      </div>
                      <div className="p-10 bg-white/[0.03]">
                        <p className="text-[9px] font-black text-[#d4af37] uppercase tracking-[0.3em] mb-6">Revised Text</p>
                        <p className="text-lg text-gray-400 italic font-serif leading-relaxed">"{diff.revised_text}"</p>
                      </div>
                    </div>
                    <div className="p-10 bg-[#d4af37]/5 border-t border-white/5">
                      <p className="text-[9px] font-black text-[#d4af37] uppercase tracking-[0.3em] mb-4">Legal Implication</p>
                      <p className="text-xl text-white font-bold leading-relaxed tracking-tight">{diff.legal_implication}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Final Recommendation */}
            {comparison.recommendation && (
              <div className="bg-gradient-to-t from-[#d4af37]/10 to-transparent border border-[#d4af37]/30 rounded-[3rem] p-12 shadow-2xl">
                <h2 className="text-[10px] font-black text-[#d4af37] uppercase tracking-[0.4em] mb-10 flex items-center gap-4">
                  <CheckCircle className="w-4 h-4" /> Strategic Recommendation
                </h2>
                <p className="text-white leading-relaxed text-2xl font-bold tracking-tight font-serif">
                  {comparison.recommendation}
                </p>
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* Selection Modal */}
      <AnimatePresence>
        {isSelecting && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSelecting(null)}
              className="absolute inset-0 bg-black/90 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-[#00264d] border border-[#d4af37]/30 rounded-3xl overflow-hidden shadow-2xl shadow-[#d4af37]/20"
            >
              <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                <div>
                  <h3 className="text-2xl font-bold tracking-tight text-white font-serif">Select Contract</h3>
                  <p className="text-gray-400 text-sm font-medium mt-1">Choose a version for comparison {isSelecting}</p>
                </div>
                <button onClick={() => setIsSelecting(null)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <X className="w-6 h-6 text-gray-500" />
                </button>
              </div>
              <div className="p-8 max-h-[60vh] overflow-y-auto space-y-4 custom-scrollbar">
                {contracts.length === 0 ? (
                  <div className="text-center py-16">
                    <FileText className="w-16 h-16 text-[#d4af37]/20 mx-auto mb-6" />
                    <p className="text-gray-400 font-medium text-lg">No contracts found.</p>
                    <p className="text-gray-500 text-sm mt-2">Please upload some documents first.</p>
                  </div>
                ) : (
                  contracts.map((c) => (
                    <div 
                      key={c.id}
                      onClick={() => {
                        if (isSelecting === 'A') setSelectedA(c);
                        else setSelectedB(c);
                        setIsSelecting(null);
                      }}
                      className="p-5 bg-white/[0.02] border border-white/5 rounded-2xl hover:border-[#d4af37]/30 hover:bg-white/[0.04] cursor-pointer transition-all flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-5">
                        <div className="w-12 h-12 rounded-xl bg-[#d4af37]/5 flex items-center justify-center group-hover:bg-[#d4af37]/10 transition-colors border border-[#d4af37]/20">
                          <FileText className="w-6 h-6 text-[#d4af37] opacity-50 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <div>
                          <p className="font-bold text-white text-lg group-hover:text-[#d4af37] transition-colors font-serif">{c.fileName}</p>
                          <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mt-1">{new Date(c.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' })}</p>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-[#d4af37] group-hover:translate-x-1 transition-all" />
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
