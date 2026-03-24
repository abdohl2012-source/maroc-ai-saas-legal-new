import React from 'react';
import { motion } from 'motion/react';

export const Results: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#001a33] text-white p-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto space-y-8"
      >
        <h1 className="text-4xl font-serif font-bold text-[#d4af37]">Analysis Results</h1>
        <div className="bg-white/5 p-6 rounded border border-white/10">
          <p className="text-gray-300">Your legal document analysis is complete. Below are the findings.</p>
          {/* Placeholder for results content */}
          <div className="mt-6 p-4 bg-white/10 rounded">
            <p className="text-sm text-gray-400">No results found yet. Please upload a document to begin analysis.</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
