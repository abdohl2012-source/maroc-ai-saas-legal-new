import React, { useEffect, useState, useMemo, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { collection, query, where, orderBy, onSnapshot, doc, deleteDoc, writeBatch } from 'firebase/firestore';
import { Link, useSearchParams } from 'react-router-dom';
import { FileText, Clock, AlertTriangle, CheckCircle, Upload, ChevronRight, Search, Filter, MoreVertical, Scale, Calendar, Trash2, Download as DownloadIcon, X, ArrowUp, ArrowDown, ChevronUp, ChevronDown, Brain, MessageSquare, Zap, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Skeleton } from '../components/Skeleton';
import { cn } from '../utils/cn';

import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';
import { Sparkles as SparklesComp } from '../components/ui/sparkles';
import { TimelineContent } from '../components/ui/timeline-animation';
import { VerticalCutReveal } from '../components/ui/vertical-cut-reveal';

export const Dashboard: React.FC = () => {
  const { user, profile } = useAuth();
  const [contracts, setContracts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'completed' | 'processing' | 'failed'>('all');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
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

    const q = query(
      collection(db, 'contracts'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setContracts(docs);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching contracts:", error);
      setLoading(false);
      handleFirestoreError(error, OperationType.LIST, 'contracts', { uid: user.uid, email: user.email });
    });

    return () => unsubscribe();
  }, [user]);

  const filteredContracts = useMemo(() => {
    return contracts.filter(c => {
      const matchesSearch = c.fileName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || c.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [contracts, searchTerm, filterStatus]);

  const toggleSelect = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) newSelected.delete(id);
    else newSelected.add(id);
    setSelectedIds(newSelected);
  };

  const handleBulkDelete = async () => {
    if (!user || selectedIds.size === 0) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedIds.size} contracts?`)) return;

    setLoading(true);
    try {
      const batch = writeBatch(db);
      selectedIds.forEach(id => {
        batch.delete(doc(db, 'contracts', id));
      });
      await batch.commit();
      setSelectedIds(new Set());
    } catch (err) {
      console.error("Bulk delete error:", err);
      handleFirestoreError(err, OperationType.DELETE, 'contracts/bulk');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen mx-auto relative bg-[#001a33] overflow-x-hidden w-full">
        <div className="max-w-7xl mx-auto px-4 py-32 relative z-50">
          <div className="animate-pulse space-y-8">
            <div className="h-12 bg-white/5 rounded-lg w-1/4"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => <div key={i} className="h-48 bg-white/5 rounded-xl border border-white/10"></div>)}
            </div>
          </div>
        </div>
      </div>
    );
  }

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

      <div className="relative z-50 pt-32 pb-12 max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3 space-y-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-4xl font-serif font-medium text-white mb-2">
              <VerticalCutReveal
                splitBy="words"
                staggerDuration={0.15}
                staggerFrom="first"
                reverse={true}
                transition={{ type: "spring", stiffness: 250, damping: 40, delay: 0 }}
              >
                My Contracts
              </VerticalCutReveal>
            </h1>
            <TimelineContent
              as="p"
              animationNum={0}
              timelineRef={pageRef}
              customVariants={revealVariants}
              className="text-gray-300"
            >
              Manage and analyze your legal documents
            </TimelineContent>
          </div>
          <TimelineContent
            as="div"
            animationNum={1}
            timelineRef={pageRef}
            customVariants={revealVariants}
            className="flex items-center gap-4"
          >
            <Link 
              to="/upload" 
              className="bg-gradient-to-t from-[#d4af37] to-[#b8973b] text-[#001a33] px-6 py-3 rounded-lg font-bold hover:opacity-90 transition-all flex items-center gap-2 shadow-lg shadow-[#d4af37]/20 border border-[#d4af37]"
            >
              <Upload className="w-5 h-5" />
              New Analysis
            </Link>
          </TimelineContent>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
              {[
            { title: 'Total', count: contracts.length, icon: FileText, color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/30' },
            { title: 'Completed', count: contracts.filter(c => c.status === 'completed').length, icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30' },
            { title: 'Processing', count: contracts.filter(c => c.status === 'processing').length, icon: Clock, color: 'text-yellow-500', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30' },
            { title: 'Failed', count: contracts.filter(c => c.status === 'failed').length, icon: AlertTriangle, color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/30' }
          ].map((stat, idx) => (
            <TimelineContent
              key={stat.title}
              as="div"
              animationNum={2 + idx}
              timelineRef={pageRef}
              customVariants={revealVariants}
              className="bg-gradient-to-r from-[#00264d] via-[#001a33] to-[#00264d] border border-[#d4af37]/30 p-6 rounded-xl shadow-[0px_-13px_300px_0px_#d4af3710]"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className={`w-10 h-10 rounded-lg ${stat.bg} ${stat.border} border flex items-center justify-center`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
                <span className="text-gray-300 font-medium">{stat.title}</span>
              </div>
              <p className="text-3xl font-bold text-white font-serif">{stat.count}</p>
            </TimelineContent>
          ))}
            </div>

            <TimelineContent
              as="div"
              animationNum={6}
          timelineRef={pageRef}
          customVariants={revealVariants}
          className="bg-gradient-to-r from-[#00264d] via-[#001a33] to-[#00264d] border border-[#d4af37]/30 rounded-xl overflow-hidden shadow-[0px_-13px_300px_0px_#d4af3710]"
        >
          <div className="p-6 border-b border-[#d4af37]/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#d4af37]" />
              <input 
                type="text" 
                placeholder="Search contracts..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-[#001a33]/50 border border-[#d4af37]/30 rounded-lg pl-10 pr-4 py-2 text-white focus:outline-none focus:border-[#d4af37] transition-colors"
              />
            </div>
            <div className="flex items-center gap-4">
              <select 
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
                className="bg-[#001a33]/50 border border-[#d4af37]/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[#d4af37] transition-colors"
              >
                <option value="all">All Status</option>
                <option value="completed">Completed</option>
                <option value="processing">Processing</option>
                <option value="failed">Failed</option>
              </select>
              {selectedIds.size > 0 && (
                <button 
                  onClick={handleBulkDelete}
                  className="flex items-center gap-2 text-red-400 hover:text-red-300 transition-colors px-4 py-2"
                >
                  <Trash2 className="w-5 h-5" />
                  Delete ({selectedIds.size})
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left border-b border-[#d4af37]/30 bg-[#001a33]/30">
                  <th className="p-6 w-12">
                    <input 
                      type="checkbox"
                      checked={selectedIds.size === filteredContracts.length && filteredContracts.length > 0}
                      onChange={(e) => {
                        if (e.target.checked) setSelectedIds(new Set(filteredContracts.map(c => c.id)));
                        else setSelectedIds(new Set());
                      }}
                      className="rounded border-[#d4af37]/30 bg-[#001a33]/50 text-[#d4af37] focus:ring-[#d4af37]"
                    />
                  </th>
                  <th className="p-6 text-gray-300 font-medium">Contract Name</th>
                  <th className="p-6 text-gray-300 font-medium">Status</th>
                  <th className="p-6 text-gray-300 font-medium">Risk Score</th>
                  <th className="p-6 text-gray-300 font-medium">Date</th>
                  <th className="p-6 text-gray-300 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d4af37]/10">
                {filteredContracts.map(contract => (
                  <tr key={contract.id} className="hover:bg-[#d4af37]/5 transition-colors group">
                    <td className="p-6">
                      <input 
                        type="checkbox"
                        checked={selectedIds.has(contract.id)}
                        onChange={() => toggleSelect(contract.id)}
                        className="rounded border-[#d4af37]/30 bg-[#001a33]/50 text-[#d4af37] focus:ring-[#d4af37]"
                      />
                    </td>
                    <td className="p-6">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-[#d4af37]" />
                        <span className="font-medium text-white">{contract.fileName}</span>
                      </div>
                    </td>
                    <td className="p-6">
                      <div className={cn(
                        "inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border",
                        contract.status === 'completed' ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/30" :
                        contract.status === 'processing' ? "bg-yellow-500/10 text-yellow-500 border-yellow-500/30" :
                        "bg-red-500/10 text-red-500 border-red-500/30"
                      )}>
                        {contract.status === 'completed' && <CheckCircle className="w-3 h-3" />}
                        {contract.status === 'processing' && <Clock className="w-3 h-3 animate-spin" />}
                        {contract.status === 'failed' && <AlertTriangle className="w-3 h-3" />}
                        {contract.status}
                      </div>
                    </td>
                    <td className="p-6">
                      {contract.status === 'completed' ? (
                        <div className="flex items-center gap-2">
                          <div className="w-12 bg-[#001a33]/50 border border-[#d4af37]/30 h-2 rounded-full overflow-hidden">
                            <div 
                              className={cn(
                                "h-full rounded-full",
                                (contract.analysis?.risk_score || 0) >= 7 ? "bg-red-500" :
                                (contract.analysis?.risk_score || 0) >= 4 ? "bg-yellow-500" :
                                "bg-emerald-500"
                              )}
                              style={{ width: `${(contract.analysis?.risk_score || 0) * 10}%` }}
                            />
                          </div>
                          <span className="text-sm font-bold text-white">{contract.analysis?.risk_score || 0}/10</span>
                        </div>
                      ) : (
                        <span className="text-gray-500">—</span>
                      )}
                    </td>
                    <td className="p-6 text-gray-400 text-sm">
                      {contract.createdAt?.toDate ? contract.createdAt.toDate().toLocaleDateString() : 'Just now'}
                    </td>
                    <td className="p-6">
                      <Link 
                        to={`/analysis/${contract.id}`}
                        className="text-[#d4af37] hover:text-[#b8973b] font-bold text-sm flex items-center gap-1"
                      >
                        View Analysis
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
                {filteredContracts.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-12 text-center">
                      <FileText className="w-12 h-12 text-[#d4af37]/50 mx-auto mb-4" />
                      <p className="text-gray-400">No contracts found matching your search.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </TimelineContent>
          </div>

          <div className="lg:col-span-1 space-y-6">
            <TimelineContent
              as="div"
              animationNum={7}
              timelineRef={pageRef}
              customVariants={revealVariants}
              className="bg-gradient-to-r from-[#00264d] via-[#001a33] to-[#00264d] border border-[#d4af37]/30 p-6 rounded-xl shadow-[0px_-13px_300px_0px_#d4af3710] sticky top-32"
            >
              <h3 className="text-xl font-serif font-bold text-white mb-6 flex items-center gap-2">
                <Zap className="w-5 h-5 text-[#d4af37]" />
                Quick Actions & Features
              </h3>
              
              <div className="space-y-4">
                <Link to="/upload" className="flex items-start gap-4 p-3 rounded-lg hover:bg-[#d4af37]/10 transition-colors group">
                  <div className="w-10 h-10 rounded-lg bg-[#d4af37]/10 border border-[#d4af37]/30 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                    <Brain className="w-5 h-5 text-[#d4af37]" />
                  </div>
                  <div>
                    <h4 className="text-white font-medium text-sm mb-1">AI Contract Analysis</h4>
                    <p className="text-gray-400 text-xs">Upload and analyze legal documents instantly.</p>
                  </div>
                </Link>

                <Link to="/comparison" className="flex items-start gap-4 p-3 rounded-lg hover:bg-[#d4af37]/10 transition-colors group">
                  <div className="w-10 h-10 rounded-lg bg-[#d4af37]/10 border border-[#d4af37]/30 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                    <Scale className="w-5 h-5 text-[#d4af37]" />
                  </div>
                  <div>
                    <h4 className="text-white font-medium text-sm mb-1">Document Comparison</h4>
                    <p className="text-gray-400 text-xs">Compare versions and spot differences.</p>
                  </div>
                </Link>

                <Link to="/image-analysis" className="flex items-start gap-4 p-3 rounded-lg hover:bg-[#d4af37]/10 transition-colors group">
                  <div className="w-10 h-10 rounded-lg bg-[#d4af37]/10 border border-[#d4af37]/30 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                    <FileText className="w-5 h-5 text-[#d4af37]" />
                  </div>
                  <div>
                    <h4 className="text-white font-medium text-sm mb-1">Image Analysis</h4>
                    <p className="text-gray-400 text-xs">Extract text and analyze scanned documents.</p>
                  </div>
                </Link>

                <div className="flex items-start gap-4 p-3 rounded-lg hover:bg-[#d4af37]/10 transition-colors group cursor-pointer" onClick={() => {
                  const chatBtn = document.querySelector('button[aria-label="Open chat"]');
                  if (chatBtn) (chatBtn as HTMLButtonElement).click();
                }}>
                  <div className="w-10 h-10 rounded-lg bg-[#d4af37]/10 border border-[#d4af37]/30 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                    <MessageSquare className="w-5 h-5 text-[#d4af37]" />
                  </div>
                  <div>
                    <h4 className="text-white font-medium text-sm mb-1">AI Legal Assistant</h4>
                    <p className="text-gray-400 text-xs">Chat with our AI for legal guidance.</p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-3 rounded-lg hover:bg-[#d4af37]/10 transition-colors group">
                  <div className="w-10 h-10 rounded-lg bg-[#d4af37]/10 border border-[#d4af37]/30 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                    <ShieldCheck className="w-5 h-5 text-[#d4af37]" />
                  </div>
                  <div>
                    <h4 className="text-white font-medium text-sm mb-1">Compliance Check</h4>
                    <p className="text-gray-400 text-xs">Ensure documents meet Moroccan law.</p>
                  </div>
                </div>
              </div>
            </TimelineContent>
          </div>
        </div>
      </div>
    </div>
  );
};
