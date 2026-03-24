import React, { useRef } from 'react';
import { motion } from 'motion/react';
import { Sparkles as SparklesComp } from '../components/ui/sparkles';
import { TimelineContent } from '../components/ui/timeline-animation';
import { VerticalCutReveal } from '../components/ui/vertical-cut-reveal';

export const Privacy: React.FC = () => {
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
                Privacy Policy
              </VerticalCutReveal>
            </h1>
            <p className="text-[#d4af37] text-sm font-medium tracking-wider uppercase">Last updated: March 22, 2026</p>
          </div>

          <div className="space-y-12 text-gray-300 leading-relaxed">
            <section>
              <h2 className="text-xl font-bold text-white mb-4 font-serif">1. Information We Collect</h2>
              <p className="mb-4">We collect information you provide directly to us when you create an account, upload a contract, or communicate with us. This includes:</p>
              <ul className="list-disc pl-6 space-y-2 text-gray-400">
                <li>Account information (name, email address, password)</li>
                <li>Uploaded documents and contracts</li>
                <li>Usage data and analytics</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4 font-serif">2. How We Use Your Information</h2>
              <p className="mb-4">We use the information we collect to:</p>
              <ul className="list-disc pl-6 space-y-2 text-gray-400">
                <li>Provide, maintain, and improve our services</li>
                <li>Process and analyze your uploaded contracts using AI</li>
                <li>Communicate with you about products, services, and events</li>
                <li>Protect against malicious or fraudulent activity</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4 font-serif">3. Data Security</h2>
              <div className="p-6 bg-[#001a33]/50 border border-[#d4af37]/30 rounded-xl">
                <p>We take the security of your legal documents seriously. All uploaded contracts are encrypted in transit and at rest. We do not use your uploaded documents to train our public AI models. Documents are automatically deleted upon your request or when you close your account.</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4 font-serif">4. Sharing of Information</h2>
              <p>We do not sell your personal information or uploaded documents to third parties. We may share information with service providers who assist us in operating our platform, subject to strict confidentiality agreements.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4 font-serif">5. Contact Us</h2>
              <p className="text-[#d4af37] font-bold">privacy@maroclegal.ai</p>
            </section>
          </div>
        </TimelineContent>
      </div>
    </div>
  );
};
