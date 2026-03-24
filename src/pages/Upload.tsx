import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { db, storage } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { UploadCloud, FileText, X, Loader2, AlertCircle, ShieldCheck, CheckSquare, Square, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PDFDocument } from 'pdf-lib';
import { cn } from '../utils/cn';

import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';

export const Upload: React.FC = () => {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // PDF specific state
  const [isPdf, setIsPdf] = useState(false);
  const [pageCount, setPageCount] = useState(0);
  const [selectedPages, setSelectedPages] = useState<Set<number>>(new Set());
  const [processingPdf, setProcessingPdf] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const droppedFile = e.dataTransfer.files[0];
    validateAndSetFile(droppedFile);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = async (selectedFile: File) => {
    setError(null);
    setIsPdf(false);
    setPageCount(0);
    setSelectedPages(new Set());
    
    const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
    if (!allowedTypes.includes(selectedFile.type)) {
      setError('Only PDF and image files (PNG, JPG) are supported.');
      return;
    }
    if (selectedFile.size > 10 * 1024 * 1024) {
      setError('File size must be less than 10MB.');
      return;
    }

    setFile(selectedFile);

    if (selectedFile.type === 'application/pdf') {
      setIsPdf(true);
      setProcessingPdf(true);
      try {
        const arrayBuffer = await selectedFile.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer);
        const count = pdfDoc.getPageCount();
        setPageCount(count);
        // Default select all pages
        const allPages = new Set<number>();
        for (let i = 0; i < count; i++) allPages.add(i);
        setSelectedPages(allPages);
      } catch (err) {
        console.error('Error reading PDF:', err);
        setError('Failed to read PDF file. It might be corrupted or password protected.');
      } finally {
        setProcessingPdf(false);
      }
    }
  };

  const togglePage = (index: number) => {
    const newSelected = new Set(selectedPages);
    if (newSelected.has(index)) {
      if (newSelected.size > 1) {
        newSelected.delete(index);
      } else {
        setError('At least one page must be selected for analysis.');
        return;
      }
    } else {
      newSelected.add(index);
      setError(null);
    }
    setSelectedPages(newSelected);
  };

  const selectAll = () => {
    const allPages = new Set<number>();
    for (let i = 0; i < pageCount; i++) allPages.add(i);
    setSelectedPages(allPages);
    setError(null);
  };

  const deselectAll = () => {
    // Keep at least the first page
    setSelectedPages(new Set([0]));
    setError(null);
  };

  const handleUpload = async () => {
    if (!file || !user) return;
    
    // Check plan limits
    if (profile?.plan === 'free' && (profile.contractsCount || 0) >= 3) {
      setError('You have reached your free plan limit. Please upgrade to continue.');
      return;
    }
    if (profile?.plan === 'avocat' && (profile.contractsCount || 0) >= 50) {
      setError('You have reached your Avocat plan limit. Please upgrade to Cabinet to continue.');
      return;
    }

    if (isPdf && selectedPages.size === 0) {
      setError('Please select at least one page to analyze.');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      let fileToUpload = file;
      let fileName = file.name;

      // If it's a PDF and not all pages are selected, extract the selected pages
      if (isPdf && selectedPages.size < pageCount) {
        const arrayBuffer = await file.arrayBuffer();
        const originalDoc = await PDFDocument.load(arrayBuffer);
        const newPdfDoc = await PDFDocument.create();
        
        const pagesToCopy = Array.from(selectedPages).sort((a, b) => a - b);
        const copiedPages = await newPdfDoc.copyPages(originalDoc, pagesToCopy);
        
        copiedPages.forEach(page => newPdfDoc.addPage(page));
        
        const pdfBytes = await newPdfDoc.save();
        fileToUpload = new File([pdfBytes], file.name, { type: 'application/pdf' });
        fileName = `(Selected Pages) ${file.name}`;
      }

      // 1. Upload to Firebase Storage
      const storageRef = ref(storage, `contracts/${user.uid}/${Date.now()}_${fileToUpload.name}`);
      await uploadBytes(storageRef, fileToUpload);
      const fileUrl = await getDownloadURL(storageRef);

      // 2. Create Firestore Document
      const contractData = {
        userId: user.uid,
        fileName: fileName,
        fileUrl,
        status: 'processing',
        createdAt: serverTimestamp(),
        selectedPages: isPdf ? Array.from(selectedPages).sort((a, b) => a - b).map(p => p + 1) : null,
      };

      const docRef = await addDoc(collection(db, 'contracts'), contractData);

      // 3. Navigate to analysis page immediately
      navigate(`/analysis/${docRef.id}`);

      // 4. Call backend to process the file (Fire and forget)
      fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          fileUrl, 
          contractId: docRef.id,
          userId: user.uid 
        }),
        keepalive: true
      }).catch(console.error);
      
    } catch (err: any) {
      console.error('Upload error:', err);
      setError(err.message || 'Failed to upload document.');
      setUploading(false);
    }
  };

  return (
    <div className="flex-1 max-w-4xl mx-auto px-4 py-12 w-full flex flex-col items-center justify-center">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-white mb-4">Upload Contract</h1>
        <p className="text-gray-400">
          Upload your contract in PDF or Image format for instant AI analysis.
        </p>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full bg-white/5 border border-white/10 p-8 rounded-2xl shadow-xl"
      >
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {!file ? (
          <div 
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className="border-2 border-dashed border-white/10 rounded-xl p-12 text-center hover:bg-white/5 hover:border-[#c9a84c]/30 transition-all cursor-pointer group"
          >
            <input 
              type="file" 
              accept=".pdf,image/png,image/jpeg,image/jpg" 
              onChange={handleFileChange} 
              className="hidden" 
              id="file-upload"
            />
            <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
              <div className="w-20 h-20 bg-[#c9a84c]/10 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <UploadCloud className="w-10 h-10 text-[#c9a84c]" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Click to upload or drag and drop</h3>
              <p className="text-gray-500 mb-8">PDF, PNG, JPG files only, up to 10MB</p>
              <span className="bg-[#c9a84c] text-[#0a1628] font-bold px-8 py-3 rounded-lg hover:bg-[#b8973b] transition-all">
                Select File
              </span>
            </label>
          </div>
        ) : (
          <div className="border border-white/10 rounded-xl p-8 bg-white/5">
            <div className="flex items-start justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-[#c9a84c]/10 rounded-lg flex items-center justify-center shrink-0">
                  <FileText className="w-8 h-8 text-[#c9a84c]" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white truncate max-w-[200px] sm:max-w-md">{file.name}</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {(file.size / 1024 / 1024).toFixed(2)} MB • {file.type.split('/')[1].toUpperCase()}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setFile(null)}
                disabled={uploading}
                className="p-2 text-gray-500 hover:text-white hover:bg-white/5 rounded-lg transition-all disabled:opacity-50"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {isPdf && pageCount > 1 && (
              <div className="mb-8 p-6 bg-white/5 border border-white/10 rounded-xl">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h4 className="text-white font-bold">Select Pages for Analysis</h4>
                    <p className="text-xs text-gray-500 mt-1">Only selected pages will be processed by AI</p>
                  </div>
                  <div className="flex gap-3">
                    <button 
                      onClick={selectAll}
                      className="text-xs font-bold text-[#c9a84c] hover:underline"
                    >
                      Select All
                    </button>
                    <button 
                      onClick={deselectAll}
                      className="text-xs font-bold text-gray-500 hover:underline"
                    >
                      Deselect All
                    </button>
                  </div>
                </div>

                {processingPdf ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 text-[#c9a84c] animate-spin" />
                  </div>
                ) : (
                  <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
                    {Array.from({ length: pageCount }).map((_, i) => (
                      <button
                        key={i}
                        onClick={() => togglePage(i)}
                        className={cn(
                          "aspect-square rounded-lg border flex flex-col items-center justify-center gap-1 transition-all",
                          selectedPages.has(i) 
                            ? "bg-[#c9a84c]/20 border-[#c9a84c] text-[#c9a84c]" 
                            : "bg-white/5 border-white/10 text-gray-500 hover:border-white/30"
                        )}
                      >
                        <span className="text-xs font-bold">{i + 1}</span>
                        {selectedPages.has(i) ? <CheckSquare className="w-3 h-3" /> : <Square className="w-3 h-3" />}
                      </button>
                    ))}
                  </div>
                )}
                
                <div className="mt-6 flex items-center gap-2 text-xs text-gray-400">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>{selectedPages.size} of {pageCount} pages selected</span>
                </div>
              </div>
            )}

            <button
              onClick={handleUpload}
              disabled={uploading || processingPdf}
              className="w-full bg-[#c9a84c] text-[#0a1628] font-bold text-lg py-4 rounded-lg hover:bg-[#b8973b] transition-all flex items-center justify-center gap-3 disabled:opacity-50 shadow-lg"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  {selectedPages.size < pageCount && isPdf ? 'Extracting & Uploading...' : 'Uploading & Analyzing...'}
                </>
              ) : (
                'Start Analysis'
              )}
            </button>
            <p className="text-center text-xs text-gray-500 mt-6 flex items-center justify-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              Your document is encrypted and handled with strict confidentiality.
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
};


