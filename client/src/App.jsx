import React, { useEffect, useMemo, useState } from 'react';
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams
} from 'react-router-dom';
import { marked } from 'marked';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  ChevronLeft,
  Clock,
  ExternalLink,
  FileText,
  Filter,
  FolderKanban,
  FolderPlus,
  Globe,
  Image as ImageIcon,
  Lock,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  Users,
  Wand2
} from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { ToastProvider, useToast } from './context/ToastContext.jsx';
import Navbar from './components/layout/Navbar.jsx';
import ProjectHeader from './components/layout/ProjectHeader.jsx';
import ProtectedRoute from './components/layout/ProtectedRoute.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import NotFound from './pages/NotFound.jsx';
import Button from './components/common/Button.jsx';
import Input from './components/common/Input.jsx';
import Modal from './components/common/Modal.jsx';
import projectService from './services/projectService.js';
import notesService from './services/notesService.js';
import fileService from './services/fileService.js';
import analyticsService from './services/analyticsService.js';
import geminiService from './services/geminiService.js';

const PageShell = ({ children, onOpenNewProject }) => (
  <div className="min-h-screen bg-[#09090b] text-white">
    <Navbar onOpenNewProject={onOpenNewProject} />
    <div className="min-h-[calc(100vh-4rem)]">{children}</div>
  </div>
);

const App = () => (
  <AuthProvider>
    <ToastProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </ToastProvider>
  </AuthProvider>
);

