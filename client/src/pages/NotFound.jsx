import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home, ArrowLeft } from 'lucide-react';
import Button from '../components/common/Button.jsx';

export const NotFound = () => {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center p-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-sky-400 mb-6 shadow-xl">
        <Compass className="w-8 h-8" />
      </div>
      <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight mb-2">
        404
      </h1>
      <h2 className="text-lg font-semibold text-slate-300 mb-3">
        Page Not Found
      </h2>
      <p className="text-sm text-slate-400 max-w-md mb-8 leading-relaxed">
        The resource or page you are looking for has been moved, deleted, or does not exist.
      </p>
      <div className="flex items-center gap-4">
        <Link to="/dashboard">
          <Button variant="primary" leftIcon={<Home className="w-4 h-4" />}>
            Go to Dashboard
          </Button>
        </Link>
        <Link to="/">
          <Button variant="secondary" leftIcon={<ArrowLeft className="w-4 h-4" />}>
            Home
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
