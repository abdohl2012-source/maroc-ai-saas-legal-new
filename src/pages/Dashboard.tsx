import React, { useEffect, useState, useMemo, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { collection, query, where, orderBy, onSnapshot, doc, deleteDoc, writeBatch, limit } from 'firebase/firestore';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { 
  FileText, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  Upload, 
  ChevronRight, 
  Search, 
  Filter, 
  MoreVertical, 
  Scale, 
  Calendar, 
  Trash2, 
  Download as DownloadIcon, 
  X, 
  ArrowUp, 
  ArrowDown, 
  ChevronUp, 
  ChevronDown, 
  Brain, 
  MessageSquare, 
  Zap, 
  ShieldCheck,
  BarChart3,
  History,
  ArrowRight,
  Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '../utils/cn';

import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';
import { Sparkles as SparklesComp } from '../components/ui/sparkles';
import { TimelineContent } from '../components/ui/timeline-animation';
import { VerticalCutReveal } from '../components/ui/vertical-cut-reveal';

export const Dashboard: React.FC = () => {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [contracts, setContracts] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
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

    const unsubscribeContracts = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setContracts(docs);
    }, (error) => {
      console.error("Error fetching contracts:", error);
      if (user) {
        handleFirestoreError(error, OperationType.LIST, 'contracts', { uid: user.uid, email: user.email });
      }
    });

    const activitiesQuery = query(
      collection(db, 'activities'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(10)
    );

    const unsubscribeActivities = onSnapshot(activitiesQuery, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setActivities(docs);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching activities:", error);
      if (user) {
        handleFirestoreError(error, OperationType.LIST, 'activities', { uid: user.uid, email: user.email });
      }
    });

    return () => {
      unsubscribeContracts();
      unsubscribeActivities();
    };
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

  const stats = [
    { label: 'Total Analysé', value: profile?.contractsCount || 0, icon: FileText, color: 'text-blue-400' },
    { label: 'Actions Totales', value: activities.length, icon: Zap, color: 'text-purple-400' },
    { label: 'Risque Élevé', value: contracts.filter(c => (c.analysis?.risk_score || 0) >= 7).length, icon: ShieldCheck, color: 'text-red-400' },
  ];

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
      <div className="relative z-50 pt-32 pb-12 max-w-7xl mx-auto px-4">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-serif font-medium text-white mb-4">
              <VerticalCutReveal
                splitBy="words"
                staggerDuration={0.15}
                staggerFrom="first"
                reverse={true}
                containerClassName="justify-start"
                transition={{ type: "spring", stiffness: 250, damping: 40, delay: 0 }}
              >
                Tableau de Bord
              </VerticalCutReveal>
            </h1>
            <TimelineContent
              as="p"
              animationNum={0}
              timelineRef={pageRef}
              customVariants={revealVariants}
              className="text-gray-300"
            >
              Bienvenue, {profile?.displayName || user?.displayName || 'Utilisateur'}. Voici un aperçu de vos analyses.
            </TimelineContent>
          </div>
          
          <TimelineContent
            as="div"
            animationNum={1}
            timelineRef={pageRef}
            customVariants={revealVariants}
          >
            <button
              onClick={() => navigate('/upload')}
              className="bg-gradient-to-t from-[#d4af37] to-[#b8973b] text-[#001a33] font-bold px-6 py-3 rounded-lg hover:opacity-90 transition-all flex items-center gap-2 shadow-lg shadow-[#d4af37]/20 border border-[#d4af37]"
            >
              <Plus className="w-5 h-5" />
              Nouvelle Analyse
            </button>
          </TimelineContent>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {stats.map((stat, idx) => (
            <TimelineContent
              key={idx}
              as="div"
              animationNum={idx + 2}
              timelineRef={pageRef}
              customVariants={revealVariants}
              className="bg-[#00264d]/50 border border-[#d4af37]/30 p-6 rounded-2xl backdrop-blur-sm"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={cn("p-3 rounded-xl bg-white/5 border border-white/10", stat.color)}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <span className="text-3xl font-bold text-white">{stat.value}</span>
              </div>
              <p className="text-gray-400 text-sm font-medium uppercase tracking-wider">{stat.label}</p>
            </TimelineContent>
          ))}
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Activity */}
          <TimelineContent
            as="div"
            animationNum={5}
            timelineRef={pageRef}
            customVariants={revealVariants}
            className="lg:col-span-2 space-y-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-serif font-medium text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#d4af37]" />
                Analyses Récentes
              </h2>
              <div className="relative flex items-center gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    type="text"
                    placeholder="Rechercher..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="bg-[#001a33]/50 border border-[#d4af37]/30 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-[#d4af37] transition-all w-48 md:w-64"
                  />
                </div>
                {selectedIds.size > 0 && (
                  <button 
                    onClick={handleBulkDelete}
                    className="flex items-center gap-2 text-red-400 hover:text-red-300 transition-colors px-4 py-2 text-sm"
                  >
                    <Trash2 className="w-4 h-4" />
                    Supprimer ({selectedIds.size})
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-4">
              {filteredContracts.length === 0 ? (
                <div className="text-center py-20 bg-[#00264d]/30 border border-dashed border-[#d4af37]/30 rounded-2xl">
                  <FileText className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-400">Aucun contrat trouvé.</p>
                  <button 
                    onClick={() => navigate('/upload')}
                    className="text-[#d4af37] font-bold mt-4 hover:underline"
                  >
                    Commencer une analyse
                  </button>
                </div>
              ) : (
                filteredContracts.map((contract) => (
                  <motion.div
                    key={contract.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    onClick={() => navigate(`/analysis/${contract.id}`)}
                    className="group bg-[#00264d]/50 border border-[#d4af37]/20 p-5 rounded-xl hover:border-[#d4af37] transition-all cursor-pointer flex items-center justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex items-center" onClick={(e) => { e.stopPropagation(); toggleSelect(contract.id); }}>
                        <input 
                          type="checkbox"
                          checked={selectedIds.has(contract.id)}
                          onChange={() => {}}
                          className="rounded border-[#d4af37]/30 bg-[#001a33]/50 text-[#d4af37] focus:ring-[#d4af37] w-4 h-4 cursor-pointer"
                        />
                      </div>
                      <div className={cn(
                        "w-12 h-12 rounded-lg flex items-center justify-center shrink-0 border",
                        contract.status === 'completed' ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500" :
                        contract.status === 'processing' ? "bg-blue-500/10 border-blue-500/30 text-blue-500" :
                        "bg-red-500/10 border-red-500/30 text-red-500"
                      )}>
                        {contract.status === 'completed' ? <CheckCircle className="w-6 h-6" /> :
                         contract.status === 'processing' ? <Loader2 className="w-6 h-6 animate-spin" /> :
                         <AlertTriangle className="w-6 h-6" />}
                      </div>
                      <div>
                        <h3 className="text-white font-medium group-hover:text-[#d4af37] transition-colors">{contract.fileName}</h3>
                        <p className="text-xs text-gray-500 mt-1">
                          {contract.createdAt?.toDate ? format(contract.createdAt.toDate(), 'PPP', { locale: fr }) : 'Récemment'}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-6">
                      {contract.status === 'completed' && (
                        <div className="text-right hidden sm:block">
                          <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Score de Risque</p>
                          <span className={cn(
                            "text-lg font-bold",
                            (contract.analysis?.risk_score || 0) >= 7 ? "text-red-400" :
                            (contract.analysis?.risk_score || 0) >= 4 ? "text-yellow-400" :
                            "text-emerald-400"
                          )}>
                            {contract.analysis?.risk_score || 0}/10
                          </span>
                        </div>
                      )}
                      <ArrowRight className="w-5 h-5 text-gray-600 group-hover:text-[#d4af37] group-hover:translate-x-1 transition-all" />
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </TimelineContent>

          {/* Sidebar Info */}
          <div className="space-y-8">
            <TimelineContent
              as="div"
              animationNum={6}
              timelineRef={pageRef}
              customVariants={revealVariants}
              className="bg-gradient-to-br from-[#00264d] to-[#001a33] border border-[#d4af37]/30 p-6 rounded-2xl"
            >
              <h3 className="text-lg font-serif font-medium text-white mb-4 flex items-center gap-2">
                <History className="w-5 h-5 text-[#d4af37]" />
                Activités Récentes
              </h3>
              <div className="space-y-4">
                {activities.length === 0 ? (
                  <p className="text-gray-500 text-sm">Aucune activité récente.</p>
                ) : (
                  activities.map((activity) => (
                    <div key={activity.id} className="flex items-start gap-3 border-l-2 border-[#d4af37]/30 pl-4 py-1">
                      <div className="flex-1">
                        <p className="text-white text-sm font-medium">{activity.description}</p>
                        <p className="text-gray-500 text-[10px] uppercase tracking-wider">
                          {activity.createdAt?.toDate ? format(activity.createdAt.toDate(), 'HH:mm', { locale: fr }) : 'Maintenant'}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </TimelineContent>

            <TimelineContent
              as="div"
              animationNum={7}
              timelineRef={pageRef}
              customVariants={revealVariants}
              className="bg-gradient-to-br from-[#00264d] to-[#001a33] border border-[#d4af37]/30 p-6 rounded-2xl"
            >
              <h3 className="text-lg font-serif font-medium text-white mb-4 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-[#d4af37]" />
                Votre Plan
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400 text-sm capitalize">{profile?.plan || 'Gratuit'}</span>
                  <span className="text-xs font-bold text-[#d4af37] bg-[#d4af37]/10 px-2 py-1 rounded">Actif</span>
                </div>
                <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden border border-white/10">
                  <div 
                    className="bg-[#d4af37] h-full transition-all duration-1000" 
                    style={{ width: `${Math.min(((profile?.contractsCount || 0) / (profile?.plan === 'free' ? 3 : profile?.plan === 'avocat' ? 50 : 1000)) * 100, 100)}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500">
                  {profile?.contractsCount || 0} / {profile?.plan === 'free' ? '3' : profile?.plan === 'avocat' ? '50' : '∞'} analyses utilisées
                </p>
                <button 
                  onClick={() => navigate('/pricing')}
                  className="w-full py-2 text-sm font-bold text-[#001a33] bg-[#d4af37] rounded-lg hover:opacity-90 transition-all"
                >
                  Mettre à niveau
                </button>
              </div>
            </TimelineContent>

            <TimelineContent
              as="div"
              animationNum={7}
              timelineRef={pageRef}
              customVariants={revealVariants}
              className="bg-gradient-to-r from-[#00264d] via-[#001a33] to-[#00264d] border border-[#d4af37]/30 p-6 rounded-xl shadow-[0px_-13px_300px_0px_#d4af3710]"
            >
              <h3 className="text-xl font-serif font-bold text-white mb-6 flex items-center gap-2">
                <Zap className="w-5 h-5 text-[#d4af37]" />
                Actions Rapides
              </h3>
              
              <div className="space-y-4">
                <Link to="/upload" className="flex items-start gap-4 p-3 rounded-lg hover:bg-[#d4af37]/10 transition-colors group">
                  <div className="w-10 h-10 rounded-lg bg-[#d4af37]/10 border border-[#d4af37]/30 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                    <Brain className="w-5 h-5 text-[#d4af37]" />
                  </div>
                  <div>
                    <h4 className="text-white font-medium text-sm mb-1">Analyse IA</h4>
                    <p className="text-gray-400 text-xs">Analysez vos documents instantanément.</p>
                  </div>
                </Link>

                <Link to="/comparison" className="flex items-start gap-4 p-3 rounded-lg hover:bg-[#d4af37]/10 transition-colors group">
                  <div className="w-10 h-10 rounded-lg bg-[#d4af37]/10 border border-[#d4af37]/30 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                    <Scale className="w-5 h-5 text-[#d4af37]" />
                  </div>
                  <div>
                    <h4 className="text-white font-medium text-sm mb-1">Comparaison</h4>
                    <p className="text-gray-400 text-xs">Comparez les versions de vos contrats.</p>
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
                    <h4 className="text-white font-medium text-sm mb-1">Assistant Légal</h4>
                    <p className="text-gray-400 text-xs">Discutez avec notre IA juridique.</p>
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

const Loader2 = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={cn("animate-spin", className)}
  >
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);
