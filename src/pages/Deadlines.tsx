import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { 
  ArrowLeft, 
  Calendar as CalendarIcon, 
  Clock, 
  FileText, 
  ChevronRight, 
  AlertTriangle,
  CheckCircle,
  Download,
  Bell
} from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { cn } from '../utils/cn';

export const Deadlines: React.FC = () => {
  const { user } = useAuth();
  const [deadlines, setDeadlines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'contracts'), where('userId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const allDeadlines: any[] = [];
      snapshot.docs.forEach(doc => {
        const data = doc.data();
        if (data.analysis?.key_dates) {
          data.analysis.key_dates.forEach((date: any) => {
            allDeadlines.push({
              ...date,
              contractId: doc.id,
              contractName: data.fileName,
              // Try to parse the date for sorting
              parsedDate: new Date(date.date)
            });
          });
        }
      });
      // Sort by date
      allDeadlines.sort((a, b) => a.parsedDate.getTime() - b.parsedDate.getTime());
      setDeadlines(allDeadlines);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user]);

  const downloadICS = (deadline: any) => {
    const event = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      `SUMMARY:Legal Deadline: ${deadline.title} (${deadline.contractName})`,
      `DTSTART:${deadline.parsedDate.toISOString().replace(/-|:|\.\d+/g, '')}`,
      `DTEND:${deadline.parsedDate.toISOString().replace(/-|:|\.\d+/g, '')}`,
      `DESCRIPTION:${deadline.description} - Contract: ${deadline.contractName}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\n');

    const blob = new Blob([event], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', `deadline_${deadline.title.replace(/\s+/g, '_')}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white p-8 sm:p-12">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-20">
          <div>
            <Link to="/dashboard" className="inline-flex items-center gap-3 text-gray-800 hover:text-white transition-colors font-black uppercase tracking-[0.4em] text-[9px] mb-8 group">
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" /> Back to Dashboard..
            </Link>
            <h1 className="text-7xl font-bold tracking-tighter leading-none mb-4">Legal Deadlines..</h1>
            <p className="text-gray-700 font-medium text-lg max-w-xl">Track all critical dates across your contract portfolio with automated extraction.</p>
          </div>
          <div className="flex items-center gap-4 p-6 bg-white/[0.02] border border-white/5 rounded-3xl">
            <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center">
              <CalendarIcon className="w-6 h-6 text-white opacity-20" />
            </div>
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.3em] text-gray-800 mb-1">Total Deadlines..</p>
              <p className="text-2xl font-bold tracking-tighter">{deadlines.length}</p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-48">
            <div className="w-16 h-16 border-2 border-white/5 border-t-white rounded-full animate-spin"></div>
          </div>
        ) : deadlines.length === 0 ? (
          <div className="text-center py-32 stitch-container border-dashed border-white/5">
            <div className="w-24 h-24 bg-white/[0.02] rounded-full flex items-center justify-center mx-auto mb-10 border border-white/5">
              <CalendarIcon className="w-10 h-10 text-gray-800" />
            </div>
            <h2 className="text-4xl font-bold text-white tracking-tighter mb-4">No Deadlines Found..</h2>
            <p className="text-gray-700 mt-3 max-w-md mx-auto font-medium text-lg">Analyze your contracts to automatically extract key dates and legal deadlines.</p>
            <Link to="/dashboard" className="mt-12 inline-block bg-white text-black px-12 py-5 rounded-xl font-black uppercase text-[10px] tracking-[0.3em] hover:bg-gray-200 transition-all shadow-2xl shadow-white/5">
              Upload New Contract..
            </Link>
          </div>
        ) : (
          <div className="space-y-10">
            {deadlines.map((deadline, i) => {
              const isPast = deadline.parsedDate < new Date();
              const isSoon = !isPast && (deadline.parsedDate.getTime() - new Date().getTime()) < (1000 * 60 * 60 * 24 * 30); // 30 days

              return (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  key={i}
                  className={cn(
                    "stitch-container p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-10 transition-all group relative overflow-hidden",
                    isPast ? "opacity-40 grayscale" : isSoon ? "border-yellow-500/20 bg-yellow-500/[0.01]" : ""
                  )}
                >
                  {isSoon && (
                    <div className="absolute top-0 left-0 w-1 h-full bg-yellow-500/40"></div>
                  )}
                  
                  <div className="flex items-start sm:items-center gap-10 flex-1">
                    <div className={cn(
                      "w-24 h-24 rounded-[2rem] flex flex-col items-center justify-center font-bold border transition-all shrink-0",
                      isPast ? "bg-gray-900/50 text-gray-800 border-white/5" : 
                      isSoon ? "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" : 
                      "bg-white/[0.02] text-white border-white/5 group-hover:border-white/10"
                    )}>
                      <span className="text-[9px] font-black uppercase tracking-[0.3em] mb-1 opacity-40">{deadline.parsedDate.toLocaleString('default', { month: 'short' })}</span>
                      <span className="text-4xl tracking-tighter leading-none">{deadline.parsedDate.getDate()}</span>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-4 mb-4">
                        <h3 className="text-3xl font-bold text-white tracking-tighter truncate">{deadline.title}</h3>
                        {isSoon && (
                          <span className="px-4 py-1.5 bg-yellow-500/10 text-yellow-500 text-[9px] font-black uppercase tracking-[0.2em] rounded-full border border-yellow-500/20">Upcoming..</span>
                        )}
                        {isPast && (
                          <span className="px-4 py-1.5 bg-white/5 text-gray-800 text-[9px] font-black uppercase tracking-[0.2em] rounded-full border border-white/5">Passed..</span>
                        )}
                      </div>
                      <p className="text-gray-700 text-lg font-medium mb-6 leading-relaxed max-w-2xl">{deadline.description}</p>
                      <Link to={`/analysis/${deadline.contractId}`} className="inline-flex items-center gap-3 text-[9px] font-black uppercase tracking-[0.3em] text-gray-800 hover:text-white transition-colors group/link">
                        <FileText className="w-3.5 h-3.5 opacity-40 group-hover/link:opacity-100" /> 
                        <span className="truncate">{deadline.contractName}</span>
                      </Link>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 w-full lg:w-auto shrink-0">
                    <button 
                      onClick={() => downloadICS(deadline)}
                      className="flex-1 lg:flex-none bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-white/10 text-gray-800 hover:text-white px-10 py-5 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-4 transition-all"
                    >
                      <Download className="w-4 h-4 opacity-40" /> Sync..
                    </button>
                    <button className="p-5 bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-white/10 text-gray-800 hover:text-white rounded-2xl transition-all">
                      <Bell className="w-5 h-5 opacity-40" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
