import React, { useState, useEffect } from 'react';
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
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { cn } from '../utils/cn';

export const Comparison: React.FC = () => {
  const { user } = useAuth();
  const [contracts, setContracts] = useState<any[]>([]);
  const [selectedA, setSelectedA] = useState<any>(null);
  const [selectedB, setSelectedB] = useState<any>(null);
  const [comparison, setComparison] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [isSelecting, setIsSelecting] = useState<'A' | 'B' | null>(null);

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
    } catch (err) {
      console.error("Comparison error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-16">
          <Link to="/dashboard" className="flex items-center gap-3 text-gray-700 hover:text-white transition-colors font-black uppercase tracking-[0.3em] text-[9px]">
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard..
          </Link>
          <div className="text-right">
            <h1 className="text-6xl font-bold tracking-tighter mb-3">Legal Comparison..</h1>
            <p className="text-gray-700 font-black uppercase tracking-[0.2em] text-[9px]">Identify legal shifts between versions.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-16">
          {/* Slot A */}
          <div 
            onClick={() => setIsSelecting('A')}
            className={cn(
              "relative h-64 stitch-container flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden group",
              selectedA ? "border-white/20 bg-white/[0.02]" : "hover:border-white/10"
            )}
          >
            {selectedA ? (
              <div className="text-center p-8">
                <FileText className="w-14 h-14 text-white mx-auto mb-6 opacity-20 group-hover:opacity-100 transition-opacity" />
                <p className="font-bold text-white truncate max-w-[280px] text-xl tracking-tight">{selectedA.fileName}</p>
                <p className="text-[9px] font-black uppercase tracking-[0.3em] text-gray-800 mt-3">Version A..</p>
                <button 
                  onClick={(e) => { e.stopPropagation(); setSelectedA(null); }}
                  className="absolute top-8 right-8 p-2.5 hover:bg-white/5 rounded-xl transition-colors"
                >
                  <X className="w-5 h-5 text-gray-800 hover:text-white" />
                </button>
              </div>
            ) : (
              <div className="text-center">
                <div className="w-14 h-14 rounded-2xl border border-white/5 flex items-center justify-center mx-auto mb-6 group-hover:border-white/10 transition-all bg-white/[0.01]">
                  <Plus className="w-6 h-6 text-gray-800 group-hover:text-white transition-colors" />
                </div>
                <p className="text-gray-800 font-black uppercase tracking-[0.3em] text-[9px] group-hover:text-gray-600 transition-colors">Select Version A..</p>
              </div>
            )}
          </div>

          {/* Slot B */}
          <div 
            onClick={() => setIsSelecting('B')}
            className={cn(
              "relative h-64 stitch-container flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden group",
              selectedB ? "border-white/20 bg-white/[0.02]" : "hover:border-white/10"
            )}
          >
            {selectedB ? (
              <div className="text-center p-8">
                <FileText className="w-14 h-14 text-white mx-auto mb-6 opacity-20 group-hover:opacity-100 transition-opacity" />
                <p className="font-bold text-white truncate max-w-[280px] text-xl tracking-tight">{selectedB.fileName}</p>
                <p className="text-[9px] font-black uppercase tracking-[0.3em] text-gray-800 mt-3">Version B..</p>
                <button 
                  onClick={(e) => { e.stopPropagation(); setSelectedB(null); }}
                  className="absolute top-8 right-8 p-2.5 hover:bg-white/5 rounded-xl transition-colors"
                >
                  <X className="w-5 h-5 text-gray-800 hover:text-white" />
                </button>
              </div>
            ) : (
              <div className="text-center">
                <div className="w-14 h-14 rounded-2xl border border-white/5 flex items-center justify-center mx-auto mb-6 group-hover:border-white/10 transition-all bg-white/[0.01]">
                  <Plus className="w-6 h-6 text-gray-800 group-hover:text-white transition-colors" />
                </div>
                <p className="text-gray-800 font-black uppercase tracking-[0.3em] text-[9px] group-hover:text-gray-600 transition-colors">Select Version B..</p>
              </div>
            )}
          </div>
        </div>

        {selectedA && selectedB && !comparison && (
          <div className="flex justify-center mb-16">
            <button 
              onClick={handleCompare}
              disabled={loading}
              className="bg-white text-black px-16 py-6 rounded-full font-black text-[11px] uppercase tracking-[0.3em] hover:bg-gray-200 transition-all flex items-center gap-4 disabled:opacity-20 shadow-2xl shadow-white/5"
            >
              {loading ? (
                <>
                  <Zap className="w-5 h-5 animate-pulse" /> Analyzing..
                </>
              ) : (
                <>
                  <Scale className="w-5 h-5" /> Compare Versions..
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
            <div className="stitch-container p-12">
              <h2 className="text-[10px] font-black text-gray-700 uppercase tracking-[0.4em] mb-10 flex items-center gap-4">
                <Zap className="w-4 h-4 text-white" /> Executive Summary..
              </h2>
              <p className="text-gray-400 leading-relaxed text-2xl font-medium tracking-tight">
                {comparison.overall_summary}
              </p>
            </div>

            {/* Differences Table */}
            <div className="space-y-10">
              <h3 className="text-[10px] font-black text-gray-800 uppercase tracking-[0.4em] px-4">Detailed Legal Shifts..</h3>
              <div className="grid grid-cols-1 gap-10">
                {comparison.differences.map((diff: any, i: number) => (
                  <div key={i} className="stitch-container overflow-hidden">
                    <div className="p-10 border-b border-white/5 flex items-center justify-between bg-white/[0.01]">
                      <h4 className="font-bold text-2xl tracking-tight">{diff.topic}</h4>
                      <div className={cn(
                        "px-5 py-2 rounded-full text-[9px] font-black uppercase tracking-[0.3em] shadow-lg",
                        diff.severity === 'danger' ? 'bg-white text-black' : 
                        diff.severity === 'warning' ? 'bg-white text-black' : 
                        'bg-white text-black'
                      )}>
                        {diff.severity}
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2">
                      <div className="p-10 border-r border-white/5 bg-white/[0.02]">
                        <p className="text-[9px] font-black text-gray-800 uppercase tracking-[0.3em] mb-6">Version A..</p>
                        <p className="text-lg text-gray-500 italic font-serif leading-relaxed">"{diff.version_a}"</p>
                      </div>
                      <div className="p-10 bg-white/[0.03]">
                        <p className="text-[9px] font-black text-gray-800 uppercase tracking-[0.3em] mb-6">Version B..</p>
                        <p className="text-lg text-gray-500 italic font-serif leading-relaxed">"{diff.version_b}"</p>
                      </div>
                    </div>
                    <div className="p-10 bg-white/[0.04] border-t border-white/5">
                      <p className="text-[9px] font-black text-gray-800 uppercase tracking-[0.3em] mb-4">Legal Impact..</p>
                      <p className="text-xl text-white font-bold leading-relaxed tracking-tight">{diff.legal_impact}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Final Recommendation */}
            <div className="bg-white/[0.02] border border-white/10 rounded-[3rem] p-12 shadow-2xl">
              <h2 className="text-[10px] font-black text-white uppercase tracking-[0.4em] mb-10 flex items-center gap-4">
                <CheckCircle className="w-4 h-4" /> Strategic Recommendation..
              </h2>
              <p className="text-gray-300 leading-relaxed text-2xl font-bold tracking-tight">
                {comparison.recommendation}
              </p>
            </div>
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
              className="relative w-full max-w-2xl stitch-container overflow-hidden shadow-2xl shadow-white/5"
            >
              <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                <div>
                  <h3 className="text-2xl font-bold tracking-tight">Select Contract</h3>
                  <p className="text-gray-600 text-sm font-medium mt-1">Choose a version for comparison {isSelecting}</p>
                </div>
                <button onClick={() => setIsSelecting(null)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <X className="w-6 h-6 text-gray-500" />
                </button>
              </div>
              <div className="p-8 max-h-[60vh] overflow-y-auto space-y-4 custom-scrollbar">
                {contracts.length === 0 ? (
                  <div className="text-center py-16">
                    <FileText className="w-16 h-16 text-gray-800 mx-auto mb-6" />
                    <p className="text-gray-600 font-medium text-lg">No contracts found.</p>
                    <p className="text-gray-700 text-sm mt-2">Please upload some documents first.</p>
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
                      className="p-5 bg-white/[0.02] border border-white/5 rounded-2xl hover:border-white/20 hover:bg-white/[0.04] cursor-pointer transition-all flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-5">
                        <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors">
                          <FileText className="w-6 h-6 text-gray-500 group-hover:text-white transition-colors" />
                        </div>
                        <div>
                          <p className="font-bold text-white text-lg group-hover:text-white transition-colors">{c.fileName}</p>
                          <p className="text-[10px] font-black uppercase tracking-widest text-gray-600 mt-1">{new Date(c.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' })}</p>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-700 group-hover:text-white group-hover:translate-x-1 transition-all" />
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
