
import React, { useState, useRef, useEffect } from 'react';
import { analyzeSubject, fetchDeepIntel } from './services/geminiService';
import { DetectiveProfile, DetailedReport, DossierArticle, UserAccount } from './types';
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
  Terminal,
  Zap,
  CreditCard,
  Crown,
  Download,
  FileSearch
} from 'lucide-react';

const App: React.FC = () => {
  // --- Monetization State ---
  const [account, setAccount] = useState<UserAccount>({
    credits: 5,
    isPro: false,
    investigationsToday: 0
  });
  const [showPaywall, setShowPaywall] = useState(false);
  const [paywallReason, setPaywallReason] = useState<'credits' | 'pro'>('credits');

  // --- Core State ---
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<DetectiveProfile | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<DetailedReport | null>(null);
  const [decryptedArticles, setDecryptedArticles] = useState<Record<string, DetailedReport>>({});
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
      setDecryptedArticles({});
      setError(null);
    }
  };

  const handleInvestigate = async () => {
    if (!preview) return;
    
    // Check limits
    if (account.credits <= 0 && !account.isPro) {
      setPaywallReason('credits');
      setShowPaywall(true);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const base64 = preview.split(',')[1];
      const result = await analyzeSubject(base64);
      
      // Add a premium flag to some articles to test the UI
      result.articles = result.articles.map((a, i) => ({
        ...a,
        isPremium: i > 0 // Make all but the first one premium
      }));

      setProfile(result);
      setAccount(prev => ({ ...prev, credits: prev.credits - 1 }));
    } catch (err) {
      console.error(err);
      setError("Surveillance failure. Agency servers might be compromised. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenArticle = async (article: DossierArticle) => {
    if (!profile) return;
    
    // If already decrypted, just show it
    if (decryptedArticles[article.id]) {
      setSelectedArticle(decryptedArticles[article.id]);
      return;
    }

    // Logic for premium content
    if (article.isPremium && account.credits <= 0 && !account.isPro) {
      setPaywallReason('credits');
      setShowPaywall(true);
      return;
    }

    setLoadingDeepIntel(true);
    try {
      const detail = await fetchDeepIntel(profile, article.title);
      setSelectedArticle(detail);
      setDecryptedArticles(prev => ({
        ...prev,
        [article.id]: detail
      }));
      
      if (article.isPremium && !account.isPro) {
        setAccount(prev => ({ ...prev, credits: Math.max(0, prev.credits - 1) }));
      }
    } catch (err) {
      console.error(err);
      setError("Failed to decrypt the file. Biometric handshake failed.");
    } finally {
      setLoadingDeepIntel(false);
    }
  };

  const upgradeToPro = () => {
    setAccount(prev => ({ ...prev, isPro: true, credits: 999 }));
    setShowPaywall(false);
  };

  const reset = () => {
    setFile(null);
    setPreview(null);
    setProfile(null);
    setSelectedArticle(null);
    setDecryptedArticles({});
    setError(null);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className={`min-h-screen transition-colors duration-1000 ${account.isPro ? 'bg-[#0f1108]' : 'bg-[#0a0a0a]'} text-[#d4d4d4] p-4 md:p-8 selection:bg-cyan-500/30`}>
      <style>{`
        @media print {
          body {
            background: white !important;
            color: black !important;
          }
          .no-print {
            display: none !important;
          }
          .print-only {
            display: block !important;
          }
          .dossier-print-container {
            padding: 40px;
            font-family: 'Courier Prime', monospace;
            background: #fff;
            color: #000;
          }
          .classified-stamp {
            border: 4px solid #ff0000;
            color: #ff0000;
            padding: 10px 20px;
            font-size: 24px;
            font-weight: 800;
            text-transform: uppercase;
            transform: rotate(-10deg);
            display: inline-block;
            margin-bottom: 20px;
          }
        }
        .print-only {
          display: none;
        }
      `}</style>

      {/* Header */}
      <header className="no-print max-w-4xl mx-auto mb-12 flex flex-col md:flex-row items-center justify-between border-b border-white/10 pb-6 gap-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg shadow-lg ${account.isPro ? 'bg-amber-500 shadow-amber-500/20' : 'bg-cyan-600 shadow-cyan-500/20'}`}>
            <Shield className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tighter text-white uppercase italic">
              Project <span className={account.isPro ? 'text-amber-500' : 'text-cyan-500'}>CLASSIFIED</span>
            </h1>
            <p className="text-xs text-white/40 uppercase tracking-[0.2em] font-bold">
              {account.isPro ? 'ELITE AGENCY PROTOCOL v9.0' : 'Agency Intelligence Protocol v4.02'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/10">
            <Zap className={`w-4 h-4 ${account.isPro ? 'text-amber-500' : 'text-cyan-500'}`} />
            <span className="text-xs font-black tracking-widest text-white">
              {account.isPro ? 'UNLIMITED' : `${account.credits} CREDITS`}
            </span>
            {!account.isPro && (
              <button 
                onClick={() => { setPaywallReason('pro'); setShowPaywall(true); }}
                className="ml-2 bg-cyan-500 hover:bg-cyan-400 text-black p-1 rounded-full transition-colors"
              >
                <Crown className="w-3 h-3" />
              </button>
            )}
          </div>
          <button 
            onClick={reset}
            className="text-xs uppercase tracking-widest font-bold text-white/60 hover:text-white transition-colors"
          >
            Reset
          </button>
        </div>
      </header>

      <main className="no-print max-w-4xl mx-auto">
        {!profile ? (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-amber-950/20 border border-amber-500/30 rounded-xl p-4 flex gap-4 items-start">
              <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0" />
              <div className="text-sm">
                <p className="font-bold text-amber-400 uppercase tracking-wider mb-1">Warning: Bio-Metric Ethics Protocol</p>
                <p className="text-amber-200/70">
                  Do not upload photos of real people. Our sensors are tuned for domestic assets, food items, and suspicious pets.
                </p>
              </div>
            </div>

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
                  <p className="text-white/40 max-w-xs mx-auto">Analyze a subject's secret double life</p>
                </div>
              )}
            </div>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />

            <div className="flex flex-col items-center gap-4">
              <button
                disabled={!preview || loading}
                onClick={handleInvestigate}
                className={`
                  w-full md:w-auto px-12 py-4 rounded-full font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3
                  ${!preview || loading 
                    ? 'bg-white/5 text-white/20 cursor-not-allowed' 
                    : account.isPro 
                      ? 'bg-amber-600 text-white hover:bg-amber-500 shadow-lg shadow-amber-500/20' 
                      : 'bg-cyan-600 text-white hover:bg-cyan-500 shadow-lg shadow-cyan-500/20'}
                `}
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                {loading ? 'Analyzing...' : 'Initiate Investigation'}
              </button>
              {error && <p className="text-red-400 font-mono text-xs">{error}</p>}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in zoom-in-95 duration-500">
            {/* Left Column: ID Card */}
            <div className="space-y-6">
              <div className={`bg-white/5 border border-white/10 p-4 rounded-2xl relative overflow-hidden ${account.isPro ? 'ring-2 ring-amber-500/30' : ''}`}>
                <div className="absolute top-0 right-0 p-3">
                  <Fingerprint className={`w-12 h-12 ${account.isPro ? 'text-amber-500/10' : 'text-white/5'}`} />
                </div>
                <div className="w-full aspect-square bg-black rounded-lg mb-4 overflow-hidden border border-white/20">
                  <img src={preview || ''} alt="Subject" className="w-full h-full object-cover grayscale" />
                </div>
                <div className="space-y-1">
                  <h2 className={`text-xs uppercase font-bold tracking-tighter ${account.isPro ? 'text-amber-500' : 'text-cyan-500'}`}>Codename</h2>
                  <p className="text-2xl font-black text-white uppercase italic">{profile.codename}</p>
                </div>
                <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="text-[10px] uppercase font-bold text-white/40">Threat</h3>
                    <p className={`font-bold uppercase text-xs ${
                      profile.threatLevel === 'Catastrophic' ? 'text-red-500' :
                      profile.threatLevel === 'Critical' ? 'text-orange-500' :
                      account.isPro ? 'text-amber-500' : 'text-cyan-500'
                    }`}>{profile.threatLevel}</p>
                  </div>
                  <div>
                    <h3 className="text-[10px] uppercase font-bold text-white/40">Rank</h3>
                    <p className="text-white text-xs font-bold uppercase">{profile.rank}</p>
                  </div>
                </div>
                
                <button 
                  onClick={handlePrint}
                  className={`w-full mt-4 text-black text-[10px] font-black uppercase py-2 rounded flex items-center justify-center gap-2 transition-all ${
                    account.isPro ? 'bg-amber-500 hover:bg-amber-400' : 'bg-cyan-500 hover:bg-cyan-400'
                  }`}
                >
                  <Download className="w-3 h-3" /> Download Classified PDF
                </button>
              </div>

              <div className="bg-[#111] border border-white/5 p-4 rounded-2xl">
                <h3 className="text-[10px] uppercase font-bold text-white/30 mb-2 flex items-center gap-2">
                  <Terminal className="w-3 h-3" /> System Notes
                </h3>
                <div className="font-mono text-[10px] leading-relaxed text-white/60 space-y-2">
                  <p>&gt; IDENTITY: {profile.realIdentity}</p>
                  <p>&gt; BASE: {profile.baseOperations}</p>
                  <p>&gt; BIO-SCAN: {account.isPro ? 'VERIFIED' : 'PARTIAL'}</p>
                </div>
              </div>
            </div>

            {/* Right Column: Intel Feed */}
            <div className="md:col-span-2 space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-black text-white uppercase italic tracking-widest">Dossier Briefs</h2>
              </div>

              <div className="space-y-4">
                {profile.articles.map((article) => (
                  <div 
                    key={article.id}
                    onClick={() => handleOpenArticle(article)}
                    className={`group cursor-pointer border p-5 rounded-2xl transition-all hover:translate-x-1 relative overflow-hidden ${
                      decryptedArticles[article.id] 
                        ? (account.isPro ? 'bg-amber-500/5 border-amber-500/20' : 'bg-cyan-500/5 border-cyan-500/20')
                        : 'bg-white/5 border-white/10 hover:border-cyan-500/40'
                    }`}
                  >
                    {article.isPremium && !account.isPro && !decryptedArticles[article.id] && (
                      <div className="absolute top-0 right-0 p-4">
                        <Crown className="w-4 h-4 text-amber-500/40" />
                      </div>
                    )}
                    <div className="flex justify-between items-start mb-2">
                      <span className={`text-[10px] px-2 py-0.5 rounded font-black tracking-widest border ${
                        article.status === 'TOP_SECRET' ? 'bg-red-500/10 border-red-500 text-red-500' :
                        article.status === 'CLASSIFIED' ? 'bg-amber-500/10 border-amber-500 text-amber-500' :
                        'bg-cyan-500/10 border-cyan-500 text-cyan-500'
                      }`}>
                        {article.status.replace('_', ' ')}
                      </span>
                      {decryptedArticles[article.id] && (
                        <span className="text-[9px] font-black uppercase text-green-500 tracking-widest">Decrypted</span>
                      )}
                    </div>
                    <h4 className="text-white font-bold text-lg mb-2 group-hover:text-cyan-400 transition-colors">{article.title}</h4>
                    <p className="text-sm text-white/60 line-clamp-2 font-mono leading-relaxed mb-4">{article.summary}</p>
                    <div className="flex items-center text-[10px] font-black text-white/40 uppercase tracking-widest group-hover:text-cyan-500 transition-colors">
                      {decryptedArticles[article.id] ? 'View Decrypted File' : (article.isPremium && !account.isPro ? 'Use 1 Credit to Decrypt' : 'Decrypt Intelligence')} <ChevronRight className="w-3 h-3 ml-1" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* --- PRINT ONLY LAYOUT --- */}
      {profile && (
        <div className="print-only dossier-print-container">
          <div className="flex justify-between items-start mb-10 border-b-4 border-black pb-6">
            <div>
              <div className="classified-stamp">Top Secret</div>
              <h1 className="text-5xl font-black uppercase mb-2">Agency Intel Report</h1>
              <p className="text-xl">Subject Codename: <span className="font-bold underline">{profile.codename}</span></p>
              <p className="text-sm mt-2">Dossier ID: {Math.random().toString(36).substr(2, 9).toUpperCase()}</p>
            </div>
            <div className="w-48 h-48 border-4 border-black p-1">
              <img src={preview || ''} alt="Subject" className="w-full h-full object-cover grayscale" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-10 mb-10 border-b-2 border-black pb-10">
            <div className="space-y-4">
              <h2 className="text-2xl font-bold border-b border-black">Subject Data</h2>
              <p><strong>REAL IDENTITY:</strong> {profile.realIdentity}</p>
              <p><strong>AGENCY RANK:</strong> {profile.rank}</p>
              <p><strong>BASE OF OPERATIONS:</strong> {profile.baseOperations}</p>
              <p><strong>THREAT ASSESSMENT:</strong> {profile.threatLevel}</p>
            </div>
            <div className="space-y-4">
              <h2 className="text-2xl font-bold border-b border-black">Intelligence Status</h2>
              <p><strong>AUTHENTICATION:</strong> VERIFIED</p>
              <p><strong>DATE GENERATED:</strong> {new Date().toLocaleDateString()}</p>
              <p><strong>ACCOUNT STATUS:</strong> {account.isPro ? 'PRO ACCESS' : 'STANDARD'}</p>
              <p><strong>FILES DECRYPTED:</strong> {Object.keys(decryptedArticles).length} / {profile.articles.length}</p>
            </div>
          </div>

          <div className="space-y-12">
            <h2 className="text-3xl font-black uppercase border-b-4 border-black">Intelligence Briefings</h2>
            {profile.articles.map((article, idx) => {
              const decrypted = decryptedArticles[article.id];
              return (
                <div key={article.id} className="page-break-inside-avoid">
                  <div className="flex justify-between items-baseline mb-4">
                    <h3 className="text-2xl font-bold">REPORT #{idx + 1}: {article.title}</h3>
                    <span className="font-black border-2 border-black px-2 py-1 uppercase">{article.status}</span>
                  </div>
                  
                  {decrypted ? (
                    <div className="space-y-4">
                      <div className="bg-gray-100 p-4 border border-black italic">
                        <p><strong>STATION:</strong> {decrypted.location}</p>
                        <p><strong>TIMESTAMP:</strong> {decrypted.timestamp}</p>
                      </div>
                      <p className="text-lg leading-relaxed whitespace-pre-wrap">{decrypted.content}</p>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-gray-400 p-8 text-center text-gray-500 uppercase font-black">
                      [ FILE REMAINS ENCRYPTED ]
                      <p className="text-xs mt-2 font-normal">Requires high-level security clearance for full text</p>
                    </div>
                  )}
                  <p className="mt-4 text-sm text-gray-600 italic">Summary: {article.summary}</p>
                </div>
              );
            })}
          </div>

          <footer className="mt-20 pt-10 border-t-2 border-black text-center text-xs uppercase tracking-widest">
            Property of Global Intelligence Network - Unauthorized reproduction will result in termination
          </footer>
        </div>
      )}

      {/* Paywall Modal */}
      {showPaywall && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/95 backdrop-blur-md animate-in fade-in duration-300">
          <div className="relative bg-[#0d0d0d] border border-cyan-500/30 w-full max-w-md rounded-3xl overflow-hidden shadow-2xl">
            <div className="p-8 text-center">
              <div className="w-20 h-20 bg-cyan-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <CreditCard className="w-10 h-10 text-cyan-500" />
              </div>
              <h2 className="text-2xl font-black text-white uppercase italic mb-2">Access Restricted</h2>
              <p className="text-white/60 text-sm mb-8">
                {paywallReason === 'credits' 
                  ? "You've depleted your agency credits. Request more funding to continue decryption." 
                  : "Upgrade to Agency Pro for unlimited access to global archives."}
              </p>

              <div className="space-y-4">
                <button 
                  onClick={upgradeToPro}
                  className="w-full py-4 bg-cyan-600 hover:bg-cyan-500 text-white font-black uppercase tracking-widest rounded-2xl transition-all shadow-lg shadow-cyan-500/20"
                >
                  Agency Pro - $4.99/mo
                </button>
                <button 
                  onClick={() => { setAccount(prev => ({...prev, credits: 10})); setShowPaywall(false); }}
                  className="w-full py-4 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-black uppercase tracking-widest rounded-2xl transition-all"
                >
                  Buy 10 Credits - $1.99
                </button>
                <button 
                  onClick={() => setShowPaywall(false)}
                  className="text-xs font-bold text-white/40 uppercase hover:text-white transition-colors pt-4"
                >
                  Return to Terminal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Deep Intel Modal */}
      {selectedArticle && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="relative bg-[#0d0d0d] border border-white/20 w-full max-w-2xl rounded-3xl overflow-hidden">
            <div className={`absolute top-0 left-0 w-full h-1 ${account.isPro ? 'bg-amber-500' : 'bg-cyan-500'}`} />
            <div className="p-8">
              <button onClick={() => setSelectedArticle(null)} className="absolute top-6 right-6 p-2 text-white/40 hover:text-white"><X /></button>
              <div className="flex items-center gap-3 mb-8">
                <FileSearch className={`w-6 h-6 ${account.isPro ? 'text-amber-500' : 'text-cyan-500'}`} />
                <div>
                  <h2 className="text-2xl font-black text-white uppercase tracking-tight italic">{selectedArticle.title}</h2>
                  <div className="flex gap-4 mt-1 text-[10px] font-bold text-white/40 uppercase">
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {selectedArticle.location}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {selectedArticle.timestamp}</span>
                  </div>
                </div>
              </div>
              <div className="bg-black/40 border border-white/5 p-6 rounded-2xl italic typewriter text-cyan-100/80 leading-relaxed text-lg">
                {selectedArticle.content}
              </div>
              <div className="mt-8 flex justify-between items-center">
                 <p className="text-[10px] font-mono text-white/20">FILE_REF: {Math.random().toString(36).substr(2, 9).toUpperCase()}</p>
                 <button 
                  onClick={() => setSelectedArticle(null)}
                  className="px-6 py-2 bg-white/5 border border-white/10 rounded-full text-xs font-bold uppercase tracking-widest hover:bg-white/10"
                 >
                  Back to Briefing
                 </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {loadingDeepIntel && (
        <div className="no-print fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/80 backdrop-blur-md">
          <Loader2 className="w-12 h-12 text-cyan-500 animate-spin mb-4" />
          <p className="text-white font-black uppercase tracking-[0.3em] text-sm animate-pulse">Decrypting Field Reports...</p>
        </div>
      )}

      <footer className="no-print max-w-4xl mx-auto mt-24 border-t border-white/10 pt-8 pb-12 text-center text-[10px] font-bold text-white/10 uppercase tracking-[0.5em]">
        Agency Intelligence Protocol Layer
      </footer>
    </div>
  );
};

export default App;
