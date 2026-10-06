import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  FileText,
  FolderArchive,
  Sparkles,
  BarChart3,
  Settings,
  Globe,
  Lock,
  Users,
  ChevronLeft,
  ExternalLink
} from 'lucide-react';

export const ProjectHeader = ({ project, isOwner, memberCount }) => {
  const isPublic = project.visibility === 'public';

  const navItems = [
    { label: 'Overview', to: `/project/${project._id}`, end: true, icon: FileText },
    { label: 'Notes', to: `/project/${project._id}/notes`, icon: FileText },
    { label: 'Files', to: `/project/${project._id}/files`, icon: FolderArchive },
    { label: 'AI Assistant', to: `/project/${project._id}/ai`, icon: Sparkles },
    { label: 'Analytics', to: `/project/${project._id}/analytics`, icon: BarChart3 },
    ...(isOwner ? [{ label: 'Settings', to: `/project/${project._id}/settings`, icon: Settings }] : [])
  ];

  return (
    <div className="border-b border-slate-800 bg-slate-900/60 backdrop-blur-md pt-6 pb-0 mb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Breadcrumb & Status */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <Link
              to="/dashboard"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Back to Dashboard"
            >
              <ChevronLeft className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  {project.name}
                </h1>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                    isPublic
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                >
                  {isPublic ? (
                    <>
                      <Globe className="w-3 h-3" /> Public
                    </>
                  ) : (
                    <>
                      <Lock className="w-3 h-3" /> Private
                    </>
                  )}
                </span>
                {isOwner && (
                  <span className="px-2 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-500/30 text-[11px] font-semibold">
                    Owner
                  </span>
                )}
              </div>
              {project.description && (
                <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl line-clamp-2">
                  {project.description}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700/60">
              <Users className="w-3.5 h-3.5 text-sky-400" />
              <span>{memberCount || (project.members?.length || 0) + 1} Contributors</span>
            </div>

            {isPublic && (
              <Link
                to={`/public/project/${project._id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-sky-400 bg-slate-800/80 hover:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700/60 transition-colors"
                title="View shareable public page"
              >
                <span>Public View</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            )}
          </div>
        </div>

        {/* Tab Navigation */}
        <nav className="flex space-x-1 sm:space-x-4 overflow-x-auto scrollbar-none border-t border-slate-800/80 pt-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-2 py-3 px-3 text-xs sm:text-sm font-medium border-b-2 transition-all duration-150 whitespace-nowrap ${
                    isActive
                      ? 'border-sky-400 text-sky-400'
                      : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>
    </div>
  );
};

export default ProjectHeader;
