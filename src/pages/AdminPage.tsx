import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  Clock,
  Compass,
  Copy,
  Edit3,
  ExternalLink,
  FlaskConical,
  Home,
  Inbox,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Palette,
  Plus,
  Settings,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { BrandMark } from '../components/BrandMark';
import { SafeImage } from '../components/SafeImage';
import { SEOHead } from '../components/SEOHead';
import { AdminAuthGate } from '../components/admin/AdminAuthGate';
import { ProjectEditorModal } from '../components/admin/ProjectEditorModal';
import {
  AboutManager,
  ExperienceManager,
  HomepageControl,
  LabManager,
  MessagesInbox,
  NavigationSettingsPanel,
  NowManager,
  SiteSettingsPanel,
  SkillsManager,
} from '../components/admin/AdminSections';
import { formatShortDate } from '../utils/portfolio';
import type {
  ActivityLog,
  ContactMessage,
  ExperienceItem,
  HomepageSettings,
  LabExperiment,
  NavigationItem,
  NowEntry,
  ProfileData,
  Project,
  SiteSettings,
  SkillItem,
} from '../types/portfolio';

type AdminTab =
  | 'dashboard'
  | 'projects'
  | 'lab'
  | 'skills'
  | 'experience'
  | 'about'
  | 'now'
  | 'messages'
  | 'homepage'
  | 'navigation'
  | 'appearance'
  | 'settings';

interface AdminOverviewData {
  projects: Project[];
  experiments: LabExperiment[];
  skills: SkillItem[];
  experience: ExperienceItem[];
  profile: ProfileData;
  nowEntries: NowEntry[];
  homepage: HomepageSettings;
  navigation: NavigationItem[];
  messages: ContactMessage[];
  siteSettings: SiteSettings;
  activity: ActivityLog[];
}

