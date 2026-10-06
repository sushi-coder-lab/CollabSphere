import React from 'react';
import { Loader2 } from 'lucide-react';

export const Loader = ({ text = 'Loading...', fullScreen = false }) => {
  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-sky-400 animate-spin" />
        <p className="text-sm font-medium text-slate-300 animate-pulse">{text}</p>
      </div>
    );
  }

  return (
    <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate-400">
      <Loader2 className="w-7 h-7 text-sky-400 animate-spin" />
      <p className="text-xs sm:text-sm font-medium">{text}</p>
    </div>
  );
};

export default Loader;
