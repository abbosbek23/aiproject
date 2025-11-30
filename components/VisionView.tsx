import React, { useState, useRef } from 'react';
import { Upload, Image as ImageIcon, X, Zap, Loader2, ArrowRight } from 'lucide-react';
import { analyzeImage } from '../services/geminiService';

const VisionView: React.FC = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setResult(''); // Clear previous result
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedImage) return;
    
    setLoading(true);
    setResult('');
    
    try {
      const promptText = prompt || "Describe this image in detail and tell me what is interesting about it.";
      const analysis = await analyzeImage(selectedImage, promptText);
      setResult(analysis);
    } catch (error) {
      setResult("Error analyzing image. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const clearImage = () => {
    setSelectedImage(null);
    setResult('');
    setPrompt('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="h-full overflow-y-auto bg-background p-6 md:p-10">
      <div className="max-w-5xl mx-auto space-y-8">
        
        <div className="space-y-2">
          <h2 className="text-3xl font-bold text-white flex items-center gap-3">
            <EyeIcon className="text-purple-500" /> 
            Vision Analysis
          </h2>
          <p className="text-gray-400">Upload an image and let Gemini Vision analyze it.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column: Input */}
          <div className="space-y-6">
            <div className={`border-2 border-dashed rounded-2xl transition-all h-80 flex flex-col items-center justify-center relative overflow-hidden group ${
              selectedImage ? 'border-primary/50 bg-black/40' : 'border-white/10 bg-surface hover:border-white/20 hover:bg-white/5'
            }`}>
              
              {selectedImage ? (
                <>
                  <img src={selectedImage} alt="Preview" className="w-full h-full object-contain p-4" />
                  <button 
                    onClick={clearImage}
                    className="absolute top-4 right-4 p-2 bg-black/60 text-white rounded-full hover:bg-red-500/80 transition-colors backdrop-blur-md"
                  >
                    <X size={20} />
                  </button>
                </>
              ) : (
                <div onClick={() => fileInputRef.current?.click()} className="cursor-pointer flex flex-col items-center p-6 text-center">
                  <div className="w-16 h-16 rounded-full bg-surface border border-white/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Upload className="text-gray-400 group-hover:text-primary" size={24} />
                  </div>
                  <p className="text-white font-medium mb-1">Click to upload image</p>
                  <p className="text-gray-500 text-sm">Supports JPG, PNG, WEBP</p>
                </div>
              )}
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileChange} 
                accept="image/*" 
                className="hidden" 
              />
            </div>

            <div className="space-y-4">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ask something specific about the image (optional)..."
                className="w-full bg-surface border border-white/10 rounded-xl p-4 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 resize-none h-32 transition-all"
              />
              
              <button
                onClick={handleAnalyze}
                disabled={!selectedImage || loading}
                className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
                  !selectedImage || loading
                    ? 'bg-white/5 text-gray-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:shadow-lg hover:shadow-purple-500/25 hover:scale-[1.02]'
                }`}
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={20} /> Analyzing...
                  </>
                ) : (
                  <>
                    <Zap size={20} /> Analyze Image
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Column: Result */}
          <div className="h-full">
            <div className="bg-surface border border-white/5 rounded-2xl h-full p-6 relative overflow-hidden">
               {/* Decorative background */}
              <div className="absolute -top-20 -right-20 w-64 h-64 bg-purple-500/5 rounded-full blur-[80px]" />

              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <ImageIcon size={18} className="text-gray-400" />
                Analysis Result
              </h3>
              
              <div className="h-[calc(100%-3rem)] overflow-y-auto text-gray-300 leading-relaxed whitespace-pre-wrap pr-2">
                {result ? (
                  result
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-gray-600 space-y-4">
                    <div className="p-4 rounded-full bg-white/5">
                      <ArrowRight className="opacity-20" size={32} />
                    </div>
                    <p>Analysis output will appear here.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const EyeIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
);

export default VisionView;