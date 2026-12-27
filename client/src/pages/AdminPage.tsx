import { useState, useEffect, useCallback, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  LogOut,
  RefreshCw,
  Trash2,
  Save,
  Mail,
  Phone,
  Users,
  Inbox,
  CheckCircle2,
  CalendarClock,
  Lock,
} from 'lucide-react';
import KlyvantaLogo from '../components/KlyvantaLogo';
import {
  adminLogin,
  fetchAdminStats,
  fetchAdminConsultations,
  updateConsultation,
  deleteConsultation,
  fetchAdminNewsletter,
} from '../lib/api';
import type { AdminStats, ConsultationRecord } from '../types';

const STATUS_BADGES: Record<ConsultationRecord['status'], string> = {
  new: 'bg-amber-100 text-amber-800 border-amber-200',
  contacted: 'bg-sky-100 text-sky-800 border-sky-200',
  scheduled: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  closed: 'bg-slate-100 text-slate-600 border-slate-200',
};

const STORAGE_KEY = 'klyvanta_admin_token';

export default function AdminPage() {
  const [token, setToken] = useState<string>(() => localStorage.getItem(STORAGE_KEY) || '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<'consultations' | 'newsletter'>('consultations');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [consultations, setConsultations] = useState<ConsultationRecord[]>([]);
  const [subscribers, setSubscribers] = useState<Array<{ id: number; email: string; createdAt: string }>>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [editStatus, setEditStatus] = useState<ConsultationRecord['status']>('new');
  const [editNotes, setEditNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Admin Desk | Klyvanta';
    const meta = document.querySelector('meta[name="robots"]');
    const prevContent = meta?.getAttribute('content') || 'index, follow';
    meta?.setAttribute('content', 'noindex, nofollow');
    return () => {
      document.title = prevTitle;
      meta?.setAttribute('content', prevContent);
    };
  }, []);

  const loadDashboard = useCallback(
    async (activeToken: string, filter: string) => {
      if (!activeToken) return;
      setLoading(true);
      try {
        const [sRes, cRes, nRes] = await Promise.all([
          fetchAdminStats(activeToken),
          fetchAdminConsultations(activeToken, filter),
          fetchAdminNewsletter(activeToken),
        ]);
        setStats(sRes.stats);
        setConsultations(cRes.consultations);
        setSubscribers(nRes.subscribers);
      } catch (err) {
        if (err instanceof Error && /expired|auth/i.test(err.message)) {
          localStorage.removeItem(STORAGE_KEY);
          setToken('');
        }
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (token) loadDashboard(token, statusFilter);
  }, [token, statusFilter, loadDashboard]);

  const selected = consultations.find((c) => c.id === selectedId) || null;

  useEffect(() => {
    if (selected) {
      setEditStatus(selected.status);
      setEditNotes(selected.adminNotes || '');
      setSaveMsg('');
    }
  }, [selected]);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setAuthError('');
    setLoggingIn(true);
    try {
      const res = await adminLogin(email, password);
      localStorage.setItem(STORAGE_KEY, res.token);
      setToken(res.token);
      setPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoggingIn(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem(STORAGE_KEY);
    setToken('');
    setSelectedId(null);
  }

  async function handleSaveUpdate() {
    if (!selected || !token) return;
    setSaveMsg('');
    await updateConsultation(token, selected.id, {
      status: editStatus,
      adminNotes: editNotes,
    });
    setSaveMsg('Saved');
    await loadDashboard(token, statusFilter);
  }

  async function handleDelete(id: number) {
    if (!token) return;
    if (!window.confirm('Delete this consultation inquiry permanently?')) return;
    await deleteConsultation(token, id);
    if (selectedId === id) setSelectedId(null);
    await loadDashboard(token, statusFilter);
  }

  if (!token) {
    return (
      <div className="min-h-screen bg-[#071324] flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md rounded-xl bg-[#FDFCF9] border border-[#E5DFD3] p-8 shadow-2xl">
          <div className="flex justify-center mb-6">
            <KlyvantaLogo variant="dark" />
          </div>
          <div className="text-center mb-6">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#A67F28]">
              <Lock className="w-3.5 h-3.5" /> Staff Portal
            </span>
            <h1 className="font-serif text-3xl font-semibold text-[#0B1D35] mt-1">
              Inquiry Management Desk
            </h1>
            <p className="text-xs text-[#647080] mt-1.5">
              Sign in with your authorized administrator credentials.
            </p>
          </div>

          {authError && (
            <div className="mb-4 rounded-md bg-rose-50 border border-rose-200 text-rose-700 text-xs px-3.5 py-2.5">
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#1D314B] mb-1">Admin Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter admin email"
                className="w-full rounded-md border border-[#D8D1C2] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#C9A24B]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1D314B] mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-md border border-[#D8D1C2] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#C9A24B]"
              />
            </div>
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-2.5 rounded-md bg-[#0B1D35] hover:bg-[#132C4F] text-white text-sm font-semibold transition-colors disabled:opacity-60"
            >
              {loggingIn ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#546070] hover:text-[#0B1D35]"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#141E2D]">
      <header className="bg-[#0B1D35] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to="/">
              <KlyvantaLogo variant="light" />
            </Link>
            <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full text-[0.65rem] font-semibold uppercase tracking-wider bg-[#C9A24B]/20 text-[#DFC06E] border border-[#C9A24B]/40">
              Admin Desk
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => loadDashboard(token, statusFilter)}
              className="p-2 rounded-md hover:bg-white/10 text-white/80 hover:text-white transition-colors"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs text-white/80 hover:text-[#DFC06E]"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Website
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md border border-white/20 text-xs font-medium hover:bg-white/10 shrink-0"
              aria-label="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5 sm:space-y-6">
        {/* KPI Row */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {[
              { label: 'Total Inquiries', value: stats.total, icon: Inbox },
              { label: 'New', value: stats.new, icon: Mail },
              { label: 'Scheduled', value: stats.scheduled, icon: CalendarClock },
              { label: 'Closed', value: stats.closed, icon: CheckCircle2 },
              { label: 'Subscribers', value: stats.subscribers, icon: Users },
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-xl bg-white border border-[#E5DFD3] p-4 shadow-sm">
                <div className="flex items-center justify-between text-[#7D8794]">
                  <span className="text-xs font-medium">{kpi.label}</span>
                  <kpi.icon className="w-4 h-4 text-[#C9A24B]" />
                </div>
                <p className="font-serif text-3xl font-semibold text-[#0B1D35] mt-1">{kpi.value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5DFD3] pb-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab('consultations')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                tab === 'consultations'
                  ? 'bg-[#0B1D35] text-white'
                  : 'bg-white border border-[#E5DFD3] text-[#394658]'
              }`}
            >
              Consultations ({consultations.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('newsletter')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                tab === 'newsletter'
                  ? 'bg-[#0B1D35] text-white'
                  : 'bg-white border border-[#E5DFD3] text-[#394658]'
              }`}
            >
              Newsletter ({subscribers.length})
            </button>
          </div>

          {tab === 'consultations' && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-md bg-white border border-[#E5DFD3] px-3 py-1.5 text-sm"
            >
              <option value="all">All Statuses</option>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="scheduled">Scheduled</option>
              <option value="closed">Closed</option>
            </select>
          )}
        </div>

        {tab === 'consultations' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* List */}
            <div className="lg:col-span-7 space-y-3">
              {consultations.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#D8D1C2] bg-white p-10 text-center text-sm text-[#647080]">
                  No consultation inquiries yet. Bookings submitted from the main site will appear
                  here automatically.
                </div>
              ) : (
                consultations.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(c.id);
                      if (window.innerWidth < 1024) {
                        setTimeout(() => {
                          document.getElementById('admin-detail-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }, 60);
                      }
                    }}
                    className={`w-full text-left rounded-xl border bg-white p-4 transition-all ${
                      selectedId === c.id
                        ? 'border-[#C9A24B] ring-2 ring-[#C9A24B]/15 shadow-sm'
                        : 'border-[#E5DFD3] hover:border-[#C9A24B]/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-sm text-[#0B1D35]">{c.fullName}</p>
                        <p className="text-xs text-[#647080] mt-0.5">
                          {c.referenceCode} · {c.entityType}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[0.68rem] font-semibold uppercase border ${
                          STATUS_BADGES[c.status]
                        }`}
                      >
                        {c.status}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-[#1D314B] mt-2">
                      {c.serviceCategory}
                      {c.serviceName ? ` — ${c.serviceName}` : ''}
                    </p>
                    <p className="text-xs text-[#546070] mt-1 line-clamp-2">{c.message}</p>
                  </button>
                ))
              )}
            </div>

            {/* Detail Drawer */}
            <div id="admin-detail-panel" className="lg:col-span-5 scroll-mt-4">
              {selected ? (
                <div className="rounded-xl bg-white border border-[#E5DFD3] p-5 sm:p-6 shadow-sm space-y-4 lg:sticky lg:top-6">
                  <div className="flex items-start justify-between gap-3 border-b border-[#F0EAE0] pb-4">
                    <div>
                      <p className="text-xs font-mono text-[#A67F28] font-semibold">
                        {selected.referenceCode}
                      </p>
                      <h2 className="font-serif text-2xl font-semibold text-[#0B1D35] mt-0.5">
                        {selected.fullName}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(selected.id)}
                      className="p-2 rounded-md text-rose-600 hover:bg-rose-50"
                      title="Delete inquiry"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-2 text-xs text-[#394658]">
                    <a href={`tel:${selected.phone}`} className="inline-flex items-center gap-2 hover:text-[#A67F28]">
                      <Phone className="w-3.5 h-3.5 text-[#C9A24B]" /> {selected.phone}
                    </a>
                    <a href={`mailto:${selected.email}`} className="inline-flex items-center gap-2 hover:text-[#A67F28]">
                      <Mail className="w-3.5 h-3.5 text-[#C9A24B]" /> {selected.email}
                    </a>
                    <p><strong>Entity:</strong> {selected.entityType}</p>
                    <p><strong>Area:</strong> {selected.serviceCategory}</p>
                    {selected.serviceName && <p><strong>Service:</strong> {selected.serviceName}</p>}
                    <p><strong>Mode:</strong> {selected.preferredMode}</p>
                    {selected.preferredDate && <p><strong>Preferred Date:</strong> {selected.preferredDate}</p>}
                  </div>

                  <div className="rounded-lg bg-[#FAF8F4] border border-[#E5DFD3] p-3.5 text-sm text-[#2A3748] leading-relaxed">
                    {selected.message}
                  </div>

                  <div className="space-y-3 pt-2 border-t border-[#F0EAE0]">
                    <div>
                      <label className="block text-xs font-semibold text-[#1D314B] mb-1">Status</label>
                      <select
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value as ConsultationRecord['status'])}
                        className="w-full rounded-md border border-[#D8D1C2] px-3 py-2 text-sm bg-white"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="scheduled">Scheduled</option>
                        <option value="closed">Closed</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1D314B] mb-1">Internal Notes</label>
                      <textarea
                        rows={3}
                        value={editNotes}
                        onChange={(e) => setEditNotes(e.target.value)}
                        placeholder="Call summary, follow-up date, or assigned advocate..."
                        className="w-full rounded-md border border-[#D8D1C2] px-3 py-2 text-sm bg-white"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-[#165E3A] font-medium">{saveMsg}</span>
                      <button
                        type="button"
                        onClick={handleSaveUpdate}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#0B1D35] text-white text-sm font-medium hover:bg-[#132C4F]"
                      >
                        <Save className="w-4 h-4 text-[#DFC06E]" /> Save Changes
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-[#D8D1C2] bg-white p-10 text-center text-sm text-[#647080]">
                  Select an inquiry from the list to view full details, update status, and record notes.
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-[#E5DFD3] bg-white overflow-x-auto">
            {subscribers.length === 0 ? (
              <div className="p-10 text-center text-sm text-[#647080]">No newsletter subscribers yet.</div>
            ) : (
              <table className="w-full min-w-[480px] text-sm text-left">
                <thead className="bg-[#FAF8F4] border-b border-[#E5DFD3] text-xs uppercase tracking-wider text-[#546070]">
                  <tr>
                    <th className="px-5 py-3">#</th>
                    <th className="px-5 py-3">Email</th>
                    <th className="px-5 py-3">Subscribed At</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EAE0]">
                  {subscribers.map((s) => (
                    <tr key={s.id}>
                      <td className="px-5 py-3 text-[#7D8794]">{s.id}</td>
                      <td className="px-5 py-3 font-medium text-[#0B1D35]">{s.email}</td>
                      <td className="px-5 py-3 text-[#647080]">{s.createdAt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
