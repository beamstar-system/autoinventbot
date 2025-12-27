import React, { useEffect, useRef } from 'react';
import { SubmissionLog } from '../types';
import { Terminal, CheckCircle, XCircle, Clock } from 'lucide-react';

interface TerminalLogProps {
  logs: SubmissionLog[];
}

export const TerminalLog: React.FC<TerminalLogProps> = ({ logs }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="flex flex-col h-full bg-slate-900 border border-slate-700 rounded-lg overflow-hidden shadow-2xl font-mono text-sm">
      <div className="flex items-center px-4 py-2 bg-slate-800 border-b border-slate-700">
        <Terminal className="w-4 h-4 text-cyan-400 mr-2" />
        <span className="text-slate-300 font-semibold">System Logs</span>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {logs.length === 0 && (
          <div className="text-slate-500 italic">Waiting for process initiation...</div>
        )}
        {logs.map((log) => (
          <div key={log.id} className="flex items-start animate-fade-in">
            <span className="text-slate-500 mr-2 shrink-0">
              [{log.timestamp.toLocaleTimeString()}]
            </span>
            <div className="flex-1">
              <div className="flex items-center">
                <span className={`mr-2 font-bold ${
                  log.status === 'SUBMITTED' ? 'text-green-400' :
                  log.status === 'ACCEPTED' ? 'text-cyan-400' :
                  log.status === 'REJECTED' ? 'text-red-400' : 'text-yellow-400'
                }`}>
                  {log.status}
                </span>
                <span className="text-slate-300">{log.inventionTitle}</span>
              </div>
              <div className="text-slate-400 text-xs mt-1 pl-2 border-l-2 border-slate-700">
                To: {log.targetCompany}
                <br />
                Msg: {log.message}
              </div>
            </div>
            <div className="ml-2">
                {log.status === 'SUBMITTED' && <CheckCircle className="w-4 h-4 text-green-500" />}
                {log.status === 'PENDING' && <Clock className="w-4 h-4 text-yellow-500 animate-pulse" />}
                {log.status === 'REJECTED' && <XCircle className="w-4 h-4 text-red-500" />}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};