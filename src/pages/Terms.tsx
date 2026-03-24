import React, { useRef } from 'react';
import { motion } from 'motion/react';
import { Sparkles as SparklesComp } from '../components/ui/sparkles';
import { TimelineContent } from '../components/ui/timeline-animation';
import { VerticalCutReveal } from '../components/ui/vertical-cut-reveal';

export const Terms: React.FC = () => {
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

      <div className="relative z-50 pt-32 pb-12 max-w-4xl mx-auto px-4">
        <TimelineContent
          as="div"
          animationNum={0}
          timelineRef={pageRef}
          customVariants={revealVariants}
          className="bg-gradient-to-r from-[#00264d] via-[#001a33] to-[#00264d] border border-[#d4af37]/30 p-8 sm:p-12 rounded-2xl shadow-[0px_-13px_300px_0px_#d4af3720]"
        >
          <div className="mb-12 text-center">
            <h1 className="text-4xl font-serif font-medium text-white mb-4">
              <VerticalCutReveal
                splitBy="words"
                staggerDuration={0.15}
                staggerFrom="first"
                reverse={true}
                containerClassName="justify-center"
                transition={{ type: "spring", stiffness: 250, damping: 40, delay: 0 }}
              >
                Terms of Service
              </VerticalCutReveal>
            </h1>
            <p className="text-[#d4af37] text-sm font-medium tracking-wider uppercase">Last updated: March 22, 2026</p>
          </div>

          <div className="space-y-12 text-gray-300 leading-relaxed">
            <section>
              <h2 className="text-xl font-bold text-white mb-4 font-serif">1. Acceptance of Terms</h2>
              <p>By accessing or using MarocLegal, you agree to be bound by these Terms of Service. If you disagree with any part of the terms, you may not access the service.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4 font-serif">2. Description of Service</h2>
              <p>MarocLegal provides an artificial intelligence-powered platform for analyzing legal contracts. Our service is designed to assist legal professionals and individuals in identifying potential risks and key clauses.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-red-500 mb-4 font-serif">3. Not Legal Advice</h2>
              <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-xl">
                <p className="font-bold text-red-400">The analysis provided by MarocLegal is for informational purposes only and does not constitute legal advice. You should not act or refrain from acting on the basis of any content included in this service without seeking legal or other professional advice.</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4 font-serif">4. User Accounts</h2>
              <p>When you create an account with us, you must provide information that is accurate, complete, and current at all times. Failure to do so constitutes a breach of the Terms, which may result in immediate termination of your account on our service.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4 font-serif">5. Intellectual Property</h2>
              <p>The service and its original content, features, and functionality are and will remain the exclusive property of MarocLegal and its licensors. The service is protected by copyright, trademark, and other laws of Morocco and foreign countries.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4 font-serif">6. Limitation of Liability</h2>
              <p>In no event shall MarocLegal, nor its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from your access to or use of or inability to access or use the service.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4 font-serif">7. Governing Law</h2>
              <p>These Terms shall be governed and construed in accordance with the laws of Morocco, without regard to its conflict of law provisions.</p>
            </section>
          </div>
        </TimelineContent>
      </div>
    </div>
  );
};
