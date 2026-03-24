import React, { useState } from 'react';
import { motion } from 'motion/react';
import { UploadCloud, Loader2, AlertCircle, Sparkles, Image as ImageIcon } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import { cn } from '../utils/cn';

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || '' });

export const ImageAnalysis: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setAnalysis(null);
      setError(null);
    }
  };

  const analyzeImage = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = async () => {
        const base64Data = (reader.result as string).split(',')[1];
        
        const response = await ai.models.generateContent({
          model: 'gemini-3.1-pro-preview',
          contents: [
            {
              inlineData: {
                mimeType: file.type,
                data: base64Data
              }
            },
            { text: "Analyze this image and provide a detailed description and any relevant information." }
          ],
          config: {
            systemInstruction: "You are an expert image analysis assistant. Provide detailed, accurate, and professional analysis of the uploaded image."
          }
        });

        setAnalysis(response.text || 'No analysis generated.');
      };
    } catch (err: any) {
      console.error('Analysis error:', err);
      setError('Failed to analyze image.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a1628] text-white p-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto space-y-8"
      >
        <h1 className="text-4xl font-serif font-bold text-[#d4af37]">Image Analysis</h1>
        
        <div className="bg-white/5 p-8 rounded-2xl border border-white/10">
          <div className="flex flex-col items-center gap-6">
            <input 
              type="file" 
              accept="image/*" 
              onChange={handleFileChange} 
              className="hidden" 
              id="image-upload"
            />
            <label htmlFor="image-upload" className="cursor-pointer flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-white/10 rounded-xl hover:bg-white/5 hover:border-[#c9a84c]/30 transition-all">
              {file ? (
                <img src={URL.createObjectURL(file)} alt="Preview" className="max-h-full rounded-lg" />
              ) : (
                <>
                  <ImageIcon className="w-16 h-16 text-[#c9a84c] mb-4" />
                  <span className="text-gray-400">Click to upload an image</span>
                </>
              )}
            </label>
            
            {file && (
              <button 
                onClick={analyzeImage}
                disabled={loading}
                className="bg-[#c9a84c] text-[#0a1628] px-8 py-3 rounded-lg font-bold hover:bg-[#b8973b] transition-all flex items-center gap-2"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                {loading ? 'Analyzing...' : 'Analyze Image'}
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-sm text-center">
            {error}
          </div>
        )}

        {analysis && (
          <div className="bg-white/5 p-8 rounded-2xl border border-white/10">
            <h2 className="text-2xl font-bold text-[#d4af37] mb-4">Analysis Results</h2>
            <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{analysis}</p>
          </div>
        )}
      </motion.div>
    </div>
  );
};
