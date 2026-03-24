import React, { useState, useRef } from 'react';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Mail, MessageSquare, Send, CheckCircle, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';
import { Sparkles as SparklesComp } from '../components/ui/sparkles';
import { TimelineContent } from '../components/ui/timeline-animation';
import { VerticalCutReveal } from '../components/ui/vertical-cut-reveal';

export const Contact: React.FC = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    
    try {
      await addDoc(collection(db, 'contacts'), {
        ...formData,
        createdAt: serverTimestamp(),
        status: 'new'
      });
      setStatus('success');
      setFormData({ name: '', email: '', message: '' });
    } catch (error: any) {
      console.error('Error submitting contact form:', error);
      setStatus('error');
      try {
        handleFirestoreError(error, OperationType.CREATE, 'contacts');
      } catch (err: any) {
        setErrorMessage(err.message || 'Failed to send message. Please try again later.');
      }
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
              Contact Us
            </VerticalCutReveal>
          </h1>
          <TimelineContent
            as="p"
            animationNum={0}
            timelineRef={pageRef}
            customVariants={revealVariants}
            className="text-gray-300 max-w-2xl mx-auto"
          >
            Have questions about MarocLegal? We're here to help you streamline your legal practice.
          </TimelineContent>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <TimelineContent
            as="div"
            animationNum={1}
            timelineRef={pageRef}
            customVariants={revealVariants}
            className="space-y-8"
          >
            <div className="bg-gradient-to-r from-[#00264d] via-[#001a33] to-[#00264d] border border-[#d4af37]/30 p-8 rounded-2xl shadow-[0px_-13px_300px_0px_#d4af3720]">
              <h3 className="text-xl font-bold text-white mb-8 font-serif">Get in Touch</h3>
              <div className="space-y-8">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-[#d4af37]/10 rounded-xl flex items-center justify-center shrink-0 border border-[#d4af37]/30">
                    <Mail className="w-6 h-6 text-[#d4af37]" />
                  </div>
                  <div>
                    <h4 className="text-white font-bold mb-1">Email Support</h4>
                    <p className="text-gray-300 text-sm">Our team typically responds within 2 hours.</p>
                    <a href="mailto:support@maroclegal.ai" className="text-[#d4af37] hover:underline text-sm font-bold mt-2 inline-block">support@maroclegal.ai</a>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-[#d4af37]/10 rounded-xl flex items-center justify-center shrink-0 border border-[#d4af37]/30">
                    <MessageSquare className="w-6 h-6 text-[#d4af37]" />
                  </div>
                  <div>
                    <h4 className="text-white font-bold mb-1">Sales Inquiries</h4>
                    <p className="text-gray-300 text-sm">Interested in our Cabinet plan or custom solutions?</p>
                    <a href="mailto:sales@maroclegal.ai" className="text-[#d4af37] hover:underline text-sm font-bold mt-2 inline-block">sales@maroclegal.ai</a>
                  </div>
                </div>
              </div>
            </div>
          </TimelineContent>

          <TimelineContent
            as="div"
            animationNum={2}
            timelineRef={pageRef}
            customVariants={revealVariants}
            className="bg-gradient-to-r from-[#00264d] via-[#001a33] to-[#00264d] border border-[#d4af37]/30 p-8 rounded-2xl shadow-[0px_-13px_300px_0px_#d4af3720]"
          >
            {status === 'success' ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mb-6 border border-green-500/30">
                  <CheckCircle className="w-10 h-10 text-green-500" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-2 font-serif">Message Sent!</h3>
                <p className="text-gray-300 mb-8">Thank you for reaching out. We'll get back to you shortly.</p>
                <button 
                  onClick={() => setStatus('idle')}
                  className="bg-transparent border border-[#d4af37] text-[#d4af37] hover:bg-[#d4af37] hover:text-[#001a33] px-8 py-3 rounded-lg transition-all font-bold shadow-lg"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {status === 'error' && (
                  <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-500 text-sm flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <p>{errorMessage}</p>
                  </div>
                )}
                
                <div className="space-y-2">
                  <label htmlFor="name" className="block text-sm font-medium text-gray-300">Full Name</label>
                  <input
                    type="text"
                    id="name"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-[#001a33]/50 border border-[#d4af37]/30 rounded-lg py-3 px-4 text-white focus:outline-none focus:border-[#d4af37] transition-colors"
                    placeholder="Maître Ahmed El Mansouri"
                  />
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="email" className="block text-sm font-medium text-gray-300">Email Address</label>
                  <input
                    type="email"
                    id="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-[#001a33]/50 border border-[#d4af37]/30 rounded-lg py-3 px-4 text-white focus:outline-none focus:border-[#d4af37] transition-colors"
                    placeholder="ahmed@cabinet.ma"
                  />
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="message" className="block text-sm font-medium text-gray-300">Message</label>
                  <textarea
                    id="message"
                    required
                    rows={5}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full bg-[#001a33]/50 border border-[#d4af37]/30 rounded-lg py-3 px-4 text-white focus:outline-none focus:border-[#d4af37] transition-colors resize-none"
                    placeholder="How can we help you?"
                  />
                </div>
                
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="w-full bg-gradient-to-t from-[#d4af37] to-[#b8973b] text-[#001a33] font-bold py-4 rounded-lg hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-[#d4af37]/20 border border-[#d4af37]"
                >
                  {status === 'submitting' ? 'Sending...' : (
                    <>
                      Send Message <Send className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}
          </TimelineContent>
        </div>
      </div>
    </div>
  );
};
