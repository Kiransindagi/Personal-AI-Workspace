'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';
import { TerminalSquare, Trash2, Copy } from 'lucide-react';

interface IntegratedTerminalProps {
  onCommand?: (command: string) => void;
}

export const IntegratedTerminal: React.FC<IntegratedTerminalProps> = ({ onCommand }) => {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<Terminal | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const [commandBuffer, setCommandBuffer] = useState('');

  useEffect(() => {
    if (!terminalRef.current) return;

    // Initialize xterm.js
    const term = new Terminal({
      theme: {
        background: '#09090b', // zinc-950
        foreground: '#e4e4e7', // zinc-200
        cursor: '#fbbf24', // amber-400
        selectionBackground: '#3f3f46',
        black: '#18181b',
        red: '#f43f5e',
        green: '#10b981',
        yellow: '#fbbf24',
        blue: '#38bdf8',
        magenta: '#d946ef',
        cyan: '#22d3ee',
        white: '#f4f4f5',
      },
      fontFamily: "'JetBrains Mono', 'Fira Code', 'Menlo', 'Monaco', 'Courier New', monospace",
      fontSize: 12,
      cursorBlink: true,
      cursorStyle: 'block',
      convertEol: true,
    });

    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    term.open(terminalRef.current);
    fitAddon.fit();

    xtermRef.current = term;
    fitAddonRef.current = fitAddon;

    term.writeln('\x1b[1;33mWelcome to AI Workspace Terminal\x1b[0m');
    term.writeln('Type a command and press Enter. (This is currently a simulated terminal)');
    term.write('\r\n$ ');

    term.onData((data) => {
      const char = data;

      // Handle Enter
      if (char === '\r') {
        term.writeln('');
        if (commandBuffer.trim() && onCommand) {
          onCommand(commandBuffer.trim());
        } else if (commandBuffer.trim() === 'clear') {
          term.clear();
        } else if (commandBuffer.trim()) {
           term.writeln(`\x1b[31mCommand not found:\x1b[0m ${commandBuffer.trim()}`);
        }
        setCommandBuffer('');
        term.write('\r\n$ ');
      }
      // Handle Backspace
      else if (char === '\x7F') {
        if (commandBuffer.length > 0) {
          setCommandBuffer(prev => prev.slice(0, -1));
          term.write('\b \b');
        }
      }
      // Handle printable characters
      else if (char >= String.fromCharCode(0x20) && char <= String.fromCharCode(0x7E) || char >= '\u00a0') {
        setCommandBuffer(prev => prev + char);
        term.write(char);
      }
    });

    const handleResize = () => {
      fitAddon.fit();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      term.dispose();
    };
  }, [onCommand, commandBuffer]);

  const handleClear = () => {
    if (xtermRef.current) {
      xtermRef.current.clear();
      xtermRef.current.write('\r\n$ ');
    }
  };

  return (
    <div className="w-full h-64 flex flex-col border-t border-zinc-800 bg-zinc-950 shadow-inner">
      {/* Terminal Toolbar */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-zinc-900 border-b border-zinc-800">
        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-400 uppercase tracking-wider">
          <TerminalSquare className="w-3.5 h-3.5" />
          <span>Integrated Terminal</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleClear} className="p-1 text-zinc-500 hover:text-zinc-200 transition-colors" title="Clear">
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>
      
      {/* Terminal Container */}
      <div className="flex-1 p-2 overflow-hidden" ref={terminalRef}></div>
    </div>
  );
};