const AppRoutes = () => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route
        path="/"
        element={
          <PageShell onOpenNewProject={isAuthenticated ? () => setShowCreateModal(true) : undefined}>
            <Landing />
            {isAuthenticated && (
              <CreateProjectModal
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                onCreated={() => setShowCreateModal(false)}
              />
            )}
          </PageShell>
        }
      />
      <Route path="/login" element={<PageShell><Login /></PageShell>} />
      <Route path="/register" element={<PageShell><Register /></PageShell>} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/project/:projectId/*"
        element={
          <ProtectedRoute>
            <ProjectWorkspace />
          </ProtectedRoute>
        }
      />
      <Route path="/public/project/:projectId" element={<PublicProjectPage />} />
      <Route path="*" element={<PageShell><NotFound /></PageShell>} />
    </Routes>
  );
};

const formatActionLabel = (action) => {
  const map = {
    PROJECT_CREATED: 'Project created',
    PROJECT_UPDATED: 'Settings updated',
    MEMBER_ADDED: 'Member joined',
    MEMBER_REMOVED: 'Member left',
    NOTE_CREATED: 'Note created',
    NOTE_UPDATED: 'Note updated',
    NOTE_DELETED: 'Note deleted',
    FILE_UPLOADED: 'File uploaded',
    FILE_DELETED: 'File deleted',
    AI_EXPLANATION: 'AI code explanation',
    DOCS_GENERATED: 'AI docs generated',
    README_GENERATED: 'AI README generated'
  };
  return map[action] || action;
};

const formatTimeAgo = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const now = new Date();
  const diffSec = Math.floor((now - date) / 1000);
  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
};

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [projects, setProjects] = useState([]);
  const [activities, setActivities] = useState([]);
  const [aiUsageCount, setAiUsageCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', visibility: 'private' });
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [projectsData, activityData] = await Promise.all([
        projectService.getProjects(),
        projectService.getDashboardActivity().catch(() => ({ activities: [], aiUsage: 0 }))
      ]);
      setProjects(projectsData || []);
      setActivities(activityData?.activities || []);
      setAiUsageCount(activityData?.aiUsage || 0);
    } catch (error) {
      showToast(error.message || 'Unable to load projects', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const stats = useMemo(() => ({
    totalProjects: projects.length,
    totalNotes: projects.reduce((sum, project) => sum + (project.notesCount || 0), 0),
    aiUsage: aiUsageCount,
    teamMembers: projects.reduce((sum, project) => sum + ((project.members?.length || 0) + 1), 0)
  }), [projects, aiUsageCount]);

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const q = searchQuery.toLowerCase().trim();
      const matchSearch = !q || project.name.toLowerCase().includes(q) || (project.description && project.description.toLowerCase().includes(q));

      if (!matchSearch) return false;

      const isOwner = project.owner?._id === user?._id || project.owner === user?._id;
      if (filterType === 'owned') return isOwner;
      if (filterType === 'shared') return !isOwner;
      if (filterType === 'public') return project.visibility === 'public';
      if (filterType === 'private') return project.visibility === 'private';
      return true;
    });
  }, [projects, searchQuery, filterType, user]);

  return (
    <PageShell onOpenNewProject={() => setShowCreateModal(true)}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome header & Quick action */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <p className="text-sm text-sky-400 font-medium">Welcome back</p>
            <h1 className="text-3xl font-bold text-white">{user?.name || 'Developer'}</h1>
          </div>
          <div className="flex items-center gap-3">
            {projects.length > 0 && (
              <Button
                onClick={() => navigate(`/project/${projects[0]._id}`)}
                variant="secondary"
                size="md"
              >
                Open Recent Project
              </Button>
            )}
            <Button
              onClick={() => setShowCreateModal(true)}
              variant="primary"
              size="md"
              leftIcon={<Plus className="w-4 h-4" />}
            >
              New Project
            </Button>
          </div>
        </div>

        {/* Real Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Projects', value: stats.totalProjects, icon: FolderKanban },
            { label: 'Total Notes', value: stats.totalNotes, icon: FileText },
            { label: 'AI Actions Taken', value: stats.aiUsage, icon: Sparkles },
            { label: 'Team Contributors', value: stats.teamMembers, icon: Users }
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-slate-400">{label}</span>
                <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-3xl font-bold text-white">{value}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[1.55fr_0.95fr] gap-6">
          {/* Projects Section */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-5">
                <h2 className="text-xl font-semibold text-white">Projects</h2>

                {/* Filter chips */}
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'owned', label: 'My Projects' },
                    { id: 'shared', label: 'Shared' },
                    { id: 'public', label: 'Public' },
                    { id: 'private', label: 'Private' }
                  ].map((filter) => (
                    <button
                      key={filter.id}
                      onClick={() => setFilterType(filter.id)}
                      className={`px-3 py-1.5 rounded-lg border transition-colors ${
                        filterType === filter.id
                          ? 'border-sky-500 bg-sky-500/15 text-sky-300 font-medium'
                          : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:text-white'
                      }`}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Search Bar */}
              <div className="relative mb-5">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search projects by name or description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-800 bg-slate-950/60 text-sm text-slate-200 placeholder-slate-500 outline-none focus:border-sky-500 transition-colors"
                />
              </div>

              {loading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, idx) => (
                    <div key={idx} className="h-16 rounded-xl bg-slate-800/70 animate-pulse" />
                  ))}
                </div>
              ) : filteredProjects.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-950/40 p-8 text-center">
                  <p className="text-base font-semibold text-white">
                    {searchQuery ? 'No matching projects found' : 'No projects yet'}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {searchQuery
                      ? 'Try clearing your search term or adjusting filters.'
                      : 'Create your first project workspace to collaborate with teammates and use AI tools.'}
                  </p>
                  {!searchQuery && (
                    <Button onClick={() => setShowCreateModal(true)} variant="primary" size="sm" className="mt-4">
                      Create Project
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredProjects.map((project) => (
                    <Link
                      key={project._id}
                      to={`/project/${project._id}`}
                      className="group block rounded-xl border border-slate-800 bg-slate-950/40 p-4 hover:border-sky-500/40 hover:bg-slate-950/80 transition-all"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-white truncate group-hover:text-sky-300 transition-colors">
                              {project.name}
                            </h3>
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] border border-slate-700 bg-slate-800 text-slate-300 shrink-0">
                              {project.visibility === 'public' ? <Globe className="w-2.5 h-2.5" /> : <Lock className="w-2.5 h-2.5" />}
                              {project.visibility}
                            </span>
                            {project.owner?._id === user?._id && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-500/20 font-medium shrink-0">
                                Owner
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-slate-400 line-clamp-1">
                            {project.description || 'No description provided.'}
                          </p>
                          <div className="mt-2.5 flex items-center gap-4 text-[11px] text-slate-500">
                            <span>{project.notesCount || 0} notes</span>
                            <span>•</span>
                            <span>{project.filesCount || 0} files</span>
                            <span>•</span>
                            <span>{(project.members?.length || 0) + 1} members</span>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-sky-400 group-hover:translate-x-1 transition-all" />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Real Recent Activity Feed */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 h-fit">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-semibold text-white">Recent Activity</h2>
              <Clock className="w-4 h-4 text-slate-400" />
            </div>

            {activities.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/40 p-6 text-center text-xs text-slate-400">
                No activity recorded yet. Actions taken across your projects will appear here in real time.
              </div>
            ) : (
              <div className="space-y-3">
                {activities.slice(0, 7).map((item) => (
                  <div
                    key={item._id}
                    className="flex gap-3 rounded-xl border border-slate-800/80 bg-slate-950/40 p-3 hover:border-slate-700 transition-colors"
                  >
                    <div className="mt-1.5 h-2 w-2 rounded-full bg-sky-400 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-slate-200 truncate">
                        {formatActionLabel(item.action)}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                        {item.user?.name || 'Teammate'} {item.project?.name ? `in ${item.project.name}` : ''}
                      </p>
                    </div>
                    <span className="text-[10px] text-slate-500 shrink-0 whitespace-nowrap self-start mt-0.5">
                      {formatTimeAgo(item.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <CreateProjectModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreated={async () => {
          setShowCreateModal(false);
          await loadDashboardData();
        }}
        initialForm={form}
        onChange={setForm}
      />
    </PageShell>
  );
};

const CreateProjectModal = ({ isOpen, onClose, onCreated, initialForm }) => {
  const [form, setForm] = useState(initialForm || { name: '', description: '', visibility: 'private' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    if (initialForm) setForm(initialForm);
  }, [initialForm]);

  const handleSubmit = async () => {
    if (!form.name?.trim()) {
      showToast('Project name is required', 'error');
      return;
    }

    try {
      setIsSubmitting(true);
      await projectService.createProject(form);
      showToast('Project created successfully', 'success');
      onCreated?.();
    } catch (error) {
      showToast(error.message || 'Unable to create project', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Project" subtitle="Start a new workspace">
      <div className="space-y-4">
        <Input
          label="Project Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="AI Collaboration Platform"
          required
        />
        <Input
          label="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Short overview of the project"
        />
        <div className="space-y-2">
          <label className="block text-xs font-medium text-slate-300">Visibility</label>
          <select
            value={form.visibility}
            onChange={(e) => setForm({ ...form, visibility: e.target.value })}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-sky-500 outline-none"
          >
            <option value="private">Private (Restricted to members)</option>
            <option value="public">Public (Shareable showcase URL)</option>
          </select>
        </div>
        <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={handleSubmit} isLoading={isSubmitting}>Create Project</Button>
        </div>
      </div>
    </Modal>
  );
};

const ProjectWorkspace = () => {
  const { projectId } = useParams();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [project, setProject] = useState(null);
  const [notes, setNotes] = useState([]);
  const [files, setFiles] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  // Notes state
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [editorNote, setEditorNote] = useState(null);
  const [newNote, setNewNote] = useState({ title: '', content: '# New Note\n\n' });
  const [noteSearch, setNoteSearch] = useState('');

  // Files state
  const [fileSearch, setFileSearch] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  // AI Assistant state
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiMode, setAiMode] = useState('explain');
  const [aiResponse, setAiResponse] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  // Settings & Members state
  const [memberEmail, setMemberEmail] = useState('');
  const [settingsForm, setSettingsForm] = useState({ name: '', description: '', visibility: 'private' });
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const refreshAll = async () => {
    try {
      setLoading(true);
      const projectData = await projectService.getProjectById(projectId);
      setProject(projectData.project);
      setSettingsForm({
        name: projectData.project.name,
        description: projectData.project.description || '',
        visibility: projectData.project.visibility || 'private'
      });

      const [notesData, filesData, analyticsData] = await Promise.all([
        notesService.getNotes(projectId),
        fileService.getFiles(projectId),
        analyticsService.getAnalytics(projectId)
      ]);

      setNotes(notesData || []);
      setFiles(filesData || []);
      setAnalytics(analyticsData?.data || analyticsData || {});
    } catch (error) {
      showToast(error.message || 'Unable to load project workspace', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshAll();
  }, [projectId]);

  const saveNote = async () => {
    if (!newNote.title.trim()) {
      showToast('Please add a note title', 'error');
      return;
    }

    try {
      if (editorNote) {
        await notesService.updateNote(editorNote._id, {
          title: newNote.title,
          content: newNote.content
        });
        showToast('Note updated successfully', 'success');
      } else {
        await notesService.createNote(projectId, {
          title: newNote.title,
          content: newNote.content
        });
        showToast('Note created successfully', 'success');
      }
      setNoteModalOpen(false);
      setEditorNote(null);
      setNewNote({ title: '', content: '# New Note\n\n' });
      await refreshAll();
    } catch (error) {
      showToast(error.message || 'Unable to save note', 'error');
    }
  };

  const deleteNote = async (noteId) => {
    try {
      await notesService.deleteNote(noteId);
      showToast('Note deleted successfully', 'success');
      await refreshAll();
    } catch (error) {
      showToast(error.message || 'Unable to delete note', 'error');
    }
  };

  const uploadFile = async (event) => {
    const selected = event.target.files?.[0];
    if (!selected) return;

    try {
      setIsUploading(true);
      await fileService.uploadFile(projectId, selected);
      showToast('File uploaded successfully', 'success');
      event.target.value = '';
      await refreshAll();
    } catch (error) {
      showToast(error.message || 'Upload failed', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const deleteFileRecord = async (fileId) => {
    try {
      await fileService.deleteFile(projectId, fileId);
      showToast('File deleted successfully', 'success');
      await refreshAll();
    } catch (error) {
      showToast(error.message || 'Unable to delete file', 'error');
    }
  };

  const runAi = async () => {
    if (!aiPrompt.trim()) {
      showToast('Please enter content for the AI action', 'error');
      return;
    }

    try {
      setAiLoading(true);
      let result = '';
      if (aiMode === 'explain') {
        result = await geminiService.explain(aiPrompt, projectId);
      } else if (aiMode === 'docs') {
        result = await geminiService.generateDocs(aiPrompt, projectId);
      } else if (aiMode === 'readme') {
        result = await geminiService.generateReadme({
          title: project?.name || 'Project',
          description: project?.description || '',
          overview: aiPrompt
        }, projectId);
      }
      setAiResponse(result);
      await refreshAll();
    } catch (error) {
      showToast(error.message || 'AI request failed', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  const saveProjectSettings = async () => {
    if (!project || !project.owner) return;
    try {
      await projectService.updateProject(projectId, settingsForm);
      showToast('Project settings updated', 'success');
      await refreshAll();
    } catch (error) {
      showToast(error.message || 'Unable to update project', 'error');
    }
  };

  const handleDeleteProject = async () => {
    try {
      setIsDeleting(true);
      await projectService.deleteProject(projectId);
      showToast('Project deleted successfully', 'success');
      navigate('/dashboard');
    } catch (error) {
      showToast(error.message || 'Unable to delete project', 'error');
    } finally {
      setIsDeleting(false);
      setDeleteConfirmOpen(false);
    }
  };

  const addMember = async () => {
    if (!memberEmail.trim()) {
      showToast('Please provide an email address', 'error');
      return;
    }

    try {
      await projectService.addMember(projectId, memberEmail.trim());
      setMemberEmail('');
      showToast('Member added successfully', 'success');
      await refreshAll();
    } catch (error) {
      showToast(error.message || 'Unable to add member', 'error');
    }
  };

  const removeMember = async (memberId) => {
    try {
      await projectService.removeMember(projectId, memberId);
      showToast('Member removed', 'success');
      await refreshAll();
    } catch (error) {
      showToast(error.message || 'Unable to remove member', 'error');
    }
  };

  if (loading || !project) {
    return <div className="max-w-7xl mx-auto px-4 py-20 text-center text-slate-400">Loading workspace...</div>;
  }

  const activeTab = location.pathname.endsWith('/analytics')
    ? 'analytics'
    : location.pathname.endsWith('/ai')
    ? 'ai'
    : location.pathname.endsWith('/files')
    ? 'files'
    : location.pathname.endsWith('/notes')
    ? 'notes'
    : location.pathname.endsWith('/settings')
    ? 'settings'
    : 'overview';

  const isOwner = project?.owner?._id === user?._id || project?.owner === user?._id;

  const filteredNotes = notes.filter((n) => {
    const q = noteSearch.toLowerCase().trim();
    if (!q) return true;
    return n.title.toLowerCase().includes(q) || (n.content && n.content.toLowerCase().includes(q));
  });

  const filteredFiles = files.filter((f) => {
    const q = fileSearch.toLowerCase().trim();
    if (!q) return true;
    return f.originalName.toLowerCase().includes(q) || (f.mimeType && f.mimeType.toLowerCase().includes(q));
  });

  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      <Navbar />
      <ProjectHeader project={project} isOwner={isOwner} memberCount={(project.members?.length || 0) + 1} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 xl:grid-cols-[1.3fr_0.7fr] gap-6">
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
                <h2 className="text-xl font-semibold text-white mb-3">Project Overview</h2>
                <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
                  {project.description || 'No project description added yet.'}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
                  <StatCard icon={FileText} label="Notes" value={notes.length} />
                  <StatCard icon={Upload} label="Files" value={files.length} />
                  <StatCard icon={Users} label="Collaborators" value={(project.members?.length || 0) + 1} />
                </div>
              </div>

              {/* Quick Jump */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
                <h3 className="text-base font-semibold text-white mb-4">Quick Actions</h3>
                <div className="flex flex-wrap gap-3">
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<FileText className="w-4 h-4" />}
                    onClick={() => {
                      setEditorNote(null);
                      setNewNote({ title: '', content: '# New Note\n\n' });
                      setNoteModalOpen(true);
                    }}
                  >
                    Create Note
                  </Button>
                  <label className="inline-flex items-center gap-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    Upload File
                    <input type="file" className="hidden" onChange={uploadFile} />
                  </label>
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<Wand2 className="w-4 h-4" />}
                    onClick={() => navigate(`/project/${projectId}/ai`)}
                  >
                    AI Assistant
                  </Button>
                </div>
              </div>
            </div>

            {/* Team Members List */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 h-fit">
              <h3 className="text-lg font-semibold text-white mb-4">Team Members</h3>
              <div className="space-y-3">
                {[project.owner, ...(project.members || [])].filter(Boolean).map((member) => (
                  <div
                    key={member._id}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/40 px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={member.avatar || `https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(member.email || 'user')}`}
                        alt={member.name}
                        className="w-9 h-9 rounded-full border border-slate-700 bg-slate-800 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-white truncate">{member.name}</p>
                        <p className="text-[11px] text-slate-400 truncate">{member.email}</p>
                      </div>
                    </div>
                    {member._id === project.owner?._id && (
                      <span className="text-[10px] px-2 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-500/30 font-medium shrink-0">
                        Owner
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* NOTES TAB */}
        {activeTab === 'notes' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-white">Markdown Notes</h2>
                <p className="text-xs text-slate-400 mt-0.5">Project documentation with real-time markdown preview</p>
              </div>
              <Button
                onClick={() => {
                  setEditorNote(null);
                  setNewNote({ title: '', content: '# New Note\n\n' });
                  setNoteModalOpen(true);
                }}
                variant="primary"
                leftIcon={<Plus className="w-4 h-4" />}
              >
                Create Note
              </Button>
            </div>

            {/* Note search */}
            {notes.length > 0 && (
              <div className="relative max-w-md">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search notes by title or content..."
                  value={noteSearch}
                  onChange={(e) => setNoteSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-800 bg-slate-950/60 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-sky-500"
                />
              </div>
            )}

            {filteredNotes.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-950/40 p-10 text-center">
                <p className="text-base font-semibold text-white">
                  {noteSearch ? 'No notes matched your search' : 'No notes yet'}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  {noteSearch ? 'Try a different search keyword.' : 'Write engineering notes, meeting docs, or architecture specs.'}
                </p>
                {!noteSearch && (
                  <Button
                    onClick={() => {
                      setEditorNote(null);
                      setNewNote({ title: '', content: '# New Note\n\n' });
                      setNoteModalOpen(true);
                    }}
                    variant="primary"
                    size="sm"
                    className="mt-4"
                  >
                    Create First Note
                  </Button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filteredNotes.map((note) => (
                  <div key={note._id} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="text-base font-semibold text-white truncate">{note.title}</h3>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            By {note.author?.name || 'Teammate'} • {new Date(note.updatedAt || note.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <button
                            className="text-xs text-sky-400 hover:text-sky-300 transition-colors"
                            onClick={() => {
                              setEditorNote(note);
                              setNewNote({ title: note.title, content: note.content || '' });
                              setNoteModalOpen(true);
                            }}
                          >
                            Edit
                          </button>
                          <button
                            className="text-xs text-rose-400 hover:text-rose-300 transition-colors p-1"
                            onClick={() => deleteNote(note._id)}
                            title="Delete note"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <div
                        className="markdown-body mt-4 max-h-56 overflow-auto text-xs text-slate-300 p-3 rounded-xl bg-slate-950/40 border border-slate-800/80"
                        dangerouslySetInnerHTML={{ __html: marked.parse(note.content || '*No content.*') }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* FILES TAB */}
        {activeTab === 'files' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-white">Project Files</h2>
                <p className="text-xs text-slate-400 mt-0.5">Upload code snippets, JSON specs, PDFs, and screenshots</p>
              </div>
              <label className="inline-flex items-center gap-2 rounded-lg bg-sky-500 hover:bg-sky-400 px-4 py-2 text-xs font-semibold text-slate-950 cursor-pointer transition-colors shadow-sm shadow-sky-500/20">
                <Upload className="w-4 h-4" />
                {isUploading ? 'Uploading...' : 'Upload File'}
                <input type="file" className="hidden" onChange={uploadFile} disabled={isUploading} />
              </label>
            </div>

            {/* File search */}
            {files.length > 0 && (
              <div className="relative max-w-md">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search files by name..."
                  value={fileSearch}
                  onChange={(e) => setFileSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-800 bg-slate-950/60 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-sky-500"
                />
              </div>
            )}

            {filteredFiles.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-950/40 p-10 text-center">
                <p className="text-base font-semibold text-white">
                  {fileSearch ? 'No files matched your search' : 'No files uploaded'}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Upload code files, configurations, diagrams, or documentation up to 10MB.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredFiles.map((file) => {
                  const isImage = file.mimeType?.startsWith('image/');
                  const previewUrl = file.filePath || `/uploads/${file.fileName}`;

                  return (
                    <div key={file._id} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 flex flex-col justify-between">
                      <div>
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-slate-200 min-w-0">
                            {isImage ? <ImageIcon className="w-4 h-4 text-sky-400 shrink-0" /> : <FolderPlus className="w-4 h-4 text-indigo-400 shrink-0" />}
                            <span className="text-xs font-semibold truncate">{file.originalName}</span>
                          </div>
                          <button
                            className="text-rose-400 hover:text-rose-300 p-1 shrink-0 transition-colors"
                            onClick={() => deleteFileRecord(file._id)}
                            title="Delete file"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {isImage && (
                          <img
                            src={previewUrl}
                            alt={file.originalName}
                            className="w-full h-36 object-cover rounded-xl border border-slate-800 mb-3"
                          />
                        )}

                        <div className="text-[11px] text-slate-400 space-y-0.5">
                          <p>Type: <span className="text-slate-300">{file.mimeType || 'unknown'}</span></p>
                          <p>Size: <span className="text-slate-300">{(file.size / 1024).toFixed(1)} KB</span></p>
                          <p>Uploaded by: <span className="text-slate-300">{file.uploadedBy?.name || 'Teammate'}</span></p>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center gap-3">
                        <a
                          href={previewUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-sky-400 hover:text-sky-300 transition-colors"
                        >
                          Preview
                        </a>
                        <a
                          href={fileService.getDownloadUrl(file._id)}
                          className="text-xs text-slate-300 hover:text-white transition-colors"
                        >
                          Download
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* AI ASSISTANT TAB */}
        {activeTab === 'ai' && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white">AI Developer Assistant</h2>
              <p className="text-xs text-slate-400 mt-1">Powered by Google Gemini — explain code, generate technical docs, and build README files.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[0.32fr_1fr] gap-6">
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-2">
                    Action Mode
                  </label>
                  <div className="space-y-2">
                    {[
                      { id: 'explain', label: 'Explain Code & Logic', desc: 'Understand unfamiliar code or algorithms' },
                      { id: 'docs', label: 'Generate Tech Docs', desc: 'Extract functions, parameters, and architecture' },
                      { id: 'readme', label: 'Generate README.md', desc: 'Create a production-grade README for the repo' }
                    ].map((mode) => (
                      <button
                        key={mode.id}
                        className={`w-full text-left rounded-xl border p-3 transition-colors ${
                          aiMode === mode.id
                            ? 'border-sky-500 bg-sky-500/10 text-sky-300'
                            : 'border-slate-800 bg-slate-950/40 text-slate-300 hover:border-slate-700'
                        }`}
                        onClick={() => setAiMode(mode.id)}
                      >
                        <p className="text-xs font-semibold">{mode.label}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{mode.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4 text-xs text-slate-300 space-y-1">
                  <p className="font-semibold text-white">Current Workspace</p>
                  <p className="text-sky-400 font-medium">{project.name}</p>
                  <p className="text-slate-400 text-[11px] line-clamp-2">{project.description || 'No description'}</p>
                </div>
              </div>

              <div className="space-y-4">
                <textarea
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  rows={9}
                  placeholder={
                    aiMode === 'explain'
                      ? 'Paste any code snippet, API handler, or markdown note to analyze...'
                      : aiMode === 'docs'
                      ? 'Paste source functions or components to generate technical documentation...'
                      : 'Provide project details, feature highlights, and technology stack for README generation...'
                  }
                  className="w-full rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-xs font-mono text-slate-100 placeholder:text-slate-500 outline-none focus:border-sky-500 leading-relaxed"
                />

                <div className="flex justify-end">
                  <Button
                    variant="primary"
                    onClick={runAi}
                    isLoading={aiLoading}
                    leftIcon={<Wand2 className="w-4 h-4" />}
                  >
                    Run AI Assistant
                  </Button>
                </div>

                {aiResponse && (
                  <div className="space-y-2 mt-4">
                    <p className="text-xs font-semibold text-slate-300">Generated Output</p>
                    <div
                      className="markdown-body rounded-xl border border-slate-800 bg-slate-950/70 p-5 text-xs text-slate-200 max-h-[500px] overflow-auto"
                      dangerouslySetInnerHTML={{ __html: marked.parse(aiResponse) }}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ANALYTICS TAB */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white">Project Analytics</h2>
                <p className="text-xs text-slate-400 mt-0.5">Real-time database metrics for this workspace</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <StatCard icon={BarChart3} label="Total Actions Logged" value={analytics?.totalActivity || 0} />
              <StatCard icon={FileText} label="Notes Created" value={analytics?.notesCreated || notes.length} />
              <StatCard icon={Upload} label="Files Uploaded" value={analytics?.filesUploaded || files.length} />
              <StatCard icon={Users} label="Total Contributors" value={analytics?.teamMembers || (project.members?.length || 0) + 1} />
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
              <h3 className="text-base font-semibold text-white mb-4">Activity Timeline</h3>
              {(!analytics?.activity || analytics.activity.length === 0) ? (
                <div className="rounded-xl border border-dashed border-slate-800 p-8 text-center text-xs text-slate-400">
                  No activity recorded for this project yet.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {analytics.activity.map((item) => (
                    <div
                      key={item._id || item.action}
                      className="flex items-center justify-between gap-4 rounded-xl border border-slate-800/80 bg-slate-950/40 p-3 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="h-2 w-2 rounded-full bg-sky-400 shrink-0" />
                        <span className="text-slate-200 font-medium">{formatActionLabel(item.action)}</span>
                        {item.user?.name && (
                          <span className="text-slate-400">by {item.user.name}</span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-500 shrink-0">
                        {new Date(item.createdAt).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* SETTINGS TAB */}
        {activeTab === 'settings' && (
          <div className="grid grid-cols-1 xl:grid-cols-[1fr_0.8fr] gap-6">
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
                <h2 className="text-xl font-semibold text-white mb-4">General Settings</h2>
                <div className="space-y-4">
                  <Input
                    label="Project Name"
                    value={settingsForm.name}
                    onChange={(e) => setSettingsForm({ ...settingsForm, name: e.target.value })}
                  />
                  <Input
                    label="Description"
                    value={settingsForm.description}
                    onChange={(e) => setSettingsForm({ ...settingsForm, description: e.target.value })}
                  />
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-slate-300">Visibility</label>
                    <select
                      value={settingsForm.visibility}
                      onChange={(e) => setSettingsForm({ ...settingsForm, visibility: e.target.value })}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-sky-500 outline-none"
                    >
                      <option value="private">Private (Restricted to members)</option>
                      <option value="public">Public (Anyone with URL can view)</option>
                    </select>
                  </div>
                  <Button variant="primary" onClick={saveProjectSettings}>
                    Save Changes
                  </Button>
                </div>
              </div>

              {/* Danger Zone: Delete Project (Owner Only) */}
              {isOwner && (
                <div className="rounded-2xl border border-rose-900/50 bg-rose-950/20 p-6">
                  <div className="flex items-center gap-2 text-rose-400 mb-2">
                    <AlertTriangle className="w-5 h-5" />
                    <h3 className="text-base font-semibold">Danger Zone</h3>
                  </div>
                  <p className="text-xs text-rose-300/80 mb-4">
                    Deleting this project will permanently remove all associated notes, uploaded files, and activity history. This action cannot be undone.
                  </p>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setDeleteConfirmOpen(true)}
                    leftIcon={<Trash2 className="w-4 h-4" />}
                  >
                    Delete Project
                  </Button>
                </div>
              )}
            </div>

            {/* Team Members */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 h-fit">
              <h3 className="text-lg font-semibold text-white mb-4">Manage Team Members</h3>
              <div className="space-y-3 mb-5">
                {[project.owner, ...(project.members || [])].filter(Boolean).map((member) => (
                  <div
                    key={member._id}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/40 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{member.name}</p>
                      <p className="text-[11px] text-slate-400 truncate">{member.email}</p>
                    </div>
                    {member._id === project.owner?._id ? (
                      <span className="text-[10px] px-2 py-0.5 rounded bg-sky-500/10 text-sky-400 font-medium">Owner</span>
                    ) : isOwner ? (
                      <button
                        onClick={() => removeMember(member._id)}
                        className="text-rose-400 hover:text-rose-300 text-xs px-2 py-1 transition-colors"
                      >
                        Remove
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>

              {isOwner && (
                <div className="space-y-2 pt-4 border-t border-slate-800">
                  <p className="text-xs font-medium text-slate-300">Invite Collaborator</p>
                  <div className="flex gap-2">
                    <Input
                      placeholder="teammate@example.com"
                      value={memberEmail}
                      onChange={(e) => setMemberEmail(e.target.value)}
                      className="flex-1"
                    />
                    <Button variant="primary" onClick={addMember}>Add</Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Note Editor Modal */}
      <Modal
        isOpen={noteModalOpen}
        onClose={() => {
          setNoteModalOpen(false);
          setEditorNote(null);
          setNewNote({ title: '', content: '# New Note\n\n' });
        }}
        title={editorNote ? 'Edit Note' : 'Create Note'}
        maxWidth="max-w-2xl"
      >
        <div className="space-y-4">
          <Input
            label="Title"
            value={newNote.title}
            onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
            placeholder="Architecture Design"
            required
          />
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Markdown Content</label>
            <textarea
              rows={12}
              value={newNote.content}
              onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950/60 p-3 text-xs font-mono text-slate-100 focus:border-sky-500 outline-none leading-relaxed"
              placeholder="# Write documentation in markdown..."
            />
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
            <p className="text-xs font-semibold text-slate-300 mb-2">Live Preview</p>
            <div
              className="markdown-body max-h-40 overflow-auto text-xs text-slate-200"
              dangerouslySetInnerHTML={{ __html: marked.parse(newNote.content || '*Start typing to preview...*') }}
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
            <Button
              variant="secondary"
              onClick={() => {
                setNoteModalOpen(false);
                setEditorNote(null);
                setNewNote({ title: '', content: '# New Note\n\n' });
              }}
            >
              Cancel
            </Button>
            <Button variant="primary" onClick={saveNote}>
              {editorNote ? 'Update Note' : 'Save Note'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Project Confirmation Modal */}
      <Modal
        isOpen={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        title="Delete Project Confirmation"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-300 leading-relaxed">
            Are you sure you want to permanently delete <strong className="text-white">{project.name}</strong>?
            All associated notes, uploaded files, and contribution records will be permanently removed.
          </p>
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
            <Button variant="secondary" onClick={() => setDeleteConfirmOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleDeleteProject}
              isLoading={isDeleting}
              leftIcon={<Trash2 className="w-4 h-4" />}
            >
              Confirm Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value }) => (
  <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-4">
    <div className="flex items-center justify-between">
      <span className="text-xs font-medium text-slate-400">{label}</span>
      <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400">
        <Icon className="w-4 h-4" />
      </div>
    </div>
    <div className="mt-3 text-2xl font-bold text-white">{value}</div>
  </div>
);

const PublicProjectPage = () => {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProject = async () => {
      try {
        const response = await fetch(`/api/projects/public/${projectId}`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Project unavailable');
        setProject(data.data.project);
        setNotes(data.data.notes || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    loadProject();
  }, [projectId]);

  if (loading) {
    return <div className="min-h-screen grid place-items-center text-slate-400">Loading public project...</div>;
  }

  if (!project) {
    return (
      <div className="min-h-screen grid place-items-center text-center p-4">
        <div>
          <p className="text-lg font-semibold text-white">Project Unavailable</p>
          <p className="text-xs text-slate-400 mt-1">This project is either private or does not exist.</p>
          <Link to="/" className="inline-block mt-4 text-xs text-sky-400 hover:text-sky-300">
            Back to CollabSphere
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-xl">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <p className="text-xs text-sky-400 font-semibold uppercase tracking-wider">Public Showcase</p>
              <h1 className="text-3xl font-extrabold text-white mt-1">{project.name}</h1>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <Globe className="w-3.5 h-3.5" /> Public
            </span>
          </div>

          <p className="text-slate-300 text-sm leading-relaxed">{project.description || 'No project description provided.'}</p>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard icon={Users} label="Contributors" value={(project.members?.length || 0) + 1} />
            <StatCard icon={FileText} label="Public Notes" value={notes.length} />
            <StatCard icon={Sparkles} label="Project Owner" value={project.owner?.name || 'Owner'} />
          </div>

          {/* Public Documentation Section */}
          {notes.length > 0 && (
            <div className="mt-10 pt-8 border-t border-slate-800">
              <h2 className="text-lg font-bold text-white mb-4">Public Documentation & Notes</h2>
              <div className="space-y-4">
                {notes.map((note) => (
                  <div key={note._id} className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5">
                    <h3 className="text-base font-semibold text-white">{note.title}</h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      By {note.author?.name || 'Author'} • {new Date(note.updatedAt || note.createdAt).toLocaleDateString()}
                    </p>
                    <div
                      className="markdown-body mt-3 text-xs text-slate-200"
                      dangerouslySetInnerHTML={{ __html: marked.parse(note.content || '*No content.*') }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-slate-800 flex justify-between items-center text-xs">
            <Link to="/" className="text-slate-400 hover:text-white transition-colors">
              ← Powered by CollabSphere
            </Link>
            <Link to="/login" className="text-sky-400 hover:text-sky-300 font-medium">
              Sign In to Collaborate
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
