import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  FolderGit2,
  FileCode2,
  Users2,
  BarChart2,
  Share2,
  ArrowRight,
  ShieldCheck,
  Zap,
  Terminal
} from 'lucide-react';
import Button from '../components/common/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export const Landing = () => {
  const { isAuthenticated } = useAuth();

  const features = [
    {
      icon: Sparkles,
      title: 'Google Gemini AI Integration',
      description: 'Explain complex codebases, auto-generate structured documentation, and create production-grade README files with one click.'
    },
    {
      icon: FileCode2,
      title: 'Collaborative Markdown Docs',
      description: 'Write, preview, and format architecture docs and engineering notes in Markdown with real-time preview and version stamps.'
    },
    {
      icon: FolderGit2,
      title: 'Developer File Vault',
      description: 'Upload and inspect JS, TS, Python, HTML, CSS, JSON, and image files directly inside the browser with syntax preview.'
    },
    {
      icon: Users2,
      title: 'Team Member Management',
      description: 'Invite collaborators by email, designate project ownership, and maintain strict access control boundaries.'
    },
    {
      icon: BarChart2,
      title: 'Contribution Analytics',
      description: 'Track real-time engineering metrics, member activity streams, file changes, and documentation additions.'
    },
    {
      icon: Share2,
      title: 'Public Showcase Pages',
      description: 'Toggle projects between private workspaces and read-only shareable public showcases for clients or employers.'
    }
  ];

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex flex-col justify-between overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-tr from-sky-500/15 to-indigo-600/15 blur-[120px] pointer-events-none -z-10" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20">
        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 text-sky-300 text-xs font-medium backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5 text-sky-400" />
            <span>Next-Gen Full-Stack AI Developer Platform</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight sm:leading-none">
            Build. Collaborate. <br />
            <span className="bg-gradient-to-r from-sky-400 via-indigo-300 to-emerald-400 bg-clip-text text-transparent">
              Document. Understand.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            CollabSphere unites the project management of GitHub, the rich documentation of Notion, and the intelligence of Google Gemini into a unified engineering workspace.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            {isAuthenticated ? (
              <Link to="/dashboard">
                <Button size="lg" variant="primary" rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Go to Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/register">
                  <Button size="lg" variant="primary" rightIcon={<ArrowRight className="w-4 h-4" />}>
                    Get Started Free
                  </Button>
                </Link>
                <Link to="/login">
                  <Button size="lg" variant="secondary">
                    Sign In
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Quick stats pills */}
          <div className="flex flex-wrap items-center justify-center gap-6 pt-6 text-xs text-slate-400 font-mono">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>JWT & bcrypt Protected</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-sky-400" />
              <span>Gemini 1.5 Flash Speed</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Terminal className="w-4 h-4 text-indigo-400" />
              <span>Dev Whitelisted Files</span>
            </div>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="mt-28">
          <div className="text-center mb-14">
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Engineered for Modern Software Teams
            </h2>
            <p className="text-sm text-slate-400 mt-2 max-w-xl mx-auto">
              Everything you need to orchestrate software projects, bridge code comprehension gaps, and document architecture seamlessly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <div
                  key={idx}
                  className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700/80 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-sky-500/5 group"
                >
                  <div className="w-11 h-11 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-center text-sky-400 mb-4 group-hover:scale-110 group-hover:border-sky-500/40 transition-transform">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-semibold text-white mb-2 group-hover:text-sky-300 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-8 bg-slate-950/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 CollabSphere. Built for developers with Node, Express, React & Google Gemini.</p>
          <div className="flex items-center gap-6">
            <a href="/api/health" target="_blank" rel="noreferrer" className="hover:text-slate-300 transition-colors">
              API Status
            </a>
            <span className="text-slate-800">•</span>
            <span>REST v1.0</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
