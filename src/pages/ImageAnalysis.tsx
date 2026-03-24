import React, { useState, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  ArrowLeft, 
  Image as ImageIcon, 
  Upload, 
  Zap, 
  ShieldAlert, 
  CheckCircle, 
  AlertTriangle,
  Loader2,
  Camera,
  Search
} from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { cn } from '../utils/cn';
import { Sparkles as SparklesComp } from '../components/ui/sparkles';
import { TimelineContent } from '../components/ui/timeline-animation';
import { VerticalCutReveal } from '../components/ui/vertical-cut-reveal';
import { GoogleGenAI } from "@google/genai";

export const ImageAnalysis: React.FC = () => {
  const { user } = useAuth();
  const [image, setImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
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

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const base64Data = image.split(',')[1];
      
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          {
            parts: [
              { text: "Analyze this document image for legal risks, key clauses, and potential issues. Provide a structured summary." },
              { inlineData: { mimeType: "image/jpeg", data: base64Data } }
            ]
          }
        ]
      });

      setAnalysis(response.text || "No analysis generated.");
    } catch (err) {
      console.error("Image analysis error:", err);
    } finally {
      setLoading(false);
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

      <div className="relative z-50 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        <TimelineContent
          as="div"
          animationNum={0}
          timelineRef={pageRef}
          customVariants={revealVariants}
          className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-20"
        >
          <div>
            <Link to="/dashboard" className="inline-flex items-center gap-3 text-gray-400 hover:text-white transition-colors font-bold uppercase tracking-widest text-xs mb-8 group">
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Dashboard
            </Link>
            <h1 className="text-5xl font-bold tracking-tighter leading-none mb-4 text-white font-serif">
              <VerticalCutReveal
                splitBy="words"
                staggerDuration={0.15}
                staggerFrom="first"
                transition={{ type: "spring", stiffness: 250, damping: 40, delay: 0 }}
              >
                Visual Analysis
              </VerticalCutReveal>
            </h1>
            <p className="text-gray-300 font-medium text-lg max-w-xl">Extract legal insights from document photos and scanned images instantly.</p>
          </div>
          <div className="flex items-center gap-4 p-6 bg-[#00264d] border border-[#d4af37]/30 rounded-3xl shadow-[0px_-13px_300px_0px_#d4af3710]">
            <div className="w-12 h-12 bg-[#d4af37]/10 rounded-2xl flex items-center justify-center border border-[#d4af37]/30">
              <Camera className="w-6 h-6 text-[#d4af37]" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 mb-1">AI Vision</p>
              <p className="text-2xl font-bold tracking-tighter text-white">Powered by Gemini</p>
            </div>
          </div>
        </TimelineContent>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-20">
          {/* Upload Section */}
          <TimelineContent
            as="div"
            animationNum={1}
            timelineRef={pageRef}
            customVariants={revealVariants}
            className="space-y-8"
          >
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "relative aspect-[4/3] bg-[#00264d] border-2 border-dashed border-[#d4af37]/30 rounded-[2.5rem] flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden group shadow-[0px_-13px_300px_0px_#d4af3710]",
                image ? "border-solid border-[#d4af37]/50" : "hover:border-[#d4af37]/50"
              )}
            >
              {image ? (
                <img src={image} alt="Uploaded" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
              ) : (
                <div className="text-center p-12">
                  <div className="w-20 h-20 rounded-3xl bg-[#d4af37]/5 flex items-center justify-center mx-auto mb-8 border border-[#d4af37]/20 group-hover:scale-110 transition-transform">
                    <Upload className="w-10 h-10 text-[#d4af37]" />
                  </div>
                  <p className="text-white font-bold text-xl tracking-tight mb-2">Upload Document Image</p>
                  <p className="text-gray-400 text-sm font-medium">JPG, PNG or Scanned PDF</p>
                </div>
              )}
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImageUpload} 
                className="hidden" 
                accept="image/*"
              />
            </div>

            {image && (
              <button 
                onClick={handleAnalyze}
                disabled={loading}
                className="w-full bg-gradient-to-t from-[#d4af37] to-[#b8973b] text-[#001a33] py-6 rounded-3xl font-bold text-sm uppercase tracking-widest hover:opacity-90 transition-all flex items-center justify-center gap-4 disabled:opacity-50 shadow-2xl shadow-[#d4af37]/20 border border-[#d4af37]"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" /> Processing Vision...
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5" /> Analyze Image
                  </>
                )}
              </button>
            )}
          </TimelineContent>

          {/* Results Section */}
          <TimelineContent
            as="div"
            animationNum={2}
            timelineRef={pageRef}
            customVariants={revealVariants}
            className="min-h-[400px]"
          >
            {analysis ? (
              <div className="bg-[#00264d] border border-[#d4af37]/30 rounded-[2.5rem] p-12 shadow-[0px_-13px_300px_0px_#d4af3710] h-full">
                <h2 className="text-[10px] font-black text-[#d4af37] uppercase tracking-[0.4em] mb-10 flex items-center gap-4">
                  <Zap className="w-4 h-4" /> Visual Insights
                </h2>
                <div className="prose prose-invert max-w-none">
                  <p className="text-gray-300 leading-relaxed text-xl font-medium tracking-tight font-serif whitespace-pre-wrap">
                    {analysis}
                  </p>
                </div>
              </div>
            ) : (
              <div className="h-full border border-white/5 bg-white/[0.02] rounded-[2.5rem] flex flex-col items-center justify-center p-12 text-center">
                <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-6">
                  <ImageIcon className="w-8 h-8 text-gray-600" />
                </div>
                <p className="text-gray-400 font-bold text-lg tracking-tight">Awaiting Analysis</p>
                <p className="text-gray-500 text-sm mt-2 max-w-xs">Upload an image and click analyze to see legal insights here.</p>
              </div>
            )}
          </TimelineContent>
        </div>

        {/* Security Note */}
        <TimelineContent
          as="div"
          animationNum={3}
          timelineRef={pageRef}
          customVariants={revealVariants}
          className="bg-gradient-to-t from-[#d4af37]/10 to-transparent border border-[#d4af37]/30 rounded-[3rem] p-12 shadow-2xl flex flex-col md:flex-row items-center gap-10"
        >
          <div className="w-20 h-20 rounded-full bg-[#d4af37]/10 flex items-center justify-center shrink-0 border border-[#d4af37]/30">
            <ShieldAlert className="w-10 h-10 text-[#d4af37]" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-white tracking-tight mb-2 font-serif">Privacy First Vision</h3>
            <p className="text-gray-400 font-medium leading-relaxed">
              Your images are processed securely using encrypted channels. We do not store your images after analysis unless explicitly saved to your dashboard.
            </p>
          </div>
        </TimelineContent>
      </div>
    </div>
  );
};
