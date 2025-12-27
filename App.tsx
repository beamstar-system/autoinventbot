import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Bot, Play, Pause, Zap, Database, Activity, RefreshCw, Globe, Search, Send } from 'lucide-react';
import { CATEGORIES, INVENTOR_PROFILE } from './constants';
import { Invention, SubmissionLog, BotStatus, InvestorProfile } from './types';
import { generateInvention, generatePitchMessage, findRealInvestors } from './services/gemini';
import { TerminalLog } from './components/TerminalLog';
import { InventionCard } from './components/InventionCard';

const App = () => {
  const [botStatus, setBotStatus] = useState<BotStatus>(BotStatus.IDLE);
  const [currentInvention, setCurrentInvention] = useState<Invention | null>(null);
  const [logs, setLogs] = useState<SubmissionLog[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>(CATEGORIES[0]);
  
  const botStatusRef = useRef(botStatus);
  botStatusRef.current = botStatus;
  
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const addLog = (log: Omit<SubmissionLog, 'id' | 'timestamp'>) => {
    const newLog: SubmissionLog = {
      ...log,
      id: Math.random().toString(36).substring(7),
      timestamp: new Date()
    };
    setLogs(prev => [...prev, newLog]);
  };

  const processBotStep = useCallback(async () => {
    if (botStatusRef.current !== BotStatus.GENERATING) return;

    try {
      // 1. Generate Invention
      const category = selectedCategory === 'Random' 
        ? CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)] 
        : selectedCategory;

      addLog({ 
        inventionTitle: '...', 
        targetCompany: 'SYSTEM', 
        status: 'PENDING', 
        message: `Ideating for ${category} sector...` 
      });

      const invention = await generateInvention(category);
      setCurrentInvention(invention);
      
      addLog({ 
        inventionTitle: invention.title, 
        targetCompany: 'SYSTEM', 
        status: 'ACCEPTED', 
        message: `Concept Created: ${invention.title}` 
      });

      // 2. Find REAL Submission Forms
      addLog({
        inventionTitle: invention.title,
        targetCompany: 'WEB_CRAWLER',
        status: 'PENDING',
        message: `Searching for invention submission forms...`
      });

      const investors = await findRealInvestors(category);
      
      if (investors.length === 0) {
        throw new Error("No open submission forms found.");
      }

      addLog({
        inventionTitle: invention.title,
        targetCompany: 'WEB_CRAWLER',
        status: 'ACCEPTED',
        message: `Located ${investors.length} targets (e.g. ${investors[0].name})`
      });

      // Pick the first target
      const investor = investors[0];
      
      // 3. Generate Pitch
      setBotStatus(BotStatus.SUBMITTING);
      addLog({
        inventionTitle: invention.title,
        targetCompany: investor.name,
        status: 'PENDING',
        message: `Generating custom pitch for ${investor.name}...`
      });

      const pitch = await generatePitchMessage(invention, investor.name);
      
      // 4. PERFORM REAL SUBMISSION
      addLog({
        inventionTitle: invention.title,
        targetCompany: investor.name,
        status: 'PENDING',
        message: `POST ${investor.url} [Real Network Request]`
      });

      // Construct Real Payload
      const formData = new FormData();
      // Common fields used by InventHelp and similar forms
      formData.append('firstname', INVENTOR_PROFILE.firstName);
      formData.append('lastname', INVENTOR_PROFILE.lastName);
      formData.append('name', `${INVENTOR_PROFILE.firstName} ${INVENTOR_PROFILE.lastName}`);
      formData.append('email', INVENTOR_PROFILE.email);
      formData.append('phone', INVENTOR_PROFILE.phone);
      formData.append('zip', INVENTOR_PROFILE.zip);
      formData.append('address', INVENTOR_PROFILE.address);
      formData.append('city', INVENTOR_PROFILE.city);
      formData.append('state', INVENTOR_PROFILE.state);
      formData.append('comments', pitch);
      formData.append('message', pitch);
      formData.append('description', invention.description);
      formData.append('submit', 'true');

      try {
          // ACTUALLY SEND THE REQUEST
          // mode: 'no-cors' is required to send data to a different origin without preflight failure.
          // This sends the data ("fire and forget"). The browser will likely return an opaque response.
          await fetch(investor.url, {
              method: 'POST',
              mode: 'no-cors', 
              body: formData
          });

          addLog({
            inventionTitle: invention.title,
            targetCompany: investor.name,
            status: 'SUBMITTED',
            message: `Data packet sent to ${investor.url}. (Opaque response received)`
          });

      } catch (err) {
          console.error("Submission Error", err);
          // Even if fetch fails (e.g. network error), we log it.
          // Note: 'no-cors' swallows most errors, so if we get here, it's a network failure.
          addLog({
            inventionTitle: invention.title,
            targetCompany: investor.name,
            status: 'REJECTED',
            message: `Transmission failed: ${(err as Error).message}`
          });
      }

      // 5. Cooldown
      setBotStatus(BotStatus.COOLDOWN);
      
      timeoutRef.current = setTimeout(() => {
        if (botStatusRef.current !== BotStatus.IDLE) {
          setBotStatus(BotStatus.GENERATING);
        }
      }, 5000);

    } catch (error) {
      console.error(error);
      addLog({
        inventionTitle: 'ERROR',
        targetCompany: 'SYSTEM',
        status: 'REJECTED',
        message: 'Process interrupted. Retrying...'
      });
      setBotStatus(BotStatus.COOLDOWN);
      timeoutRef.current = setTimeout(() => {
        if (botStatusRef.current !== BotStatus.IDLE) {
           setBotStatus(BotStatus.GENERATING);
        }
      }, 3000);
    }
  }, [selectedCategory]);

  useEffect(() => {
    if (botStatus === BotStatus.GENERATING) {
      processBotStep();
    }
  }, [botStatus, processBotStep]);

  const toggleBot = () => {
    if (botStatus === BotStatus.IDLE) {
      setBotStatus(BotStatus.GENERATING);
    } else {
      setBotStatus(BotStatus.IDLE);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    }
  };

  const manualGenerate = async () => {
    if (botStatus !== BotStatus.IDLE) return;
    setBotStatus(BotStatus.GENERATING);
  };

  return (
    <div className="min-h-screen bg-black text-slate-200 font-sans selection:bg-cyan-500/30">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-cyan-900 flex items-center justify-center border border-cyan-500 relative overflow-hidden">
              <Bot className="w-6 h-6 text-cyan-400 relative z-10" />
              <div className="absolute inset-0 bg-cyan-400/20 animate-pulse"></div>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">InventBot<span className="text-cyan-500">.9000</span></h1>
              <p className="text-xs text-slate-500 font-mono">REAL-TIME SUBMISSION ENGINE // {INVENTOR_PROFILE.firstName} {INVENTOR_PROFILE.lastName}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
             <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-slate-800 rounded-full border border-slate-700">
                <div className={`w-2 h-2 rounded-full ${botStatus !== BotStatus.IDLE ? 'bg-red-500 animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.6)]' : 'bg-slate-500'}`}></div>
                <span className="text-xs font-mono uppercase text-slate-400">
                    {botStatus === BotStatus.IDLE ? 'System Offline' : 'Live Network Active'}
                </span>
             </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-4rem)]">
        
        {/* Left Column: Controls & Display */}
        <div className="lg:col-span-7 flex flex-col gap-6 h-full">
          
          {/* Controls */}
          <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 shadow-xl relative overflow-hidden">
             <div className="absolute -top-10 -right-10 w-40 h-40 bg-red-500/5 rounded-full blur-3xl pointer-events-none"></div>

            <div className="flex flex-col md:flex-row gap-4 justify-between items-center relative z-10">
                <div className="w-full md:w-auto">
                    <label className="flex items-center gap-2 text-xs font-mono text-slate-500 mb-1">
                        <Search className="w-3 h-3" />
                        TARGET SECTOR
                    </label>
                    <select 
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="w-full md:w-64 bg-slate-800 border border-slate-700 rounded px-3 py-2 text-sm text-white focus:border-cyan-500 outline-none transition-colors"
                        disabled={botStatus !== BotStatus.IDLE}
                    >
                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                        <option value="Random">Random Protocol</option>
                    </select>
                </div>

                <div className="flex gap-3 w-full md:w-auto">
                    <button
                        onClick={manualGenerate}
                        disabled={botStatus !== BotStatus.IDLE}
                        className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded border border-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                        <RefreshCw className="w-4 h-4" />
                        <span>One-Shot</span>
                    </button>
                    
                    <button
                        onClick={toggleBot}
                        className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2 rounded font-bold transition-all shadow-lg ${
                            botStatus !== BotStatus.IDLE 
                            ? 'bg-red-500/20 text-red-400 border border-red-500/50 hover:bg-red-500/30' 
                            : 'bg-cyan-500 text-black hover:bg-cyan-400'
                        }`}
                    >
                        {botStatus !== BotStatus.IDLE ? (
                            <><Pause className="w-4 h-4 fill-current" /> STOP BOT</>
                        ) : (
                            <><Play className="w-4 h-4 fill-current" /> START SUBMITTER</>
                        )}
                    </button>
                </div>
            </div>
          </div>

          {/* Visualization Area */}
          <div className="flex-1 min-h-[400px]">
             <InventionCard 
                invention={currentInvention} 
                loading={botStatus === BotStatus.GENERATING} 
             />
          </div>
        </div>

        {/* Right Column: Console/Logs */}
        <div className="lg:col-span-5 h-full flex flex-col gap-6">
            
            {/* Stats */}
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-900 p-4 rounded-lg border border-slate-800 flex items-center gap-4">
                    <div className="p-3 bg-green-500/10 rounded-lg text-green-400">
                        <Database className="w-6 h-6" />
                    </div>
                    <div>
                        <div className="text-2xl font-mono font-bold text-white">{logs.filter(l => l.status === 'ACCEPTED').length}</div>
                        <div className="text-xs text-slate-500 uppercase">Generated</div>
                    </div>
                </div>
                <div className="bg-slate-900 p-4 rounded-lg border border-slate-800 flex items-center gap-4">
                    <div className="p-3 bg-red-500/10 rounded-lg text-red-400">
                        <Send className="w-6 h-6" />
                    </div>
                    <div>
                        <div className="text-2xl font-mono font-bold text-white">{logs.filter(l => l.status === 'SUBMITTED').length}</div>
                        <div className="text-xs text-slate-500 uppercase">Requests Sent</div>
                    </div>
                </div>
            </div>

            {/* Terminal */}
            <div className="flex-1 min-h-[300px] flex flex-col">
                <TerminalLog logs={logs} />
            </div>

            {/* Disclaimer */}
            <div className="text-xs text-slate-500 p-4 border border-slate-800 rounded bg-slate-900/30">
                <div className="flex items-center gap-2 mb-2 text-red-400">
                    <Globe className="w-3 h-3" />
                    <strong className="block">LIVE SUBMISSION MODE</strong>
                </div>
                <p className="mb-2">Operating as: <span className="text-slate-300">{INVENTOR_PROFILE.firstName} {INVENTOR_PROFILE.lastName}</span></p>
                <p>
                  This bot makes real HTTP POST requests to third-party forms.
                  Due to browser CORS security, the response from external servers (success/failure) is often hidden (opaque), but the data payload is transmitted.
                </p>
            </div>
        </div>
      </main>
    </div>
  );
};

export default App;