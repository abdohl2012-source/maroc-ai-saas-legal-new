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

export const Analysis: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [contract, setContract] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const componentRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: componentRef,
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

  const [redlining, setRedlining] = useState<Record<number, { text: string; loading: boolean }>>({});

  const generateRedline = async (index: number, clauseText: string, riskDescription: string) => {
    setRedlining(prev => ({ ...prev, [index]: { text: '', loading: true } }));
    try {
      const response = await fetch('/api/redline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          clauseText, 
          riskDescription, 
          contractType: contract.analysis?.contract_info?.type 
        }),
      });
      const data = await response.json();
      if (data.redlinedText) {
        setRedlining(prev => ({ ...prev, [index]: { text: data.redlinedText, loading: false } }));
      }
    } catch (err) {
      console.error("Redline error:", err);
      setRedlining(prev => ({ ...prev, [index]: { text: 'Failed to generate redline.', loading: false } }));
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-[#c9a84c] border-b-2 border-transparent"></div>
      </div>
    );
  }

  if (error || !contract) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
        <AlertTriangle className="w-12 h-12 text-red-500 mb-4" />
        <h2 className="text-xl font-bold text-white mb-2">Error</h2>
        <p className="text-gray-400 mb-6">{error}</p>
        <Link to="/dashboard" className="bg-[#c9a84c] text-[#0a1628] px-6 py-3 rounded-lg font-bold hover:bg-[#b8973b] transition-colors">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  if (contract.status === 'failed') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center px-4 py-20">
        <div className="bg-red-500/10 border border-red-500/20 p-12 rounded-2xl max-w-lg w-full">
          <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-white mb-4">Analysis Failed</h2>
          <p className="text-gray-300 mb-8">
            {contract.error || "An unexpected error occurred during contract analysis."}
          </p>
          <Link to="/upload" className="bg-[#c9a84c] text-[#0a1628] px-8 py-3 rounded-lg font-bold hover:bg-[#b8973b] transition-all">
            Try Uploading Again
          </Link>
        </div>
      </div>
    );
  }

  if (contract.status === 'processing') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center px-4 py-20">
        <div className="bg-white/5 border border-white/10 p-12 rounded-2xl max-w-lg w-full">
          <div className="relative w-20 h-20 mx-auto mb-8">
            <div className="absolute inset-0 border-4 border-white/10 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-[#c9a84c] rounded-full border-t-transparent animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-[#c9a84c] animate-pulse" />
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
                className="text-[#c9a84c] font-medium"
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
              className="bg-[#c9a84c] h-full rounded-full"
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
  const riskScore = analysis?.scores?.risk_score || analysis?.risk_score || 0;
  const complianceScore = analysis?.scores?.compliance_score || 0;
  const leverageScore = analysis?.scores?.negotiation_leverage || 0;

  return (
    <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
      <div className="mb-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <Link to="/dashboard" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-4 group">
            <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Dashboard
          </Link>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-[#c9a84c]/10 rounded-lg flex items-center justify-center">
              <FileText className="w-6 h-6 text-[#c9a84c]" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white truncate max-w-2xl">{contract.fileName}</h1>
              <p className="text-gray-400 flex items-center flex-wrap gap-2 mt-1">
                Analyzed on {contract.createdAt?.toDate().toLocaleDateString()}
                {contract.selectedPages && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#c9a84c]/10 text-[#c9a84c] text-xs font-bold uppercase">
                    Pages: {contract.selectedPages.join(', ')}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 text-xs font-bold uppercase">
                  <CheckCircle className="w-3 h-3" /> Completed
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => handlePrint()}
            className="flex items-center gap-2 bg-white/5 border border-white/10 text-white px-4 py-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            <Printer className="w-4 h-4" />
            Print Report
          </button>
          <button className="flex items-center gap-2 bg-[#c9a84c] text-[#0a1628] px-4 py-2 rounded-lg font-bold hover:bg-[#b8973b] transition-colors">
            <Download className="w-4 h-4" />
            Export JSON
          </button>
        </div>
      </div>

      <div ref={componentRef} className="print:p-8 print:bg-white print:text-black">
        {analysis ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Summary & Risk Gauge */}
            <div className="lg:col-span-1 space-y-8">
              {/* Risk Gauge Card */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-8 print:border-black print:bg-gray-50">
                <h3 className="text-white font-bold mb-8 flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-[#c9a84c]" />
                  Risk Assessment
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
                        animate={{ strokeDashoffset: 283 - (283 * riskScore) / 10 }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        className={cn(
                          riskScore >= 7 ? "text-red-500" : riskScore >= 4 ? "text-yellow-500" : "text-emerald-500"
                        )}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-4xl font-bold text-white">{riskScore}</span>
                      <span className="text-xs text-gray-400 uppercase font-bold">Score / 10</span>
                    </div>
                  </div>
                  
                  <div className={cn(
                    "px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-6",
                    riskScore >= 7 ? "bg-red-500/10 text-red-500" : riskScore >= 4 ? "bg-yellow-500/10 text-yellow-500" : "bg-emerald-500/10 text-emerald-500"
                  )}>
                    {riskScore >= 7 ? 'High Risk' : riskScore >= 4 ? 'Moderate Risk' : 'Low Risk'}
                  </div>
                  
                  <p className="text-sm text-gray-400 leading-relaxed print:text-gray-700">
                    {analysis.risk_justification}
                  </p>

                  <div className="grid grid-cols-2 gap-4 w-full mt-8 pt-8 border-t border-white/10">
                    <div className="text-center">
                      <p className="text-xs text-gray-500 uppercase font-bold mb-1">Compliance</p>
                      <p className="text-xl font-bold text-white">{complianceScore}%</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-gray-500 uppercase font-bold mb-1">Leverage</p>
                      <p className="text-xl font-bold text-white">{leverageScore}/10</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-8 print:border-black print:bg-white">
                <h3 className="text-white font-bold mb-6 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#c9a84c]" />
                  Contract Details
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center py-2 border-b border-white/5">
                    <span className="text-sm text-gray-400">Type</span>
                    <span className="text-sm text-white font-medium">{analysis.contract_info?.type}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-white/5">
                    <span className="text-sm text-gray-400">Jurisdiction</span>
                    <span className="text-sm text-white font-medium">{analysis.contract_info?.jurisdiction}</span>
                  </div>
                  <div className="py-2">
                    <span className="text-sm text-gray-400 block mb-3">Parties Involved</span>
                    <div className="flex flex-wrap gap-2">
                      {analysis.contract_info?.parties?.map((party: string, i: number) => (
                        <span key={i} className="px-3 py-1 bg-white/5 rounded-lg text-xs text-white border border-white/10">
                          {party}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-8 print:border-black print:bg-white">
                <h3 className="text-white font-bold mb-6 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-[#c9a84c]" />
                  Key Dates
                </h3>
                <div className="space-y-4">
                  {analysis.key_dates?.map((date: any, i: number) => (
                    <div key={i} className="p-4 bg-white/5 rounded-xl border border-white/5">
                      <p className="text-sm font-bold text-white mb-1">{date.date}</p>
                      <p className="text-xs text-gray-400 mb-2">{date.event}</p>
                      <p className="text-[10px] text-gray-500 italic leading-relaxed">{date.significance}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Key Clauses & Dangerous Clauses */}
            <div className="lg:col-span-2 space-y-8">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-8 print:border-black print:bg-white">
                <h3 className="text-white font-bold mb-6 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-[#c9a84c]" />
                  Executive Summary
                </h3>
                <ul className="space-y-4">
                  {analysis.summary?.map((point: string, i: number) => (
                    <li key={i} className="flex items-start gap-3 text-gray-300 text-sm leading-relaxed print:text-black">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#c9a84c] shrink-0 mt-2"></div>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>

              {analysis.key_clauses && analysis.key_clauses.length > 0 && (
                <div className="bg-white/5 border border-white/10 rounded-2xl p-8 print:border-black print:bg-white">
                  <h3 className="text-white font-bold mb-6 flex items-center gap-2">
                    <Scale className="w-5 h-5 text-[#c9a84c]" />
                    Important Clauses
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {analysis.key_clauses.map((clause: any, i: number) => (
                      <div key={i} className="p-6 bg-white/5 rounded-xl border border-white/5">
                        <h4 className="text-sm font-bold text-white mb-3">{clause.title}</h4>
                        <p className="text-xs text-gray-400 leading-relaxed mb-4 line-clamp-3 italic">"{clause.content}"</p>
                        <div className="text-[10px] font-bold text-[#c9a84c] uppercase tracking-wider bg-[#c9a84c]/10 px-2 py-1 rounded inline-block">{clause.importance}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold text-white flex items-center gap-3 print:text-black">
                  <AlertTriangle className="w-6 h-6 text-red-500" />
                  Flagged Clauses
                </h3>
                <span className="text-xs font-bold text-gray-400 bg-white/5 px-3 py-1 rounded-full border border-white/10">
                  {analysis.dangerous_clauses?.length || 0} Issues Found
                </span>
              </div>
              
              {analysis.dangerous_clauses?.length === 0 ? (
                <div className="bg-white/5 border border-white/10 rounded-2xl p-12 text-center">
                  <CheckCircle className="w-12 h-12 text-emerald-500/20 mx-auto mb-4" />
                  <h4 className="text-xl font-bold text-white mb-2">No High-Risk Clauses Found</h4>
                  <p className="text-gray-500 text-sm">Our AI didn't identify any critically dangerous clauses in this document.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {analysis.dangerous_clauses?.map((clause: any, i: number) => (
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      key={i} 
                      className="bg-white/5 border border-white/10 rounded-2xl p-8 relative overflow-hidden group print:border-black print:bg-white print:break-inside-avoid"
                    >
                      <div className="flex items-center justify-between mb-6">
                        <div className={cn(
                          "px-3 py-1 rounded text-[10px] font-bold uppercase tracking-wider",
                          clause.severity === 'danger' ? 'bg-red-500/10 text-red-500' : 
                          clause.severity === 'warning' ? 'bg-yellow-500/10 text-yellow-500' : 
                          'bg-blue-500/10 text-blue-500'
                        )}>
                          {clause.severity === 'danger' ? 'Critical Risk' : clause.severity === 'warning' ? 'Warning' : 'Observation'}
                        </div>
                        <span className="text-gray-600 font-bold text-xs">#{i + 1}</span>
                      </div>
                      
                      <h4 className="text-white font-bold text-xl mb-6">{clause.clause_title}</h4>
                      
                      <div className="bg-white/5 rounded-xl p-6 border-l-4 border-[#c9a84c] font-serif italic text-gray-300 text-lg leading-relaxed print:bg-gray-50 print:text-black mb-8">
                        "{clause.clause_text}"
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-3">
                          <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 text-red-500" />
                            Risk Description
                          </h4>
                          <p className="text-sm text-gray-300 leading-relaxed print:text-black">
                            {clause.risk_description}
                          </p>
                        </div>
                        <div className="space-y-3">
                          <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                            <BookOpen className="w-4 h-4 text-[#c9a84c]" />
                            Legal Reference
                          </h4>
                          <div className="bg-white/5 border border-white/5 rounded-xl p-4 print:border-black">
                            <p className="text-sm text-white font-medium leading-relaxed">
                              {clause.legal_reference}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-8 pt-8 border-t border-white/5 space-y-6">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Mitigation Suggestion</h4>
                          <button 
                            onClick={() => generateRedline(i, clause.clause_text, clause.risk_description)}
                            disabled={redlining[i]?.loading}
                            className="text-xs font-bold text-[#c9a84c] hover:text-[#b8973b] flex items-center gap-2 transition-colors disabled:opacity-50"
                          >
                            <Sparkles className="w-4 h-4" />
                            {redlining[i]?.loading ? 'Generating...' : 'Generate Redline'}
                          </button>
                        </div>
                        <p className="text-sm text-white leading-relaxed font-medium">{clause.mitigation_suggestion}</p>
                        
                        {redlining[i]?.text && (
                          <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-[#c9a84c]/5 border border-[#c9a84c]/20 rounded-xl p-6 mt-4"
                          >
                            <h5 className="text-xs font-bold text-[#c9a84c] uppercase tracking-wider mb-4 flex items-center gap-2">
                              <CheckCircle className="w-4 h-4" /> Recommended Counter-Clause
                            </h5>
                            <p className="text-sm text-gray-200 italic leading-relaxed">
                              "{redlining[i].text}"
                            </p>
                            <button 
                              onClick={() => navigator.clipboard.writeText(redlining[i].text)}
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
            </div>
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-gray-500">Analysis data is not available.</p>
          </div>
        )}
      </div>

      {/* Floating Action Button for Chat */}
      <motion.button 
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsChatOpen(true)}
        className="fixed bottom-8 right-8 w-16 h-16 bg-[#c9a84c] text-[#0a1628] rounded-full shadow-2xl flex items-center justify-center group z-[110]"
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
  );
};
