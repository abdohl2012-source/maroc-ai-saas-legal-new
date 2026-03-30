import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import { 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  FileText, 
  ChevronLeft, 
  ShieldAlert, 
  Zap, 
  BookOpen, 
  Printer, 
  Download, 
  Share2, 
  MessageSquare,
  Sparkles,
  Copy,
  Calendar,
  Globe,
  User,
  ChevronRight,
  Scale
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useReactToPrint } from 'react-to-print';
import { cn } from '../utils/cn';

import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';
import { ChatModal } from '../components/ChatModal';

import { Sparkles as SparklesComp } from '../components/ui/sparkles';
import { TimelineContent } from '../components/ui/timeline-animation';
import { VerticalCutReveal } from '../components/ui/vertical-cut-reveal';

export const Analysis: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [contract, setContract] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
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

  const handlePrint = useReactToPrint({
    contentRef: pageRef,
    documentTitle: contract ? `Analysis_${contract.fileName}` : 'Contract_Analysis',
  });

  useEffect(() => {
    if (!user || !id) return;

    const docRef = doc(db, 'contracts', id);
    const unsubscribe = onSnapshot(docRef, (snapshot) => {
      if (snapshot.exists()) {
        setContract({ id: snapshot.id, ...snapshot.data() });
      } else {
        setError('Contract not found.');
      }
      setLoading(false);
    }, (err) => {
      console.error(err);
      setError('Failed to load contract.');
      setLoading(false);
      handleFirestoreError(err, OperationType.GET, `contracts/${id}`, { uid: user.uid, email: user.email });
    });

    return () => unsubscribe();
  }, [user, id]);

  const [currentStage, setCurrentStage] = useState(0);
  const stages = [
    { label: "Initializing secure connection...", progress: 10 },
    { label: "Extracting document content...", progress: 25 },
    { label: "Identifying contract type & parties...", progress: 40 },
    { label: "Analyzing clauses against Moroccan D.O.C...", progress: 60 },
    { label: "Scanning for potential legal risks...", progress: 75 },
    { label: "Generating strategic recommendations...", progress: 90 },
    { label: "Finalizing your legal report...", progress: 98 },
  ];

  useEffect(() => {
    if (contract?.status === 'processing') {
      const interval = setInterval(() => {
        setCurrentStage(prev => (prev < stages.length - 1 ? prev + 1 : prev));
      }, 7000); // Advance every 7 seconds
      return () => clearInterval(interval);
    }
  }, [contract?.status]);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#001a33] min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-[#d4af37] border-b-2 border-transparent"></div>
      </div>
    );
  }

  if (error || !contract) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center px-4 bg-[#001a33] min-h-screen">
        <AlertTriangle className="w-12 h-12 text-red-500 mb-4" />
        <h2 className="text-xl font-bold text-white mb-2">Error</h2>
        <p className="text-gray-400 mb-6">{error}</p>
        <Link to="/dashboard" className="bg-[#d4af37] text-[#001a33] px-6 py-3 rounded-lg font-bold hover:opacity-90 transition-colors">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  if (contract.status === 'failed') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center px-4 py-20 bg-[#001a33] min-h-screen">
        <div className="bg-[#00264d] border border-red-500/20 p-12 rounded-2xl max-w-lg w-full shadow-[0px_-13px_300px_0px_#ef444420]">
          <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-white mb-4">Analysis Failed</h2>
          <p className="text-gray-300 mb-8">
            {contract.error || "An unexpected error occurred during contract analysis."}
          </p>
          <Link to="/upload" className="bg-[#d4af37] text-[#001a33] px-8 py-3 rounded-lg font-bold hover:opacity-90 transition-all">
            Try Uploading Again
          </Link>
        </div>
      </div>
    );
  }

  if (contract.status === 'processing') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center px-4 py-20 bg-[#001a33] min-h-screen">
        <div className="bg-[#00264d] border border-[#d4af37]/20 p-12 rounded-2xl max-w-lg w-full shadow-[0px_-13px_300px_0px_#d4af3720]">
          <div className="relative w-20 h-20 mx-auto mb-8">
            <div className="absolute inset-0 border-4 border-white/10 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-[#d4af37] rounded-full border-t-transparent animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-[#d4af37] animate-pulse" />
            </div>
          </div>
          
          <h2 className="text-2xl font-bold text-white mb-2">Analyzing Contract...</h2>
          
          <div className="h-6 mb-8 overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.p 
                key={currentStage}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-[#d4af37] font-medium"
              >
                {stages[currentStage].label}
              </motion.p>
            </AnimatePresence>
          </div>

          <p className="text-gray-400 mb-8 text-sm">
            Our AI is reviewing <span className="text-white font-medium">{contract.fileName}</span> against Moroccan legal frameworks. This usually takes 30-60 seconds.
          </p>
          
          <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden mb-2">
            <motion.div 
              className="bg-[#d4af37] h-full rounded-full"
              initial={{ width: "0%" }}
              animate={{ width: `${stages[currentStage].progress}%` }}
              transition={{ duration: 1, ease: "easeInOut" }}
            />
          </div>
          <div className="flex justify-between text-[10px] font-bold text-gray-500 uppercase tracking-widest">
            <span>Progress</span>
            <span>{stages[currentStage].progress}%</span>
          </div>
        </div>
      </div>
    );
  }

  const analysis = contract.analysis;
  const healthScore = analysis?.analytics_dashboard?.overall_health_score || 0;

  return (
    <div className="min-h-screen mx-auto relative bg-[#001a33] overflow-x-hidden w-full" ref={pageRef}>
      <div className="relative z-50 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        <TimelineContent
          as="div"
          animationNum={0}
          timelineRef={pageRef}
          customVariants={revealVariants}
          className="mb-12 flex flex-col md:flex-row md:items-center justify-between gap-6"
        >
          <div>
            <Link to="/dashboard" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-4 group">
              <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              Back to Dashboard
            </Link>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-[#d4af37]/10 rounded-lg flex items-center justify-center border border-[#d4af37]/30">
                <FileText className="w-6 h-6 text-[#d4af37]" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white truncate max-w-2xl font-serif">
                  <VerticalCutReveal
                    splitBy="words"
                    staggerDuration={0.05}
                    staggerFrom="first"
                    transition={{ type: "spring", stiffness: 250, damping: 40, delay: 0 }}
                  >
                    {contract.fileName}
                  </VerticalCutReveal>
                </h1>
                <p className="text-gray-400 flex items-center flex-wrap gap-2 mt-1">
                  Analyzed on {contract.createdAt?.toDate().toLocaleDateString()}
                  {contract.selectedPages && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#d4af37]/10 text-[#d4af37] text-xs font-bold uppercase border border-[#d4af37]/30">
                      Pages: {contract.selectedPages.join(', ')}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 text-xs font-bold uppercase border border-emerald-500/30">
                    <CheckCircle className="w-3 h-3" /> Completed
                  </span>
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => handlePrint()}
              className="flex items-center gap-2 bg-[#00264d] border border-[#d4af37]/30 text-white px-4 py-2 rounded-lg hover:bg-[#003366] transition-colors shadow-lg"
            >
              <Printer className="w-4 h-4" />
              Print Report
            </button>
            <button className="flex items-center gap-2 bg-gradient-to-t from-[#d4af37] to-[#b8973b] text-[#001a33] px-4 py-2 rounded-lg font-bold hover:opacity-90 transition-colors shadow-lg border border-[#d4af37]">
              <Download className="w-4 h-4" />
              Export JSON
            </button>
          </div>
        </TimelineContent>

        <div ref={pageRef} className="print:p-8 print:bg-white print:text-black">
          {analysis ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column: Summary & Risk Gauge */}
              <TimelineContent
                as="div"
                animationNum={1}
                timelineRef={pageRef}
                customVariants={revealVariants}
                className="lg:col-span-1 space-y-8"
              >
                {/* Health Score Card */}
                <div className="bg-gradient-to-r from-[#00264d] via-[#001a33] to-[#00264d] border border-[#d4af37]/30 rounded-2xl p-8 print:border-black print:bg-gray-50 shadow-[0px_-13px_300px_0px_#d4af3710]">
                  <h3 className="text-white font-bold mb-8 flex items-center gap-2 font-serif">
                    <ShieldAlert className="w-5 h-5 text-[#d4af37]" />
                    Overall Health Score
                  </h3>
                  
                  <div className="flex flex-col items-center text-center">
                    <div className="relative w-40 h-40 mb-6">
                      <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                        <circle 
                          cx="50" cy="50" r="45" 
                          fill="none" stroke="currentColor" 
                          strokeWidth="10" className="text-white/5 print:text-gray-200"
                        />
                        <motion.circle 
                          cx="50" cy="50" r="45" 
                          fill="none" stroke="currentColor" 
                          strokeWidth="10" strokeDasharray="283"
                          initial={{ strokeDashoffset: 283 }}
                          animate={{ strokeDashoffset: 283 - (283 * healthScore) / 100 }}
                          transition={{ duration: 1.5, ease: "easeOut" }}
                          className={cn(
                            healthScore < 40 ? "text-red-500" : healthScore < 70 ? "text-yellow-500" : "text-emerald-500"
                          )}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-4xl font-bold text-white">{healthScore}</span>
                        <span className="text-xs text-gray-400 uppercase font-bold">Score / 100</span>
                      </div>
                    </div>
                    
                    <div className={cn(
                      "px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-6 border",
                      healthScore < 40 ? "bg-red-500/10 text-red-500 border-red-500/30" : healthScore < 70 ? "bg-yellow-500/10 text-yellow-500 border-yellow-500/30" : "bg-emerald-500/10 text-emerald-500 border-emerald-500/30"
                    )}>
                      {healthScore < 40 ? 'Critical Risk' : healthScore < 70 ? 'Needs Review' : 'Healthy'}
                    </div>
                  </div>

                  <div className="space-y-4 mt-8 pt-8 border-t border-[#d4af37]/10">
                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                      <span className="text-sm text-gray-400">Lawyer Effort Saved</span>
                      <span className="text-sm text-white font-medium">{analysis.analytics_dashboard?.lawyer_effort_saved_hours}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                      <span className="text-sm text-gray-400">Primary Law</span>
                      <span className="text-sm text-white font-medium text-right max-w-[60%]">{analysis.analytics_dashboard?.primary_law_reference}</span>
                    </div>
                  </div>
                </div>

                {/* Comparison Metrics */}
                <div className="bg-gradient-to-r from-[#00264d] via-[#001a33] to-[#00264d] border border-[#d4af37]/30 rounded-2xl p-8 print:border-black print:bg-white shadow-[0px_-13px_300px_0px_#d4af3710]">
                  <h3 className="text-white font-bold mb-6 flex items-center gap-2 font-serif">
                    <Scale className="w-5 h-5 text-[#d4af37]" />
                    Comparison Metrics
                  </h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                      <span className="text-sm text-gray-400">Fairness Balance</span>
                      <span className="text-sm text-white font-medium">{analysis.comparison_metrics?.fairness_balance}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                      <span className="text-sm text-gray-400">Market Standard Match</span>
                      <span className="text-sm text-white font-medium">{analysis.comparison_metrics?.market_standard_match}</span>
                    </div>
                  </div>
                </div>

                {/* Timeline Events */}
                {analysis.timeline_events && analysis.timeline_events.length > 0 && (
                  <div className="bg-gradient-to-r from-[#00264d] via-[#001a33] to-[#00264d] border border-[#d4af37]/30 rounded-2xl p-8 print:border-black print:bg-white shadow-[0px_-13px_300px_0px_#d4af3710]">
                    <h3 className="text-white font-bold mb-6 flex items-center gap-2 font-serif">
                      <Calendar className="w-5 h-5 text-[#d4af37]" />
                      Timeline Events
                    </h3>
                    <div className="space-y-4">
                      {analysis.timeline_events.map((event: any, i: number) => (
                        <div key={i} className="p-4 bg-[#d4af37]/5 rounded-xl border border-[#d4af37]/30">
                          <p className="text-sm font-bold text-white mb-1">{event.estimated_date}</p>
                          <p className="text-xs text-[#d4af37] font-bold mb-2">{event.event_name}</p>
                          <p className="text-[10px] text-gray-300 mb-1">Trigger: {event.trigger_condition}</p>
                          <p className="text-[10px] text-red-400 italic leading-relaxed">Penalty: {event.penalty_if_missed}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </TimelineContent>

              {/* Right Column: Actionable Clauses & Next Steps */}
              <TimelineContent
                as="div"
                animationNum={2}
                timelineRef={pageRef}
                customVariants={revealVariants}
                className="lg:col-span-2 space-y-8"
              >
                {/* Next Steps Checklist */}
                {analysis.next_steps_checklist && analysis.next_steps_checklist.length > 0 && (
                  <div className="bg-gradient-to-r from-[#00264d] via-[#001a33] to-[#00264d] border border-[#d4af37]/30 rounded-2xl p-8 print:border-black print:bg-white shadow-[0px_-13px_300px_0px_#d4af3710]">
                    <h3 className="text-white font-bold mb-6 flex items-center gap-2 font-serif">
                      <CheckCircle className="w-5 h-5 text-emerald-500" />
                      Next Steps Checklist
                    </h3>
                    <ul className="space-y-4">
                      {analysis.next_steps_checklist.map((step: string, i: number) => (
                        <li key={i} className="flex items-start gap-3 text-gray-300 text-sm leading-relaxed print:text-black">
                          <div className="w-1.5 h-1.5 rounded-full bg-[#d4af37] shrink-0 mt-2"></div>
                          {step}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-2xl font-bold text-white flex items-center gap-3 print:text-black font-serif">
                    <AlertTriangle className="w-6 h-6 text-red-500" />
                    Actionable Clauses
                  </h3>
                  <span className="text-xs font-bold text-gray-400 bg-[#d4af37]/5 px-3 py-1 rounded-full border border-[#d4af37]/30">
                    {analysis.actionable_clauses?.length || 0} Issues Found
                  </span>
                </div>
                
                {analysis.actionable_clauses?.length === 0 ? (
                  <div className="bg-gradient-to-r from-[#00264d] via-[#001a33] to-[#00264d] border border-[#d4af37]/30 rounded-2xl p-12 text-center shadow-[0px_-13px_300px_0px_#d4af3710]">
                    <CheckCircle className="w-12 h-12 text-emerald-500/20 mx-auto mb-4" />
                    <h4 className="text-xl font-bold text-white mb-2">No High-Risk Clauses Found</h4>
                    <p className="text-gray-400 text-sm">Our AI didn't identify any critically dangerous clauses in this document.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {analysis.actionable_clauses?.map((clause: any, i: number) => (
                      <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        key={i} 
                        className="bg-gradient-to-r from-[#00264d] via-[#001a33] to-[#00264d] border border-[#d4af37]/30 rounded-2xl p-8 relative overflow-hidden group print:border-black print:bg-white print:break-inside-avoid shadow-[0px_-13px_300px_0px_#d4af3710]"
                      >
                        <div className="flex items-center justify-between mb-6">
                          <div className={cn(
                            "px-3 py-1 rounded text-[10px] font-bold uppercase tracking-wider border",
                            clause.severity === 'CRITICAL' ? 'bg-red-500/10 text-red-500 border-red-500/30' : 
                            clause.severity === 'WARNING' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30' : 
                            'bg-blue-500/10 text-blue-500 border-blue-500/30'
                          )}>
                            {clause.severity}
                          </div>
                          <span className="text-gray-500 font-bold text-xs">{clause.location}</span>
                        </div>
                        
                        <div className="bg-[#d4af37]/5 rounded-xl p-6 border-l-4 border-[#d4af37] font-serif italic text-gray-300 text-lg leading-relaxed print:bg-gray-50 print:text-black mb-8">
                          "{clause.original_text}"
                        </div>
                        
                        <div className="space-y-3 mb-8">
                          <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 text-red-500" />
                            Legal Issue (Moroccan Law)
                          </h4>
                          <p className="text-sm text-gray-300 leading-relaxed print:text-black">
                            {clause.legal_issue}
                          </p>
                        </div>

                        <div className="mt-8 pt-8 border-t border-white/5 space-y-6">
                          <div className="flex items-center justify-between">
                            <h4 className="text-xs font-bold text-emerald-500 uppercase tracking-wider flex items-center gap-2">
                              <CheckCircle className="w-4 h-4" /> Proposed Fix ({clause.action_type})
                            </h4>
                          </div>
                          
                          {clause.proposed_fix && (
                            <motion.div 
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-6 mt-4"
                            >
                              <p className="text-sm text-gray-200 italic leading-relaxed">
                                "{clause.proposed_fix}"
                              </p>
                              <button 
                                onClick={() => navigator.clipboard.writeText(clause.proposed_fix)}
                                className="mt-4 text-xs font-bold text-gray-400 hover:text-white flex items-center gap-2 transition-colors"
                              >
                                <Copy className="w-4 h-4" /> Copy to Clipboard
                              </button>
                            </motion.div>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </TimelineContent>
            </div>
          ) : (
            <div className="text-center py-20">
              <p className="text-gray-400">Analysis data is not available.</p>
            </div>
          )}
        </div>

        {/* Floating Action Button for Chat */}
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsChatOpen(true)}
          className="fixed bottom-8 right-8 w-16 h-16 bg-gradient-to-t from-[#d4af37] to-[#b8973b] text-[#001a33] rounded-full shadow-2xl flex items-center justify-center group z-[110] border border-[#d4af37]"
        >
          <MessageSquare className="w-6 h-6" />
          <span className="absolute right-full mr-4 bg-white text-black px-3 py-1.5 rounded-lg text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
            Ask AI about this contract
            </span>
        </motion.button>

        {contract && (
          <ChatModal 
            isOpen={isChatOpen} 
            onClose={() => setIsChatOpen(false)} 
            contractId={contract.id} 
            contractName={contract.fileName} 
          />
        )}
      </div>
    </div>
  );
};
