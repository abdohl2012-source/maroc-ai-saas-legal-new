import React, { useRef } from 'react';
import { motion } from 'motion/react';
import { FileText, Search, Filter, AlertCircle } from 'lucide-react';
import { Sparkles as SparklesComp } from '../components/ui/sparkles';
import { TimelineContent } from '../components/ui/timeline-animation';
import { VerticalCutReveal } from '../components/ui/vertical-cut-reveal';

export const Results: React.FC = () => {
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
              Analysis Results
            </VerticalCutReveal>
          </h1>
          <TimelineContent
            as="p"
            animationNum={0}
            timelineRef={pageRef}
            customVariants={revealVariants}
            className="text-gray-300 max-w-2xl mx-auto"
          >
            Review the detailed findings and risk assessments for your legal documents.
          </TimelineContent>
        </div>

        <TimelineContent
          as="div"
          animationNum={1}
          timelineRef={pageRef}
          customVariants={revealVariants}
          className="bg-gradient-to-r from-[#00264d] via-[#001a33] to-[#00264d] border border-[#d4af37]/30 p-8 rounded-2xl shadow-[0px_-13px_300px_0px_#d4af3710]"
        >
          <div className="flex flex-col items-center justify-center text-center py-12">
            <div className="w-20 h-20 bg-[#d4af37]/10 rounded-full flex items-center justify-center mb-6 border border-[#d4af37]/30">
              <FileText className="w-10 h-10 text-[#d4af37]" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2 font-serif">No Results Found</h3>
            <p className="text-gray-400 mb-8 max-w-md">You haven't analyzed any documents yet. Upload a contract to see the AI-powered insights here.</p>
            <button className="bg-gradient-to-t from-[#d4af37] to-[#b8973b] text-[#001a33] font-bold px-8 py-3 rounded-lg hover:opacity-90 transition-all shadow-lg shadow-[#d4af37]/20 border border-[#d4af37]">
              Start New Analysis
            </button>
          </div>
        </TimelineContent>
      </div>
    </div>
  );
};
