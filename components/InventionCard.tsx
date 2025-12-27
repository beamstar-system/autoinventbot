import React from 'react';
import { Invention } from '../types';
import { Lightbulb, Target, Sparkles } from 'lucide-react';

interface InventionCardProps {
  invention: Invention | null;
  loading: boolean;
}

export const InventionCard: React.FC<InventionCardProps> = ({ invention, loading }) => {
  if (loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 bg-slate-800/50 rounded-xl border border-slate-700 animate-pulse">
        <Lightbulb className="w-16 h-16 text-slate-600 mb-4" />
        <div className="h-6 w-3/4 bg-slate-700 rounded mb-4"></div>
        <div className="h-4 w-full bg-slate-700 rounded mb-2"></div>
        <div className="h-4 w-5/6 bg-slate-700 rounded mb-2"></div>
        <div className="text-cyan-500 mt-4 font-mono">NEURAL_NET_GENERATING...</div>
      </div>
    );
  }

  if (!invention) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 bg-slate-800/50 rounded-xl border border-slate-700 border-dashed">
        <div className="text-slate-500 text-center">
          <p className="text-lg font-semibold mb-2">No Invention Data</p>
          <p>Initialize the generator or start the bot to begin.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-800 rounded-xl border border-cyan-500/30 shadow-lg shadow-cyan-900/20 overflow-hidden flex flex-col h-full relative">
      <div className="absolute top-0 right-0 p-2 opacity-10 pointer-events-none">
        <Sparkles className="w-32 h-32" />
      </div>
      
      <div className="p-6">
        <div className="flex items-center gap-2 mb-2">
            <span className="px-2 py-1 rounded text-xs font-bold bg-cyan-900 text-cyan-300 uppercase tracking-wider">
                {invention.category}
            </span>
        </div>
        <h2 className="text-2xl font-bold text-white mb-1">{invention.title}</h2>
        <p className="text-cyan-400 font-mono text-sm mb-6">{invention.tagline}</p>

        <div className="space-y-4">
            <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                <p className="text-slate-300 leading-relaxed">{invention.description}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-700/30 p-3 rounded border border-slate-600">
                    <div className="flex items-center text-cyan-300 mb-2">
                        <Target className="w-4 h-4 mr-2" />
                        <span className="text-xs font-bold uppercase">Target Audience</span>
                    </div>
                    <p className="text-sm text-slate-300">{invention.targetAudience}</p>
                </div>
                <div className="bg-slate-700/30 p-3 rounded border border-slate-600">
                    <div className="flex items-center text-purple-300 mb-2">
                        <Sparkles className="w-4 h-4 mr-2" />
                        <span className="text-xs font-bold uppercase">USP</span>
                    </div>
                    <p className="text-sm text-slate-300">{invention.usp}</p>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};