export const AdminPage: React.FC = () => {
  const { adminToken, setAdminToken, refreshPublicData } = usePortfolio();
  const [authChecked, setAuthChecked] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [envPasscodeConfigured, setEnvPasscodeConfigured] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminUser, setAdminUser] = useState<{ email: string; name: string } | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [editingProject, setEditingProject] = useState<Project | null | undefined>(undefined);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const apiFetch = useCallback(
    async (url: string, opts: RequestInit = {}) => {
      const headers: Record<string, string> = {
        'X-Requested-With': 'StudioCMS',
        ...(opts.headers as Record<string, string>),
      };
      if (!(opts.body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
      }
      if (adminToken) {
        headers.Authorization = `Bearer ${adminToken}`;
      }
      const res = await fetch(url, { ...opts, headers });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.error || 'Request failed.');
      }
      return json;
    },
    [adminToken]
  );

  const loadOverview = useCallback(async () => {
    const data = (await apiFetch('/api/admin/overview')) as AdminOverviewData;
    setOverview(data);
    await refreshPublicData();
  }, [apiFetch, refreshPublicData]);

  useEffect(() => {
    let active = true;
    const headers: Record<string, string> = {};
    if (adminToken) headers.Authorization = `Bearer ${adminToken}`;

    fetch('/api/auth/status', { headers })
      .then((r) => r.json())
      .then((status) => {
        if (!active) return;
        setNeedsSetup(Boolean(status.needsSetup));
        setEnvPasscodeConfigured(Boolean(status.envPasscodeConfigured));
        setAuthenticated(Boolean(status.authenticated));
        setAdminUser(status.admin || null);
        setAuthChecked(true);
      })
      .catch(() => {
        if (active) setAuthChecked(true);
      });

    return () => {
      active = false;
    };
  }, [adminToken]);

  useEffect(() => {
    if (authenticated) {
      loadOverview().catch(() => {});
    }
  }, [authenticated, loadOverview]);

  const handleUploadFile = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await apiFetch('/api/admin/upload', {
      method: 'POST',
      body: formData,
    });
    return res.url;
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setAdminToken(null);
    setAuthenticated(false);
    setOverview(null);
  };

  const handleSaveProject = async (payload: Partial<Project>, id?: number) => {
    if (id) {
      await apiFetch(`/api/admin/projects/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
    } else {
      await apiFetch('/api/admin/projects', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    await loadOverview();
  };

  const handleDuplicateProject = async (id: number) => {
    await apiFetch(`/api/admin/projects/${id}/duplicate`, { method: 'POST' });
    await loadOverview();
  };

  const handleDeleteProject = async (id: number) => {
    await apiFetch(`/api/admin/projects/${id}`, { method: 'DELETE' });
    await loadOverview();
  };

  const handleReorderProject = async (idx: number, dir: -1 | 1) => {
    if (!overview) return;
    const list = [...overview.projects];
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    const [moved] = list.splice(idx, 1);
    list.splice(target, 0, moved);
    await apiFetch('/api/admin/projects/reorder', {
      method: 'POST',
      body: JSON.stringify({ orderedIds: list.map((p) => p.id) }),
    });
    await loadOverview();
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#11110F] text-[#F4F1EA] flex items-center justify-center text-sm">
        Checking studio session...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <>
        <SEOHead
          title="Studio Admin | Abdulfatah Usman"
          description="Authenticated portfolio content management system."
          path="/admin"
        />
        <AdminAuthGate
          needsSetup={needsSetup}
          envPasscodeConfigured={envPasscodeConfigured}
          onAuthenticated={(token, admin) => {
            setAdminToken(token);
            setAdminUser(admin);
            setAuthenticated(true);
            setNeedsSetup(false);
          }}
        />
      </>
    );
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ComponentType<any>; badge?: number }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'projects', label: 'Projects', icon: Briefcase },
    { id: 'lab', label: 'Lab', icon: FlaskConical },
    { id: 'skills', label: 'Skills', icon: Layers },
    { id: 'experience', label: 'Experience', icon: Clock },
    { id: 'about', label: 'About', icon: User },
    { id: 'now', label: 'Now', icon: Compass },
    {
      id: 'messages',
      label: 'Messages',
      icon: Inbox,
      badge: overview?.messages.filter((m) => !m.read).length || undefined,
    },
    { id: 'homepage', label: 'Homepage', icon: Home },
    { id: 'navigation', label: 'Navigation', icon: Compass },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const publishedCount = overview?.projects.filter((p) => p.status === 'published').length || 0;
  const draftCount = overview?.projects.filter((p) => p.status === 'draft').length || 0;

  return (
    <>
      <SEOHead
        title="Studio CMS Dashboard | Abdulfatah Usman"
        description="Portfolio content management system."
        path="/admin"
      />

      <div className="min-h-screen bg-[#11110F] text-[#F4F1EA] flex">
        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#141412] border-r border-[#F4F1EA]/10 flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="p-5 space-y-6 overflow-y-auto">
            <div className="flex items-center justify-between">
              <Link to="/" className="inline-flex items-center gap-2.5">
                <BrandMark className="text-2xl text-[#F4F1EA]" />
                <span className="text-xs font-semibold tracking-[0.16em] uppercase text-[#A8A298]">
                  Studio CMS
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden p-1.5 text-[#A8A298]"
                aria-label="Close admin sidebar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {overview?.profile && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-[#181815] border border-[#F4F1EA]/10">
                <div className="w-10 h-10 rounded-full overflow-hidden shrink-0">
                  <SafeImage
                    src={overview.profile.profile_image}
                    alt={overview.profile.name}
                    containerClassName="w-full h-full"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">{adminUser?.name || overview.profile.name}</p>
                  <p className="text-[11px] text-[#A8A298] truncate">Administrator</p>
                </div>
              </div>
            )}

            <nav aria-label="CMS sections" className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full min-h-[40px] px-3.5 rounded-lg flex items-center justify-between text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[#B85C38]/20 text-[#F4F1EA] border border-[#B85C38]/40'
                        : 'text-[#A8A298] hover:text-[#F4F1EA] hover:bg-white/[0.04]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${active ? 'text-[#B85C38]' : ''}`} aria-hidden="true" />
                      <span>{item.label}</span>
                    </span>
                    {item.badge ? (
                      <span className="font-mono-ui text-[11px] text-[#B85C38]">{item.badge}</span>
                    ) : null}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-4 border-t border-[#F4F1EA]/10 space-y-2">
            <Link
              to="/"
              className="w-full min-h-[38px] px-3 rounded-lg border border-[#F4F1EA]/12 hover:border-[#B85C38] text-xs flex items-center justify-center gap-2 text-[#A8A298] hover:text-[#F4F1EA]"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              <span>View Portfolio</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full min-h-[38px] px-3 rounded-lg text-xs flex items-center justify-center gap-2 text-[#A8A298] hover:text-[#E57353]"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex-1 min-w-0 flex flex-col">
          <header className="h-16 px-4 sm:px-8 border-b border-[#F4F1EA]/10 flex items-center justify-between gap-4 bg-[#11110F]">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open admin sidebar"
                className="lg:hidden p-2 rounded-lg border border-[#F4F1EA]/15"
              >
                <Menu className="w-4 h-4" />
              </button>
              <h1 className="font-editorial text-2xl font-semibold capitalize">{activeTab}</h1>
            </div>

            <button
              type="button"
              onClick={() => setEditingProject(null)}
              className="min-h-[38px] px-4 py-2 rounded-lg bg-[#B85C38] hover:bg-[#a04d2c] text-xs font-medium text-[#F4F1EA] inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>New Project</span>
            </button>
          </header>

          <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">
            {!overview ? (
              <div className="py-12 text-sm text-[#A8A298]">Loading CMS overview...</div>
            ) : (
              <>
                {/* DASHBOARD */}
                {activeTab === 'dashboard' && (
                  <div className="space-y-8">
                    <div>
                      <p className="text-xs text-[#A8A298]">
                        Welcome back, {overview.profile.name}. Manage your entire studio without editing code.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                      {[
                        { label: 'Total Projects', value: overview.projects.length },
                        { label: 'Published', value: publishedCount },
                        { label: 'Drafts', value: draftCount },
                        { label: 'Lab Experiments', value: overview.experiments.length },
                        { label: 'Messages', value: overview.messages.length },
                      ].map((kpi) => (
                        <div
                          key={kpi.label}
                          className="p-5 rounded-2xl bg-[#181815] border border-[#F4F1EA]/12 space-y-2"
                        >
                          <p className="font-editorial text-3xl font-semibold tabular-nums">
                            {kpi.value}
                          </p>
                          <p className="text-xs text-[#A8A298]">{kpi.label}</p>
                        </div>
                      ))}
                    </div>

                    {/* Quick Actions */}
                    <div className="p-6 rounded-2xl bg-[#181815] border border-[#F4F1EA]/12 space-y-4">
                      <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B85C38]">
                        Quick Actions
                      </h2>
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => setEditingProject(null)}
                          className="min-h-[40px] px-4 py-2 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 hover:border-[#B85C38] text-xs font-medium inline-flex items-center gap-2"
                        >
                          <Plus className="w-3.5 h-3.5 text-[#B85C38]" />
                          <span>New Project</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('lab')}
                          className="min-h-[40px] px-4 py-2 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 hover:border-[#B85C38] text-xs font-medium inline-flex items-center gap-2"
                        >
                          <Plus className="w-3.5 h-3.5 text-[#B85C38]" />
                          <span>New Experiment</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('homepage')}
                          className="min-h-[40px] px-4 py-2 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 hover:border-[#B85C38] text-xs font-medium"
                        >
                          Edit Homepage
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('about')}
                          className="min-h-[40px] px-4 py-2 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 hover:border-[#B85C38] text-xs font-medium"
                        >
                          Edit About &amp; Upload CV
                        </button>
                      </div>
                    </div>

                    {/* Recent Activity */}
                    <div className="p-6 rounded-2xl bg-[#181815] border border-[#F4F1EA]/12 space-y-4">
                      <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B85C38]">
                        Recent Activity
                      </h2>
                      <div className="divide-y divide-[#F4F1EA]/10">
                        {overview.activity.slice(0, 8).map((act) => (
                          <div
                            key={act.id}
                            className="py-3 flex items-center justify-between gap-4 text-xs"
                          >
                            <div>
                              <span className="font-medium text-[#F4F1EA]">{act.action}</span>
                              <span className="text-[#A8A298]"> · {act.target}</span>
                            </div>
                            <span className="text-[#A8A298] shrink-0 font-mono-ui">
                              {formatShortDate(act.created_at)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* PROJECTS */}
                {activeTab === 'projects' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-[#A8A298]">
                        Create, edit, publish, duplicate, preview, or reorder case studies.
                      </p>
                      <button
                        type="button"
                        onClick={() => setEditingProject(null)}
                        className="min-h-[38px] px-4 rounded-lg bg-[#B85C38] text-xs font-medium inline-flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Project</span>
                      </button>
                    </div>

                    <div className="space-y-3">
                      {overview.projects.map((p, idx) => (
                        <div
                          key={p.id}
                          className="p-4 rounded-2xl bg-[#181815] border border-[#F4F1EA]/12 flex flex-col md:flex-row md:items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-4 min-w-0">
                            <div className="w-20 h-14 rounded-lg overflow-hidden shrink-0 bg-[#11110F]">
                              <SafeImage
                                src={p.cover_image}
                                alt={p.title}
                                containerClassName="w-full h-full"
                              />
                            </div>
                            <div className="min-w-0 space-y-1">
                              <div className="flex items-center gap-2 text-xs text-[#A8A298]">
                                <span className="font-mono-ui text-[#B85C38]">{p.number}</span>
                                <span>·</span>
                                <span>{p.category}</span>
                                <span>·</span>
                                <span
                                  className={
                                    p.status === 'published' ? 'text-[#F4F1EA]' : 'text-[#A8A298]'
                                  }
                                >
                                  {p.status === 'published' ? 'Published' : 'Draft'}
                                </span>
                                {p.featured && <span className="text-[#B85C38]">· Featured</span>}
                              </div>
                              <h3 className="font-editorial text-xl font-semibold truncate">
                                {p.title}
                              </h3>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleReorderProject(idx, -1)}
                              aria-label={`Move ${p.title} up`}
                              className="p-2 rounded-lg border border-[#F4F1EA]/15 hover:border-[#B85C38]"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleReorderProject(idx, 1)}
                              aria-label={`Move ${p.title} down`}
                              className="p-2 rounded-lg border border-[#F4F1EA]/15 hover:border-[#B85C38]"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <Link
                              to={`/work/${p.slug}`}
                              className="px-3 py-1.5 rounded-lg border border-[#F4F1EA]/15 hover:border-[#B85C38] text-xs inline-flex items-center gap-1"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>Preview</span>
                            </Link>
                            <button
                              type="button"
                              onClick={() => setEditingProject(p)}
                              className="px-3 py-1.5 rounded-lg border border-[#F4F1EA]/15 hover:border-[#B85C38] text-xs inline-flex items-center gap-1"
                            >
                              <Edit3 className="w-3 h-3 text-[#B85C38]" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDuplicateProject(p.id)}
                              aria-label={`Duplicate ${p.title}`}
                              className="p-2 rounded-lg border border-[#F4F1EA]/15 hover:border-[#B85C38]"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProject(p.id)}
                              aria-label={`Delete ${p.title}`}
                              className="p-2 rounded-lg border border-[#F4F1EA]/15 text-[#E57353]"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'lab' && (
                  <LabManager
                    experiments={overview.experiments}
                    onRefresh={loadOverview}
                    apiFetch={apiFetch}
                    onUpload={handleUploadFile}
                  />
                )}

                {activeTab === 'skills' && (
                  <SkillsManager
                    skills={overview.skills}
                    onRefresh={loadOverview}
                    apiFetch={apiFetch}
                  />
                )}

                {activeTab === 'experience' && (
                  <ExperienceManager
                    experience={overview.experience}
                    onRefresh={loadOverview}
                    apiFetch={apiFetch}
                  />
                )}

                {activeTab === 'about' && (
                  <AboutManager
                    profile={overview.profile}
                    onRefresh={loadOverview}
                    apiFetch={apiFetch}
                    onUpload={handleUploadFile}
                  />
                )}

                {activeTab === 'now' && (
                  <NowManager
                    entries={overview.nowEntries}
                    onRefresh={loadOverview}
                    apiFetch={apiFetch}
                  />
                )}

                {activeTab === 'messages' && (
                  <MessagesInbox
                    messages={overview.messages}
                    onRefresh={loadOverview}
                    apiFetch={apiFetch}
                  />
                )}

                {activeTab === 'homepage' && (
                  <HomepageControl
                    homepage={overview.homepage}
                    onRefresh={loadOverview}
                    apiFetch={apiFetch}
                    onUpload={handleUploadFile}
                  />
                )}

                {activeTab === 'navigation' && (
                  <NavigationSettingsPanel
                    navigation={overview.navigation}
                    onRefresh={loadOverview}
                    apiFetch={apiFetch}
                  />
                )}

                {activeTab === 'appearance' && (
                  <SiteSettingsPanel
                    siteSettings={overview.siteSettings}
                    mode="appearance"
                    onRefresh={loadOverview}
                    apiFetch={apiFetch}
                  />
                )}

                {activeTab === 'settings' && (
                  <SiteSettingsPanel
                    siteSettings={overview.siteSettings}
                    mode="settings"
                    onRefresh={loadOverview}
                    apiFetch={apiFetch}
                  />
                )}
              </>
            )}
          </main>
        </div>
      </div>

      {editingProject !== undefined && (
        <ProjectEditorModal
          project={editingProject}
          onClose={() => setEditingProject(undefined)}
          onSave={handleSaveProject}
          onUploadFile={handleUploadFile}
        />
      )}
    </>
  );
};
