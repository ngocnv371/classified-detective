
import React, { useState, useRef, useCallback } from 'react';
import { analyzeSubject, fetchDeepIntel } from './services/geminiService';
import { DetectiveProfile, DetailedReport, DossierArticle } from './types';
import { 
  Shield, 
  Search, 
  Upload, 
  AlertTriangle, 
  Fingerprint, 
  ChevronRight, 
  FileText, 
  MapPin, 
  Clock, 
  X,
  Loader2,
  Terminal
} from 'lucide-react';

const App: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<DetectiveProfile | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<DetailedReport | null>(null);
  const [loadingDeepIntel, setLoadingDeepIntel] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
      setProfile(null);
      setError(null);
    }
  };

  const handleInvestigate = async () => {
    if (!preview) return;
    setLoading(true);
    setError(null);
    try {
      const base64 = preview.split(',')[1];
      const result = await analyzeSubject(base64);
      setProfile(result);
    } catch (err) {
      console.error(err);
      setError("Surveillance failure. Agency servers might be compromised (or just down). Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenArticle = async (article: DossierArticle) => {
    if (!profile) return;
    setLoadingDeepIntel(true);
    try {
      const detail = await fetchDeepIntel(profile, article.title);
      setSelectedArticle(detail);
    } catch (err) {
      console.error(err);
      setError("Failed to decrypt the file. Biometric handshake failed.");
    } finally {
      setLoadingDeepIntel(false);
    }
  };

  const reset = () => {
    setFile(null);
    setPreview(null);
    setProfile(null);
    setSelectedArticle(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#d4d4d4] p-4 md:p-8 selection:bg-cyan-500/30">
      {/* Header */}
      <header className="max-w-4xl mx-auto mb-12 flex flex-col md:flex-row items-center justify-between border-b border-white/10 pb-6 gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-cyan-600 rounded-lg shadow-[0_0_15px_rgba(8,145,178,0.5)]">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tighter text-white uppercase italic">
              Project <span className="text-cyan-500">CLASSIFIED</span>
            </h1>
            <p className="text-xs text-white/40 uppercase tracking-[0.2em] font-bold">
              Agency Intelligence Protocol v4.02
            </p>
          </div>
        </div>
        <button 
          onClick={reset}
          className="text-xs uppercase tracking-widest font-bold text-white/60 hover:text-white transition-colors"
        >
          Reset Terminal
        </button>
      </header>

      <main className="max-w-4xl mx-auto">
        {!profile ? (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Warning Section */}
            <div className="bg-amber-950/20 border border-amber-500/30 rounded-xl p-4 flex gap-4 items-start">
              <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0" />
              <div className="text-sm">
                <p className="font-bold text-amber-400 uppercase tracking-wider mb-1">Warning: Bio-Metric Ethics Protocol</p>
                <p className="text-amber-200/70">
                  Do not upload photos of real people without permission. This system is designed to investigate the secret lives of pets, snacks, and inanimate household objects.
                </p>
              </div>
            </div>

            {/* Upload Area */}
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`
                relative group cursor-pointer border-2 border-dashed rounded-2xl overflow-hidden transition-all duration-300
                ${preview ? 'border-cyan-500/50 aspect-video' : 'border-white/10 aspect-video md:aspect-[21/9] hover:border-cyan-500/30 bg-white/5'}
              `}
            >
              {preview ? (
                <div className="relative w-full h-full">
                  <img src={preview} alt="Subject" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all" />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <p className="text-white font-bold uppercase tracking-widest">Change Subject</p>
                  </div>
                  {loading && <div className="scanline" />}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                  <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Upload className="w-8 h-8 text-white/40 group-hover:text-cyan-400 transition-colors" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-1 uppercase">Upload Evidence</h3>
                  <p className="text-white/40 max-w-xs mx-auto">Click to drop a surveillance photo of the target</p>
                </div>
              )}
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
              accept="image/*" 
            />

            {/* Actions */}
            <div className="flex flex-col items-center gap-4">
              <button
                disabled={!preview || loading}
                onClick={handleInvestigate}
                className={`
                  w-full md:w-auto px-12 py-4 rounded-full font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3
                  ${!preview || loading 
                    ? 'bg-white/5 text-white/20 cursor-not-allowed' 
                    : 'bg-cyan-600 text-white hover:bg-cyan-500 hover:shadow-[0_0_30px_rgba(8,145,178,0.5)]'}
                `}
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                {loading ? 'Analyzing...' : 'Initiate Investigation'}
              </button>
              {error && <p className="text-red-400 font-mono text-xs">{error}</p>}
            </div>
          </div>
        ) : (
          /* Profile View */
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in zoom-in-95 duration-500">
            {/* Left Column: ID Card */}
            <div className="space-y-6">
              <div className="bg-white/5 border border-white/10 p-4 rounded-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-3">
                  <Fingerprint className="w-12 h-12 text-white/5" />
                </div>
                <div className="w-full aspect-square bg-black rounded-lg mb-4 overflow-hidden border border-white/20">
                  <img src={preview || ''} alt="Subject" className="w-full h-full object-cover grayscale" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-xs uppercase font-bold text-cyan-500 tracking-tighter">Codename</h2>
                  <p className="text-2xl font-black text-white uppercase italic">{profile.codename}</p>
                </div>
                <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="text-[10px] uppercase font-bold text-white/40">Threat Level</h3>
                    <p className={`font-bold uppercase text-xs ${
                      profile.threatLevel === 'Catastrophic' ? 'text-red-500' :
                      profile.threatLevel === 'Critical' ? 'text-orange-500' :
                      'text-cyan-500'
                    }`}>{profile.threatLevel}</p>
                  </div>
                  <div>
                    <h3 className="text-[10px] uppercase font-bold text-white/40">Rank</h3>
                    <p className="text-white text-xs font-bold uppercase">{profile.rank}</p>
                  </div>
                </div>
              </div>

              <div className="bg-[#111] border border-white/5 p-4 rounded-2xl">
                <h3 className="text-[10px] uppercase font-bold text-white/30 mb-2 flex items-center gap-2">
                  <Terminal className="w-3 h-3" /> System Notes
                </h3>
                <div className="font-mono text-[10px] leading-relaxed text-white/60 space-y-2">
                  <p>&gt; IDENTITY: {profile.realIdentity}</p>
                  <p>&gt; BASE: {profile.baseOperations}</p>
                  <p>&gt; BIO-SCAN: ENCRYPTED</p>
                  <p>&gt; LAST SEEN: UNKNOWN</p>
                </div>
              </div>
            </div>

            {/* Right Column: Intel Feed */}
            <div className="md:col-span-2 space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-black text-white uppercase italic tracking-widest">Dossier Briefs</h2>
                <span className="bg-cyan-500/10 text-cyan-500 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-cyan-500/20">
                  {profile.articles.length} Classified Files
                </span>
              </div>

              <div className="space-y-4">
                {profile.articles.map((article) => (
                  <div 
                    key={article.id}
                    onClick={() => handleOpenArticle(article)}
                    className="group cursor-pointer bg-white/5 border border-white/10 hover:border-cyan-500/40 p-5 rounded-2xl transition-all hover:translate-x-1"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className={`text-[10px] px-2 py-0.5 rounded font-black tracking-widest border ${
                        article.status === 'TOP_SECRET' ? 'bg-red-500/10 border-red-500 text-red-500' :
                        article.status === 'CLASSIFIED' ? 'bg-amber-500/10 border-amber-500 text-amber-500' :
                        'bg-cyan-500/10 border-cyan-500 text-cyan-500'
                      }`}>
                        {article.status.replace('_', ' ')}
                      </span>
                    </div>
                    <h4 className="text-white font-bold text-lg mb-2 group-hover:text-cyan-400 transition-colors">{article.title}</h4>
                    <p className="text-sm text-white/60 line-clamp-2 font-mono leading-relaxed mb-4">{article.summary}</p>
                    <div className="flex items-center text-[10px] font-black text-white/40 uppercase tracking-widest group-hover:text-cyan-500 transition-colors">
                      Decrypt Intelligence <ChevronRight className="w-3 h-3 ml-1" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Deep Intel Modal */}
      {selectedArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="relative bg-[#0d0d0d] border border-white/20 w-full max-w-2xl rounded-3xl overflow-hidden shadow-[0_0_100px_rgba(0,0,0,1)]">
            <div className="absolute top-0 left-0 w-full h-1 bg-cyan-500" />
            <div className="p-8">
              <button 
                onClick={() => setSelectedArticle(null)}
                className="absolute top-6 right-6 p-2 text-white/40 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="flex items-center gap-3 mb-8">
                <div className="p-2 bg-white/5 rounded-lg border border-white/10">
                  <FileText className="w-6 h-6 text-cyan-500" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-white uppercase tracking-tight italic">{selectedArticle.title}</h2>
                  <div className="flex gap-4 mt-1">
                    <span className="flex items-center gap-1 text-[10px] font-bold text-white/40 uppercase">
                      <MapPin className="w-3 h-3" /> {selectedArticle.location}
                    </span>
                    <span className="flex items-center gap-1 text-[10px] font-bold text-white/40 uppercase">
                      <Clock className="w-3 h-3" /> {selectedArticle.timestamp}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-black/40 border border-white/5 p-6 rounded-2xl relative">
                <div className="absolute -top-3 -right-3 px-3 py-1 bg-cyan-500 text-black font-black text-[10px] uppercase rounded shadow-lg transform rotate-2">
                  Verified Intel
                </div>
                <div className="typewriter text-cyan-100/80 leading-relaxed text-lg whitespace-pre-line italic">
                  {selectedArticle.content}
                </div>
              </div>

              <div className="mt-8 flex justify-end">
                <button 
                  onClick={() => setSelectedArticle(null)}
                  className="px-8 py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold uppercase tracking-widest text-xs rounded-full transition-all"
                >
                  Close Document
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Loading Overlay for Deep Intel */}
      {loadingDeepIntel && (
        <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/80 backdrop-blur-md">
          <Loader2 className="w-12 h-12 text-cyan-500 animate-spin mb-4" />
          <p className="text-white font-black uppercase tracking-[0.3em] text-sm animate-pulse">Decrypting Field Reports...</p>
        </div>
      )}

      {/* Footer Info */}
      <footer className="max-w-4xl mx-auto mt-24 border-t border-white/10 pt-8 pb-12 text-center">
        <div className="flex justify-center gap-8 mb-4">
          <div className="flex flex-col items-center">
            <span className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-1">Encrypted</span>
            <div className="w-8 h-1 bg-cyan-500/50 rounded-full" />
          </div>
          <div className="flex flex-col items-center">
            <span className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-1">Authenticated</span>
            <div className="w-8 h-1 bg-green-500/50 rounded-full" />
          </div>
          <div className="flex flex-col items-center">
            <span className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-1">Verified</span>
            <div className="w-8 h-1 bg-blue-500/50 rounded-full" />
          </div>
        </div>
        <p className="text-[10px] font-bold text-white/10 uppercase tracking-[0.5em]">
          All data processed via Neural Intelligence Layer
        </p>
      </footer>
    </div>
  );
};

export default App;
