'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { invalidateBrandCache } from '@/hooks/useSiteBrand';

/* ══════════════════════════════════════════
   TYPES
══════════════════════════════════════════ */
type OrderStatus = 'pending' | 'completed' | 'failed' | 'refunded';
type Tab = 'orders' | 'settings' | 'database' | 'password';

interface Order {
  id: string; playerId: string; diamonds: number; packageId: string;
  priceUsd: number; currency: string; amountPaid: number | null;
  fullName: string | null; email: string | null; phone: string | null;
  country: string | null; cardLast4: string | null; cardType: string | null;
  status: OrderStatus; notes: string | null; ipAddress: string | null;
  createdAt: string; updatedAt: string;
}
interface OrdersResponse { orders: Order[]; total: number; page: number; pages: number; }
interface TelegramAccount { botToken: string; chatId: string; label: string; }
interface SiteSettings {
  fbPixelId: string; siteName: string; logoUrl: string;
  logoEmoji: string; copyrightText: string;
  telegramAccounts: TelegramAccount[];
  resendApiKey?: string; emailFrom?: string; stripeSecretKey?: string;
  facebookUrl?: string; instagramUrl?: string;
  whatsapp?: string; phone?: string; email?: string;
  address?: string; workingHours?: string;
}
type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

/* ══════════════════════════════════════════
   CONSTANTS
══════════════════════════════════════════ */
const STATUS_LABELS: Record<OrderStatus, { label: string; color: string; bg: string; dot: string }> = {
  pending:   { label: 'Pending',   color: 'text-yellow-400', bg: 'bg-yellow-400/10 border-yellow-400/30', dot: 'bg-yellow-400' },
  completed: { label: 'Completed', color: 'text-green-400',  bg: 'bg-green-400/10 border-green-400/30',  dot: 'bg-green-400' },
  failed:    { label: 'Failed',    color: 'text-red-400',    bg: 'bg-red-400/10 border-red-400/30',      dot: 'bg-red-400' },
  refunded:  { label: 'Refunded',  color: 'text-blue-400',   bg: 'bg-blue-400/10 border-blue-400/30',    dot: 'bg-blue-400' },
};
const MAX_ACCOUNTS = 5;

/* ══════════════════════════════════════════
   HELPERS
══════════════════════════════════════════ */
function StatusBadge({ status }: { status: OrderStatus }) {
  const s = STATUS_LABELS[status] || STATUS_LABELS.pending;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${s.bg} ${s.color}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}
function formatDate(d: string) {
  return new Date(d).toLocaleString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}
function Row({ label, value, mono }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 text-sm">
      <span className="text-[#A8A298] shrink-0">{label}</span>
      <span className={`text-[#E8E4DE] text-right ${mono ? 'font-mono text-xs' : ''}`}>{value}</span>
    </div>
  );
}
const TG_ICON = (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#229ED9">
    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
  </svg>
);

/* ══════════════════════════════════════════
   MAIN PAGE — protected by middleware JWT
══════════════════════════════════════════ */
export default function DashboardPage() {
  const [tab, setTab] = useState<Tab>('orders');

  /* ── orders state ── */
  const [data, setData]               = useState<OrdersResponse | null>(null);
  const [loading, setLoading]         = useState(false);
  const [page, setPage]               = useState(1);
  const [search, setSearch]           = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [patchStatus, setPatchStatus] = useState<OrderStatus>('completed');
  const [patchNote, setPatchNote]     = useState('');
  const [patchLoading, setPatchLoading] = useState(false);
  const [patchMsg, setPatchMsg]       = useState('');
  const [stats, setStats]             = useState({ total: 0, completed: 0, pending: 0, failed: 0, revenue: 0 });

  /* ── settings state ── */
  const [settings, setSettings] = useState<SiteSettings>({
    fbPixelId: '', siteName: 'FF Diamond', logoUrl: '',
    logoEmoji: '💎', copyrightText: '',
    telegramAccounts: [{ botToken: '', chatId: '', label: 'Main Account' }],
    resendApiKey: '', emailFrom: '', stripeSecretKey: '',
    facebookUrl: '', instagramUrl: '',
    whatsapp: '', phone: '', email: '', address: '', workingHours: '',
  });
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);

  /* ── change password state ── */
  const [pwdCurrent, setPwdCurrent]   = useState('');
  const [pwdNew, setPwdNew]           = useState('');
  const [pwdConfirm, setPwdConfirm]   = useState('');
  const [pwdMsg, setPwdMsg]           = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [pwdLoading, setPwdLoading]   = useState(false);

  /* ── database state ── */
  interface DbTable { table_name: string; total_size: string; row_count: string; }
  interface DbInfo {
    host: string; maskedUrl: string; dbSize: string; ordersCount: number; settingsCount: number;
    tables: DbTable[];
    plan: { storage: string; compute: string; connections: string; price: string };
  }
  const [dbInfo, setDbInfo]               = useState<DbInfo | null>(null);
  const [dbLoading, setDbLoading]         = useState(false);
  const [dbError, setDbError]             = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteMsg, setDeleteMsg]         = useState<{ type: 'ok'|'err'; text: string }|null>(null);
  const [showDangerZone, setShowDangerZone] = useState(false);

  /* ── database url change state ── */
  const [newDbUrl, setNewDbUrl]           = useState('');
  const [dbUrlSaving, setDbUrlSaving]     = useState(false);
  const [dbUrlMsg, setDbUrlMsg]           = useState<{ type: 'ok'|'err'; text: string }|null>(null);
  const [showDbUrl, setShowDbUrl]         = useState(false);

  /* ── Logout ── */
  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/login';
  };

  /* ══════════════════════════════════════
     ORDERS (no pwd param — JWT via cookie)
  ══════════════════════════════════════ */
  const fetchOrders = useCallback(async (p = page, s = search, sf = statusFilter) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(p), limit: '20' });
      if (s)  params.set('search', s);
      if (sf) params.set('status', sf);
      const res = await fetch(`/api/orders?${params}`);
      if (res.status === 401) { window.location.href = '/login'; return; }
      setData(await res.json());
    } finally { setLoading(false); }
  }, [page, search, statusFilter]);

  const fetchStats = useCallback(async () => {
    try {
      const [all, comp, pend, fail] = await Promise.all([
        fetch('/api/orders?limit=1000').then(r => r.json()),
        fetch('/api/orders?limit=1000&status=completed').then(r => r.json()),
        fetch('/api/orders?limit=1000&status=pending').then(r => r.json()),
        fetch('/api/orders?limit=1000&status=failed').then(r => r.json()),
      ]);
      const revenue = (comp.orders as Order[]).reduce((sum: number, o: Order) => sum + (o.amountPaid || o.priceUsd || 0), 0);
      setStats({ total: all.total, completed: comp.total, pending: pend.total, failed: fail.total, revenue });
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    fetchOrders(page, search, statusFilter);
    fetchStats();
  }, [page, search, statusFilter, fetchOrders, fetchStats]);

  const handleSearch = () => { setPage(1); setSearch(searchInput); };

  const openOrder = (o: Order) => {
    setSelectedOrder(o); setPatchStatus(o.status); setPatchNote(o.notes || ''); setPatchMsg('');
  };

  const handlePatch = async () => {
    if (!selectedOrder) return;
    setPatchLoading(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: selectedOrder.id, status: patchStatus, notes: patchNote }),
      });
      const json = await res.json();
      if (json.success) {
        setPatchMsg('✅ Updated successfully');
        setSelectedOrder({ ...selectedOrder, status: patchStatus, notes: patchNote });
        fetchOrders(page, search, statusFilter);
        fetchStats();
      } else { setPatchMsg('❌ Something went wrong'); }
    } finally { setPatchLoading(false); }
  };

  /* ══════════════════════════════════════
     SETTINGS
  ══════════════════════════════════════ */
  const loadSettings = useCallback(async () => {
    setSettingsLoading(true);
    try {
      const res = await fetch('/api/settings');
      setSettings(await res.json());
    } catch { /* ignore */ }
    finally { setSettingsLoading(false); }
  }, []);

  useEffect(() => { if (tab === 'settings') loadSettings(); }, [tab, loadSettings]);

  /* ── Database info loader ── */
  const loadDbInfo = useCallback(async () => {
    setDbLoading(true); setDbError('');
    try {
      const res = await fetch('/api/admin/database');
      const json = await res.json();
      if (json.success) setDbInfo(json);
      else setDbError(json.error || 'Failed to load DB info');
    } catch { setDbError('Connection error'); }
    finally { setDbLoading(false); }
  }, []);
  useEffect(() => { if (tab === 'database') loadDbInfo(); }, [tab, loadDbInfo]);

  const handleSaveDbUrl = async () => {
    if (!newDbUrl.trim()) { setDbUrlMsg({ type: 'err', text: 'أدخل رابط قاعدة البيانات' }); return; }
    setDbUrlSaving(true); setDbUrlMsg(null);
    try {
      const res  = await fetch('/api/admin/database', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ databaseUrl: newDbUrl.trim() }) });
      const json = await res.json();
      if (json.success) { setDbUrlMsg({ type: 'ok', text: '✅ ' + json.message }); setNewDbUrl(''); }
      else               setDbUrlMsg({ type: 'err', text: '❌ ' + json.error });
    } catch { setDbUrlMsg({ type: 'err', text: '❌ خطأ في الاتصال' }); }
    finally { setDbUrlSaving(false); }
  };

  const handleDeleteOrders = async () => {
    if (deleteConfirm !== 'DELETE ALL ORDERS') { setDeleteMsg({ type: 'err', text: '❌ نص التأكيد غير صحيح' }); return; }
    setDeleteLoading(true); setDeleteMsg(null);
    try {
      const res  = await fetch('/api/admin/database', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ confirm: deleteConfirm }) });
      const json = await res.json();
      if (json.success) {
        setDeleteMsg({ type: 'ok', text: '✅ تم حذف جميع الطلبات بنجاح' });
        setDeleteConfirm(''); loadDbInfo(); fetchStats();
      } else setDeleteMsg({ type: 'err', text: '❌ ' + json.error });
    } catch { setDeleteMsg({ type: 'err', text: '❌ Connection error' }); }
    finally { setDeleteLoading(false); }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 500 * 1024) { alert('Image is too large — max 500 KB'); return; }
    const reader = new FileReader();
    reader.onload = ev => setSettings(s => ({ ...s, logoUrl: ev.target?.result as string }));
    reader.readAsDataURL(file);
  };

  const handleSaveSettings = async () => {
    setSaveStatus('saving');
    try {
      const res  = await fetch('/api/settings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(settings) });
      const data = await res.json();
      if (data.success) invalidateBrandCache();
      setSaveStatus(data.success ? 'saved' : 'error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch { setSaveStatus('error'); setTimeout(() => setSaveStatus('idle'), 3000); }
  };

  const updateAccount = (i: number, key: keyof TelegramAccount, val: string) =>
    setSettings(s => ({ ...s, telegramAccounts: s.telegramAccounts.map((a, idx) => idx === i ? { ...a, [key]: val } : a) }));
  const addAccount = () => {
    if (settings.telegramAccounts.length >= MAX_ACCOUNTS) return;
    setSettings(s => ({ ...s, telegramAccounts: [...s.telegramAccounts, { botToken: '', chatId: '', label: `Account ${s.telegramAccounts.length + 1}` }] }));
  };
  const removeAccount = (i: number) => {
    if (settings.telegramAccounts.length <= 1) return;
    setSettings(s => ({ ...s, telegramAccounts: s.telegramAccounts.filter((_, idx) => idx !== i) }));
  };

  const inputCls = 'w-full bg-[#1A1A1F] border border-[#1F1F24] rounded-xl px-4 py-3 text-[#E8E4DE] placeholder-[#A8A298]/50 focus:outline-none focus:border-[#F5A623]/50 focus:ring-1 focus:ring-[#F5A623]/20 transition-all text-sm';
  const monoInput = `${inputCls} font-mono`;

  /* ── change password handler ── */
  const handleChangePassword = async () => {
    setPwdMsg(null);
    if (!pwdCurrent || !pwdNew || !pwdConfirm) { setPwdMsg({ type: 'err', text: 'جميع الحقول مطلوبة' }); return; }
    if (pwdNew !== pwdConfirm) { setPwdMsg({ type: 'err', text: 'كلمة المرور الجديدة وتأكيدها غير متطابقتين' }); return; }
    if (pwdNew.length < 6) { setPwdMsg({ type: 'err', text: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' }); return; }
    setPwdLoading(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: pwdCurrent, newPassword: pwdNew }),
      });
      const json = await res.json();
      if (json.success) {
        setPwdMsg({ type: 'ok', text: '✅ تم تغيير كلمة المرور بنجاح' });
        setPwdCurrent(''); setPwdNew(''); setPwdConfirm('');
      } else {
        setPwdMsg({ type: 'err', text: json.error || 'حدث خطأ ما' });
      }
    } catch { setPwdMsg({ type: 'err', text: 'حدث خطأ في الاتصال' }); }
    finally { setPwdLoading(false); }
  };

  /* ══════════════════════════════════════
     RENDER
  ══════════════════════════════════════ */
  return (
    <div className="min-h-screen bg-[#0A0A0B]">

      {/* ── Navbar ── */}
      <header className="sticky top-0 z-40 bg-[#0A0A0B]/95 backdrop-blur border-b border-[#1F1F24] px-4 md:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#F5A623] to-[#FF6B2B] flex items-center justify-center text-lg">📊</div>
          <span className="font-bold text-[#E8E4DE]">Dashboard</span>
          <span className="text-[#A8A298]/60 text-xs hidden sm:inline">FF Diamond</span>
        </div>
        <div className="flex items-center gap-1 bg-[#111114] border border-[#1F1F24] rounded-xl p-1">
          <button onClick={() => setTab('orders')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${tab === 'orders' ? 'bg-[#F5A623] text-[#0A0A0B]' : 'text-[#A8A298] hover:text-[#E8E4DE]'}`}>
            📋 Orders
          </button>
          <button onClick={() => setTab('settings')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${tab === 'settings' ? 'bg-[#F5A623] text-[#0A0A0B]' : 'text-[#A8A298] hover:text-[#E8E4DE]'}`}>
            ⚙️ Settings
          </button>
          <button onClick={() => setTab('database')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${tab === 'database' ? 'bg-[#F5A623] text-[#0A0A0B]' : 'text-[#A8A298] hover:text-[#E8E4DE]'}`}>
            🗄️ Database
          </button>
          <button onClick={() => setTab('password')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${tab === 'password' ? 'bg-[#F5A623] text-[#0A0A0B]' : 'text-[#A8A298] hover:text-[#E8E4DE]'}`}>
            🔑 Password
          </button>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/" className="text-xs text-[#A8A298] hover:text-[#F5A623] transition-colors hidden sm:block">← Back to site</Link>
          <a
            href="/project-source.zip"
            download
            title="تحميل كود المشروع"
            className="text-xs text-[#A8A298] hover:text-[#F5A623] transition-colors border border-[#1F1F24] rounded-lg px-3 py-1.5 hidden sm:flex items-center gap-1.5"
          >
            ⬇️ Download
          </a>
          <button onClick={handleLogout}
            className="text-xs text-[#A8A298] hover:text-red-400 transition-colors border border-[#1F1F24] rounded-lg px-3 py-1.5">
            Sign Out
          </button>
        </div>
      </header>

      {/* ══════ TAB: ORDERS ══════ */}
      {tab === 'orders' && (
        <div className="px-4 md:px-8 py-8 max-w-7xl mx-auto">
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Total Orders',  value: stats.total,                    icon: '📋', color: '#F5A623' },
              { label: 'Completed',     value: stats.completed,                icon: '✅', color: '#22c55e' },
              { label: 'Pending',       value: stats.pending,                  icon: '⏳', color: '#eab308' },
              { label: 'Revenue (USD)', value: `$${stats.revenue.toFixed(2)}`, icon: '💰', color: '#3b82f6' },
            ].map((s, i) => (
              <div key={i} className="bg-[#111114] border border-[#1F1F24] rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-2xl">{s.icon}</span>
                  <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: s.color }} />
                </div>
                <div className="text-2xl font-bold text-[#E8E4DE]">{s.value}</div>
                <div className="text-xs text-[#A8A298] mt-1">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className="bg-[#111114] border border-[#1F1F24] rounded-2xl p-4 mb-6">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 flex gap-2">
                <input type="text" value={searchInput} onChange={e => setSearchInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  placeholder="Search by ID, name, email, phone..."
                  className={`${inputCls} flex-1`} />
                <button onClick={handleSearch}
                  className="px-4 py-2 rounded-xl bg-[#F5A623]/20 border border-[#F5A623]/30 text-[#F5A623] text-sm font-medium hover:bg-[#F5A623]/30 transition-all">
                  Search
                </button>
              </div>
              <div className="flex gap-2 flex-wrap">
                {['', 'pending', 'completed', 'failed', 'refunded'].map(sf => (
                  <button key={sf} onClick={() => { setPage(1); setStatusFilter(sf); }}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all border ${statusFilter === sf ? 'bg-[#F5A623] text-[#0A0A0B] border-[#F5A623]' : 'bg-[#1A1A1F] text-[#A8A298] border-[#1F1F24] hover:border-[#F5A623]/40'}`}>
                    {sf === '' ? 'All' : sf.charAt(0).toUpperCase() + sf.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="bg-[#111114] border border-[#1F1F24] rounded-2xl overflow-hidden mb-6">
            <div className="px-6 py-4 border-b border-[#1F1F24] flex items-center justify-between">
              <h2 className="font-bold text-[#E8E4DE] flex items-center gap-2">
                Orders {data && <span className="text-xs text-[#A8A298] font-normal">({data.total} total)</span>}
              </h2>
              <button onClick={() => fetchOrders(page, search, statusFilter)}
                className="text-xs text-[#A8A298] hover:text-[#F5A623] transition-colors">🔄 Refresh</button>
            </div>
            {loading ? (
              <div className="flex items-center justify-center py-20"><div className="text-[#F5A623] text-4xl animate-pulse">💎</div></div>
            ) : !data?.orders?.length ? (
              <div className="text-center py-20 text-[#A8A298]"><div className="text-4xl mb-3">📭</div><p>No orders found</p></div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#1F1F24] text-[#A8A298] text-xs">
                      {['Order ID','Player ID','Package','Customer','Phone','Country','Price','Status','Date',''].map(h => (
                        <th key={h} className="text-left px-4 py-3 font-medium whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.orders.map(order => (
                      <tr key={order.id} className="border-b border-[#1F1F24]/50 hover:bg-[#1A1A1F]/50 transition-colors cursor-pointer" onClick={() => openOrder(order)}>
                        <td className="px-4 py-3 font-mono text-xs text-[#A8A298] whitespace-nowrap">{order.id}</td>
                        <td className="px-4 py-3 font-mono text-[#E8E4DE] whitespace-nowrap">{order.playerId}</td>
                        <td className="px-4 py-3 whitespace-nowrap"><span className="flex items-center gap-1.5"><span>💎</span><span className="text-[#E8E4DE] font-semibold">{order.diamonds.toLocaleString('en-US')}</span></span></td>
                        <td className="px-4 py-3 text-[#E8E4DE] whitespace-nowrap">{order.fullName || <span className="text-[#A8A298]/40">—</span>}</td>
                        <td className="px-4 py-3 text-[#A8A298] whitespace-nowrap font-mono text-xs">{order.phone || <span className="text-[#A8A298]/40">—</span>}</td>
                        <td className="px-4 py-3 text-[#A8A298] whitespace-nowrap">{order.country || <span className="text-[#A8A298]/40">—</span>}</td>
                        <td className="px-4 py-3 text-[#F5A623] font-semibold whitespace-nowrap">${order.priceUsd.toFixed(2)}</td>
                        <td className="px-4 py-3 whitespace-nowrap"><StatusBadge status={order.status} /></td>
                        <td className="px-4 py-3 text-[#A8A298] text-xs whitespace-nowrap">{formatDate(order.createdAt)}</td>
                        <td className="px-4 py-3"><button className="text-[#F5A623]/60 hover:text-[#F5A623] text-xs border border-[#1F1F24] rounded-lg px-2.5 py-1 hover:border-[#F5A623]/40 transition-all">Details</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Pagination */}
          {data && data.pages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="px-4 py-2 rounded-xl border border-[#1F1F24] text-[#A8A298] text-sm hover:border-[#F5A623]/40 disabled:opacity-40 transition-all">← Prev</button>
              {Array.from({ length: data.pages }, (_, i) => i + 1)
                .filter(p => p === 1 || p === data.pages || Math.abs(p - page) <= 2)
                .map((p, idx, arr) => (
                  <span key={p} className="flex items-center gap-2">
                    {idx > 0 && arr[idx - 1] !== p - 1 && <span className="text-[#A8A298]">…</span>}
                    <button onClick={() => setPage(p)}
                      className={`w-9 h-9 rounded-xl text-sm font-medium transition-all ${p === page ? 'bg-[#F5A623] text-[#0A0A0B]' : 'border border-[#1F1F24] text-[#A8A298] hover:border-[#F5A623]/40'}`}>{p}</button>
                  </span>
                ))}
              <button onClick={() => setPage(p => Math.min(data.pages, p + 1))} disabled={page === data.pages}
                className="px-4 py-2 rounded-xl border border-[#1F1F24] text-[#A8A298] text-sm hover:border-[#F5A623]/40 disabled:opacity-40 transition-all">Next →</button>
            </div>
          )}
        </div>
      )}

      {/* ══════ TAB: SETTINGS ══════ */}
      {tab === 'settings' && (
        <div className="px-4 md:px-8 py-8 max-w-xl mx-auto space-y-5">
          {settingsLoading ? (
            <div className="flex items-center justify-center py-20"><div className="text-[#F5A623] text-4xl animate-pulse">⚙️</div></div>
          ) : (
            <>
              {/* Brand Identity */}
              <div className="bg-[#111114] border border-[#1F1F24] rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl bg-[#F5A623]/10 border border-[#F5A623]/30">🎨</div>
                  <div><h2 className="font-bold text-[#E8E4DE]">Brand Identity</h2><p className="text-[#A8A298] text-xs">Site name & logo — displayed in Navbar and Footer</p></div>
                </div>
                <div className="bg-[#0A0A0B] border border-[#1F1F24] rounded-xl px-4 py-3 mb-5 flex items-center gap-2">
                  <span className="text-xs text-[#A8A298]/60 mr-1">Preview:</span>
                  {settings.logoUrl ? <Image src={settings.logoUrl} alt="logo" width={28} height={28} className="w-7 h-7 rounded-lg object-contain" /> : <span className="text-xl">{settings.logoEmoji || '💎'}</span>}
                  <span className="font-bold shimmer-text">{settings.siteName || 'FF Diamond'}</span>
                </div>
                <div className="mb-4"><label className="block text-xs text-[#A8A298] mb-1.5">Site Name</label><input type="text" value={settings.siteName} onChange={e => setSettings(s => ({ ...s, siteName: e.target.value }))} placeholder="FF Diamond" className={inputCls} /></div>
                <div className="mb-4"><label className="block text-xs text-[#A8A298] mb-1.5">Logo Emoji (used when no image is uploaded)</label><input type="text" value={settings.logoEmoji} onChange={e => setSettings(s => ({ ...s, logoEmoji: e.target.value }))} placeholder="💎" className={`${inputCls} text-2xl text-center`} maxLength={4} /></div>
                <div className="mb-4">
                  <label className="block text-xs text-[#A8A298] mb-1.5">Copyright Text <span className="text-[#A8A298]/50">(shown at the bottom of the site)</span></label>
                  <input type="text" value={settings.copyrightText} onChange={e => setSettings(s => ({ ...s, copyrightText: e.target.value }))} placeholder={`© ${new Date().getFullYear()} FF Diamond. All rights reserved`} className={monoInput} />
                  <p className="text-[#A8A298]/50 text-xs mt-1.5">Leave empty to use default: © {new Date().getFullYear()} {settings.siteName || 'FF Diamond'}. All rights reserved</p>
                </div>
                <div>
                  <label className="block text-xs text-[#A8A298] mb-1.5">Logo Image (PNG / SVG / WebP — max 500 KB)</label>
                  <div className="flex items-center gap-3">
                    {settings.logoUrl && (
                      <div className="relative">
                        <Image src={settings.logoUrl} alt="logo" width={48} height={48} className="w-12 h-12 rounded-xl object-contain bg-[#1A1A1F] border border-[#1F1F24] p-1" />
                        <button onClick={() => setSettings(s => ({ ...s, logoUrl: '' }))} className="absolute -top-1.5 -end-1.5 w-5 h-5 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center hover:bg-red-400">✕</button>
                      </div>
                    )}
                    <button onClick={() => fileInputRef.current?.click()} className="flex-1 py-3 rounded-xl border border-dashed border-[#F5A623]/30 text-[#F5A623] text-sm hover:bg-[#F5A623]/5 transition-all flex items-center justify-center gap-2">📁 {settings.logoUrl ? 'Change Logo' : 'Upload Logo'}</button>
                    <input ref={fileInputRef} type="file" accept="image/png,image/svg+xml,image/webp,image/jpeg" className="hidden" onChange={handleLogoUpload} />
                  </div>
                </div>
              </div>

              {/* Facebook Pixel */}
              <div className="bg-[#111114] border border-[#1F1F24] rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: '#1877F215', border: '1px solid #1877F230' }}>
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#1877F2"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                  </div>
                  <div className="flex-1"><h2 className="font-bold text-[#E8E4DE]">Facebook Pixel</h2><p className="text-[#A8A298] text-xs">Track visitors and measure ad performance</p></div>
                  {settings.fbPixelId && <span className="flex items-center gap-1 text-xs text-green-400 bg-green-400/10 border border-green-400/20 rounded-full px-2.5 py-1"><span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" /> Active</span>}
                </div>
                <label className="block text-xs text-[#A8A298] mb-2">Pixel ID</label>
                <input type="text" value={settings.fbPixelId} onChange={e => setSettings(s => ({ ...s, fbPixelId: e.target.value.trim() }))} placeholder="e.g. 1234567890123456" className={monoInput} />
                <p className="text-[#A8A298]/60 text-xs mt-2">Meta Business → Events Manager → Your Pixel → ID below the name</p>
              </div>

              {/* Telegram */}
              <div className="bg-[#111114] border border-[#1F1F24] rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: '#229ED915', border: '1px solid #229ED930' }}>{TG_ICON}</div>
                  <div className="flex-1"><h2 className="font-bold text-[#E8E4DE]">Telegram Accounts</h2><p className="text-[#A8A298] text-xs">All orders are sent to every active account simultaneously</p></div>
                  {settings.telegramAccounts.filter(a => a.chatId).length > 0 && (
                    <span className="flex items-center gap-1 text-xs text-green-400 bg-green-400/10 border border-green-400/20 rounded-full px-2.5 py-1"><span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />{settings.telegramAccounts.filter(a => a.chatId).length} active</span>
                  )}
                </div>
                <div className="space-y-4">
                  {settings.telegramAccounts.map((acc, i) => (
                    <div key={i} className="bg-[#0A0A0B] border border-[#1F1F24] rounded-xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-[#229ED9]/20 border border-[#229ED9]/30 text-[#229ED9] text-xs font-bold flex items-center justify-center">{i + 1}</span>
                          <input type="text" value={acc.label} onChange={e => updateAccount(i, 'label', e.target.value)} placeholder={`Account ${i + 1}`} className="bg-transparent text-[#E8E4DE] text-sm font-semibold focus:outline-none border-b border-transparent focus:border-[#F5A623]/40 transition-all w-36 placeholder-[#A8A298]/50" />
                        </div>
                        {settings.telegramAccounts.length > 1 && <button onClick={() => removeAccount(i)} className="w-7 h-7 rounded-lg flex items-center justify-center text-[#A8A298] hover:text-red-400 hover:bg-red-400/10 transition-all">✕</button>}
                      </div>
                      <div><label className="block text-xs text-[#A8A298] mb-1.5">Bot Token</label><input type="text" value={acc.botToken} onChange={e => updateAccount(i, 'botToken', e.target.value.trim())} placeholder="1234567890:AAF0w2Jk..." className={monoInput} /></div>
                      <div><label className="block text-xs text-[#A8A298] mb-1.5">Chat ID</label><input type="text" value={acc.chatId} onChange={e => updateAccount(i, 'chatId', e.target.value.trim())} placeholder="7841002663" className={monoInput} /></div>
                      {acc.chatId && <div className="flex items-center gap-1.5 text-xs text-green-400"><span className="w-1.5 h-1.5 rounded-full bg-green-400" />Active — will receive all new orders</div>}
                    </div>
                  ))}
                </div>
                {settings.telegramAccounts.length < MAX_ACCOUNTS && (
                  <button onClick={addAccount} className="mt-4 w-full py-3 rounded-xl border border-dashed border-[#229ED9]/30 text-[#229ED9] text-sm font-medium hover:bg-[#229ED9]/5 transition-all flex items-center justify-center gap-2">
                    <span className="text-lg">+</span> Add New Account <span className="text-[#A8A298] text-xs">({settings.telegramAccounts.length}/{MAX_ACCOUNTS})</span>
                  </button>
                )}
                <p className="text-[#A8A298]/50 text-xs mt-3 text-center">Every new order is automatically sent to all active accounts</p>
              </div>

              {/* Email */}
              <div className="bg-[#111114] border border-[#1F1F24] rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl bg-[#F5A623]/10 border border-[#F5A623]/30">📧</div>
                  <div className="flex-1"><h2 className="font-bold text-[#E8E4DE]">Email Notifications</h2><p className="text-[#A8A298] text-xs">Send order confirmation emails to customers via Resend</p></div>
                  {settings.resendApiKey && <span className="flex items-center gap-1 text-xs text-green-400 bg-green-400/10 border border-green-400/20 rounded-full px-2.5 py-1"><span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" /> Active</span>}
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs text-[#A8A298] mb-1.5">Resend API Key <a href="https://resend.com" target="_blank" rel="noopener noreferrer" className="text-[#F5A623] hover:underline">resend.com →</a></label>
                    <input type="password" value={settings.resendApiKey || ''} onChange={e => setSettings(s => ({ ...s, resendApiKey: e.target.value.trim() }))} placeholder="re_xxxxxxxxxxxxxxxxxxxxxxxx" className={monoInput} />
                    <p className="text-[#A8A298]/50 text-xs mt-1.5">Get your free API key from resend.com — 3,000 emails/month free</p>
                  </div>
                  <div>
                    <label className="block text-xs text-[#A8A298] mb-1.5">From Address</label>
                    <input type="text" value={settings.emailFrom || ''} onChange={e => setSettings(s => ({ ...s, emailFrom: e.target.value }))} placeholder="FF Diamond <noreply@yourdomain.com>" className={monoInput} />
                  </div>
                  <div className="bg-[#0A0A0B] border border-[#1F1F24] rounded-xl p-3 text-xs text-[#A8A298] space-y-1">
                    <p className="font-semibold text-[#E8E4DE]">📋 What the customer email includes:</p>
                    <p>✅ Order ID & diamond count · ✅ Player ID & price</p>
                    <p>✅ &quot;No charge&quot; notice · ✅ Stock shortage notice · ✅ Support contact notice</p>
                    <p className="text-[#A8A298]/50 pt-1">Sent automatically in the customer&apos;s language (AR / EN / FR / ES)</p>
                  </div>
                </div>
              </div>

              {/* Stripe */}
              <div className="bg-[#111114] border border-[#1F1F24] rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: '#635BFF15', border: '1px solid #635BFF30' }}>
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#635BFF"><path d="M13.976 9.15c-2.172-.806-3.361-1.767-3.361-2.967 0-1.217 1.062-2.07 2.718-2.07 1.896 0 3.306.78 4.236 1.43l1.457-2.845C17.637 1.748 15.97 1 13.333 1 9.867 1 7.27 2.978 7.27 6.006c0 2.613 1.73 4.221 4.784 5.296 2.133.748 3.12 1.697 3.12 2.956 0 1.343-1.091 2.148-2.915 2.148-1.91 0-3.613-.78-4.88-1.853L5.879 17.4C7.51 18.8 9.72 19.6 12.26 19.6c3.667 0 6.265-1.886 6.265-5.162.001-2.762-1.663-4.306-4.549-5.288z"/></svg>
                  </div>
                  <div className="flex-1"><h2 className="font-bold text-[#E8E4DE]">Stripe Payment Gateway</h2><p className="text-[#A8A298] text-xs">Connect your Stripe account to accept card payments</p></div>
                  {settings.stripeSecretKey
                    ? <span className="flex items-center gap-1 text-xs text-green-400 bg-green-400/10 border border-green-400/20 rounded-full px-2.5 py-1"><span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" /> Connected</span>
                    : <span className="flex items-center gap-1 text-xs text-[#A8A298] bg-[#1A1A1F] border border-[#1F1F24] rounded-full px-2.5 py-1"><span className="w-1.5 h-1.5 rounded-full bg-[#A8A298]" /> Not connected</span>}
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs text-[#A8A298] mb-1.5">Secret Key <a href="https://dashboard.stripe.com/apikeys" target="_blank" rel="noopener noreferrer" className="text-[#635BFF] hover:underline">dashboard.stripe.com →</a></label>
                    <input type="password" value={settings.stripeSecretKey || ''} onChange={e => setSettings(s => ({ ...s, stripeSecretKey: e.target.value.trim() }))} placeholder="Enter Stripe Secret Key" className={monoInput} />
                    <p className="text-[#A8A298]/50 text-xs mt-1.5">Stripe Dashboard → Developers → API keys → Secret key</p>
                  </div>
                  <div className="bg-[#0A0A0B] border border-[#1F1F24] rounded-xl p-4 space-y-2 text-xs text-[#A8A298]">
                    <p className="font-semibold text-[#E8E4DE]">💡 How Stripe works on this site:</p>
                    {['When a customer checks out, they are redirected to Stripe\'s secure hosted page','After payment, the customer is redirected back to the order success page','The order appears in your dashboard and a confirmation email is sent to the customer'].map((t, i) => (
                      <div key={i} className="flex items-start gap-2"><span className="text-[#635BFF] mt-0.5">▸</span><span>{t}</span></div>
                    ))}
                    <div className="flex items-start gap-2 pt-1 border-t border-[#1F1F24]">
                      <span className="text-yellow-400 mt-0.5">⚠️</span>
                      <span className="text-yellow-400/80">Use <code className="font-mono">sk_test_</code> keys for testing and <code className="font-mono">sk_live_</code> keys for production only</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact Us */}
              <div className="bg-[#111114] border border-[#1F1F24] rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-[#25D366]/20 to-[#F5A623]/20 border border-[#25D366]/30">
                    <span className="text-lg">📞</span>
                  </div>
                  <div>
                    <h2 className="font-bold text-[#E8E4DE]">Contact Us</h2>
                    <p className="text-[#A8A298] text-xs">معلومات التواصل — تظهر في أسفل الموقع</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                  {/* WhatsApp */}
                  <div>
                    <label className="flex items-center gap-2 text-xs text-[#A8A298] mb-1.5">
                      <svg className="w-4 h-4 text-[#25D366]" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                      WhatsApp (الرقم بدون +)
                    </label>
                    <input
                      type="text" value={settings.whatsapp || ''}
                      onChange={e => setSettings(s => ({ ...s, whatsapp: e.target.value.trim() }))}
                      placeholder="13397463729"
                      className={`${monoInput} ltr`} dir="ltr"
                    />
                    <p className="text-[#A8A298]/40 text-xs mt-1">مثال: 13397463729 (بدون + أو مسافات)</p>
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="flex items-center gap-2 text-xs text-[#A8A298] mb-1.5">
                      <span>📱</span> رقم الهاتف (للعرض)
                    </label>
                    <input
                      type="text" value={settings.phone || ''}
                      onChange={e => setSettings(s => ({ ...s, phone: e.target.value }))}
                      placeholder="+1 339 746 3729"
                      className={monoInput} dir="ltr"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label className="flex items-center gap-2 text-xs text-[#A8A298] mb-1.5">
                      <span>✉️</span> البريد الإلكتروني
                    </label>
                    <input
                      type="email" value={settings.email || ''}
                      onChange={e => setSettings(s => ({ ...s, email: e.target.value.trim() }))}
                      placeholder="support@ffdiamond.com"
                      className={monoInput} dir="ltr"
                    />
                  </div>

                  {/* Working Hours */}
                  <div>
                    <label className="flex items-center gap-2 text-xs text-[#A8A298] mb-1.5">
                      <span>🕐</span> ساعات العمل
                    </label>
                    <input
                      type="text" value={settings.workingHours || ''}
                      onChange={e => setSettings(s => ({ ...s, workingHours: e.target.value }))}
                      placeholder="Sun – Fri: 9:00 AM – 10:00 PM"
                      className={inputCls} dir="ltr"
                    />
                  </div>

                  {/* Address */}
                  <div className="md:col-span-2">
                    <label className="flex items-center gap-2 text-xs text-[#A8A298] mb-1.5">
                      <span>📍</span> العنوان
                    </label>
                    <input
                      type="text" value={settings.address || ''}
                      onChange={e => setSettings(s => ({ ...s, address: e.target.value }))}
                      placeholder="3215 Tenmile, Norfolk, VA 23513, United States"
                      className={inputCls}
                    />
                  </div>

                </div>
              </div>

              {/* Social Media */}
              <div className="bg-[#111114] border border-[#1F1F24] rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-[#1877F2]/20 to-[#E1306C]/20 border border-[#1877F2]/30">
                    <span className="text-lg">📱</span>
                  </div>
                  <div>
                    <h2 className="font-bold text-[#E8E4DE]">Social Media</h2>
                    <p className="text-[#A8A298] text-xs">روابط مواقع التواصل الاجتماعي — تظهر في أسفل الموقع</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="flex items-center gap-2 text-xs text-[#A8A298] mb-1.5">
                      <svg className="w-4 h-4 text-[#1877F2]" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                      Facebook URL
                    </label>
                    <input
                      type="url" value={settings.facebookUrl || ''}
                      onChange={e => setSettings(s => ({ ...s, facebookUrl: e.target.value.trim() }))}
                      placeholder="https://facebook.com/yourpage"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="flex items-center gap-2 text-xs text-[#A8A298] mb-1.5">
                      <svg className="w-4 h-4 text-[#E1306C]" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                      Instagram URL
                    </label>
                    <input
                      type="url" value={settings.instagramUrl || ''}
                      onChange={e => setSettings(s => ({ ...s, instagramUrl: e.target.value.trim() }))}
                      placeholder="https://instagram.com/yourpage"
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>

              {/* Save */}
              <button onClick={handleSaveSettings} disabled={saveStatus === 'saving'}
                className={`w-full py-4 rounded-xl font-bold text-base transition-all ${saveStatus === 'saved' ? 'bg-green-500 text-white' : saveStatus === 'error' ? 'bg-red-500 text-white' : saveStatus === 'saving' ? 'bg-[#F5A623]/60 text-[#0A0A0B] cursor-wait' : 'bg-gradient-to-r from-[#F5A623] to-[#FF6B2B] text-[#0A0A0B] hover:opacity-90'}`}>
                {saveStatus === 'saving' ? '⏳ Saving...' : saveStatus === 'saved' ? '✅ Saved successfully!' : saveStatus === 'error' ? '❌ An error occurred' : '💾 Save Settings'}
              </button>
              <p className="text-center text-[#A8A298]/50 text-xs pb-4">Changes take effect immediately across all pages</p>
            </>
          )}
        </div>
      )}

      {/* ══════ ORDER DETAIL MODAL ══════ */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4" onClick={() => setSelectedOrder(null)}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
          <div className="relative w-full max-w-lg bg-[#111114] border border-[#1F1F24] rounded-3xl shadow-2xl overflow-y-auto max-h-[90vh]" onClick={e => e.stopPropagation()}>
            <div className="sticky top-0 bg-[#111114] border-b border-[#1F1F24] px-6 py-4 flex items-center justify-between">
              <div><h2 className="font-bold text-[#E8E4DE]">Order Details</h2><p className="text-xs text-[#A8A298] font-mono">{selectedOrder.id}</p></div>
              <button onClick={() => setSelectedOrder(null)} className="w-8 h-8 rounded-xl bg-[#1A1A1F] border border-[#1F1F24] flex items-center justify-center text-[#A8A298] hover:text-[#E8E4DE] transition-all">✕</button>
            </div>
            <div className="p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#0A0A0B] border border-[#1F1F24] rounded-2xl p-4 text-center"><div className="text-3xl mb-1">💎</div><div className="text-2xl font-bold text-[#F5A623]">{selectedOrder.diamonds.toLocaleString('en-US')}</div><div className="text-xs text-[#A8A298]">Diamonds</div></div>
                <div className="bg-[#0A0A0B] border border-[#1F1F24] rounded-2xl p-4 text-center"><div className="text-3xl mb-1">💵</div><div className="text-2xl font-bold text-[#F5A623]">${selectedOrder.priceUsd.toFixed(2)}</div><div className="text-xs text-[#A8A298]">USD</div></div>
              </div>
              <div className="bg-[#0A0A0B] border border-[#1F1F24] rounded-2xl p-4">
                <h3 className="text-xs font-bold text-[#A8A298] uppercase tracking-wider mb-3">🎮 Game Info</h3>
                <div className="space-y-2"><Row label="Player ID" value={selectedOrder.playerId} mono /><Row label="Package ID" value={selectedOrder.packageId} mono /></div>
              </div>
              {(selectedOrder.fullName || selectedOrder.email || selectedOrder.phone || selectedOrder.country) && (
                <div className="bg-[#0A0A0B] border border-[#1F1F24] rounded-2xl p-4">
                  <h3 className="text-xs font-bold text-[#A8A298] uppercase tracking-wider mb-3">👤 Customer Info</h3>
                  <div className="space-y-2">
                    {selectedOrder.fullName && <Row label="Full Name" value={selectedOrder.fullName} />}
                    {selectedOrder.email    && <Row label="Email"     value={selectedOrder.email} mono />}
                    {selectedOrder.phone    && <Row label="Phone"     value={selectedOrder.phone} mono />}
                    {selectedOrder.country  && <Row label="Country"   value={selectedOrder.country} />}
                  </div>
                </div>
              )}
              {selectedOrder.cardLast4 && (
                <div className="bg-[#0A0A0B] border border-[#1F1F24] rounded-2xl p-4">
                  <h3 className="text-xs font-bold text-[#A8A298] uppercase tracking-wider mb-3">💳 Card Info</h3>
                  <div className="space-y-2">
                    <Row label="Last 4 digits" value={`**** **** **** ${selectedOrder.cardLast4}`} mono />
                    {selectedOrder.cardType && <Row label="Card Type" value={selectedOrder.cardType.toUpperCase()} />}
                  </div>
                </div>
              )}
              <div className="bg-[#0A0A0B] border border-[#1F1F24] rounded-2xl p-4">
                <h3 className="text-xs font-bold text-[#A8A298] uppercase tracking-wider mb-3">🔍 Additional Info</h3>
                <div className="space-y-2">
                  <Row label="Status"       value={<StatusBadge status={selectedOrder.status} />} />
                  {selectedOrder.ipAddress && <Row label="IP Address" value={selectedOrder.ipAddress} mono />}
                  <Row label="Order Date"   value={formatDate(selectedOrder.createdAt)} />
                  <Row label="Last Updated" value={formatDate(selectedOrder.updatedAt)} />
                  {selectedOrder.notes && <Row label="Notes" value={selectedOrder.notes} />}
                </div>
              </div>
              <div className="bg-[#0A0A0B] border border-[#F5A623]/20 rounded-2xl p-4">
                <h3 className="text-xs font-bold text-[#F5A623] uppercase tracking-wider mb-4">✏️ Update Status</h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs text-[#A8A298] mb-1.5">New Status</label>
                    <select value={patchStatus} onChange={e => setPatchStatus(e.target.value as OrderStatus)} className="w-full bg-[#1A1A1F] border border-[#1F1F24] rounded-xl px-4 py-2.5 text-[#E8E4DE] text-sm focus:outline-none focus:border-[#F5A623]/50 transition-all">
                      <option value="pending">⏳ Pending</option>
                      <option value="completed">✅ Completed</option>
                      <option value="failed">❌ Failed</option>
                      <option value="refunded">↩️ Refunded</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#A8A298] mb-1.5">Note (optional)</label>
                    <textarea value={patchNote} onChange={e => setPatchNote(e.target.value)} placeholder="e.g. Order fulfilled, or reason for rejection..." rows={2} className="w-full bg-[#1A1A1F] border border-[#1F1F24] rounded-xl px-4 py-2.5 text-[#E8E4DE] text-sm placeholder-[#A8A298]/50 focus:outline-none focus:border-[#F5A623]/50 transition-all resize-none" />
                  </div>
                  <button onClick={handlePatch} disabled={patchLoading} className="w-full py-3 rounded-xl font-bold text-[#0A0A0B] bg-gradient-to-r from-[#F5A623] to-[#FF6B2B] hover:opacity-90 disabled:opacity-50 transition-all">
                    {patchLoading ? '⏳ Saving...' : '💾 Save Changes'}
                  </button>
                  {patchMsg && <p className={`text-sm text-center ${patchMsg.includes('✅') ? 'text-green-400' : 'text-red-400'}`}>{patchMsg}</p>}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════ TAB: DATABASE ══════ */}
      {tab === 'database' && (
        <div className="px-4 md:px-8 py-8 max-w-3xl mx-auto space-y-5">
          {dbLoading ? (
            <div className="flex items-center justify-center py-24"><div className="text-4xl animate-pulse">🗄️</div></div>
          ) : dbError ? (
            <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-6 text-center">
              <div className="text-4xl mb-3">❌</div>
              <p className="text-red-400 text-sm font-mono">{dbError}</p>
              <button onClick={loadDbInfo} className="mt-4 px-5 py-2 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 text-sm hover:bg-red-500/30 transition-all">🔄 Retry</button>
            </div>
          ) : dbInfo && (
            <>
              {/* Connection status card */}
              <div className="bg-[#111114] border border-[#1F1F24] rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-5 min-w-0">
                  <div className="w-10 h-10 shrink-0 rounded-xl bg-green-400/10 border border-green-400/30 flex items-center justify-center text-xl">🟢</div>
                  <div className="flex-1 min-w-0">
                    <h2 className="font-bold text-[#E8E4DE]">PostgreSQL</h2>
                    <p className="text-[#A8A298] text-xs font-mono truncate max-w-full">{dbInfo.maskedUrl}</p>
                  </div>
                  <span className="shrink-0 flex items-center gap-1.5 text-xs text-green-400 bg-green-400/10 border border-green-400/20 rounded-full px-3 py-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"/>Connected
                  </span>
                </div>
                {/* Stats grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { icon: '💾', label: 'DB Size',   value: dbInfo.dbSize,                          color: '#F5A623' },
                    { icon: '📋', label: 'Orders',    value: dbInfo.ordersCount.toLocaleString(),    color: '#22c55e' },
                    { icon: '⚙️', label: 'Settings',  value: dbInfo.settingsCount.toLocaleString(),  color: '#3b82f6' },
                    { icon: '🆓', label: 'Plan',      value: dbInfo.plan.price,                      color: '#a855f7' },
                  ].map((s,i) => (
                    <div key={i} className="bg-[#0A0A0B] border border-[#1F1F24] rounded-xl p-3 text-center">
                      <div className="text-xl mb-1">{s.icon}</div>
                      <div className="font-bold text-sm" style={{ color: s.color }}>{s.value}</div>
                      <div className="text-xs text-[#A8A298] mt-0.5">{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Plan limits */}
              <div className="bg-[#111114] border border-[#1F1F24] rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-[#a855f7]/10 border border-[#a855f7]/30 flex items-center justify-center text-xl">📊</div>
                  <div><h2 className="font-bold text-[#E8E4DE]">Neon Free Plan Limits</h2><p className="text-[#A8A298] text-xs">الحدود المتاحة في الخطة المجانية</p></div>
                </div>
                <div className="space-y-3">
                  {[
                    { label: 'التخزين',       value: '512 MB',         max: 512,  used: 1,   unit: 'MB', color: 'bg-green-400' },
                    { label: 'المعالج',       value: '0.25 vCPU',      max: 100,  used: 25,  unit: '%',  color: 'bg-blue-400' },
                    { label: 'الاتصالات',     value: 'Connection Pool', max: 100,  used: 5,   unit: '%',  color: 'bg-yellow-400' },
                    { label: 'المشاريع',      value: '1 Project',      max: 1,    used: 1,   unit: '',   color: 'bg-purple-400' },
                  ].map((item, i) => (
                    <div key={i}>
                      <div className="flex justify-between text-xs text-[#A8A298] mb-1.5">
                        <span>{item.label}</span><span className="font-mono text-[#E8E4DE]">{item.value}</span>
                      </div>
                      <div className="h-1.5 bg-[#1A1A1F] rounded-full overflow-hidden">
                        <div className={`h-full ${item.color} rounded-full transition-all`} style={{ width: `${(item.used / item.max) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
                <a href="https://neon.tech" target="_blank" rel="noopener noreferrer"
                  className="mt-4 flex items-center justify-center gap-2 py-2.5 rounded-xl border border-[#1F1F24] text-xs text-[#A8A298] hover:text-[#F5A623] hover:border-[#F5A623]/30 transition-all">
                  🔗 Neon Dashboard → neon.tech
                </a>
              </div>

              {/* Tables */}
              <div className="bg-[#111114] border border-[#1F1F24] rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-[#1F1F24] flex items-center justify-between">
                  <h2 className="font-bold text-[#E8E4DE] flex items-center gap-2">🗂️ Tables <span className="text-xs text-[#A8A298] font-normal">({dbInfo.tables.length})</span></h2>
                  <button onClick={loadDbInfo} className="text-xs text-[#A8A298] hover:text-[#F5A623] transition-colors">🔄 Refresh</button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[#1F1F24] text-[#A8A298] text-xs">
                        {['Table','Size','Rows'].map(h => (
                          <th key={h} className="text-left px-6 py-3 font-medium">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {dbInfo.tables.map((t, i) => (
                        <tr key={i} className="border-b border-[#1F1F24]/50 hover:bg-[#1A1A1F]/40 transition-colors">
                          <td className="px-6 py-3 font-mono text-[#E8E4DE] text-xs">{t.table_name}</td>
                          <td className="px-6 py-3 text-[#F5A623] font-mono text-xs">{t.total_size}</td>
                          <td className="px-6 py-3 text-[#A8A298] font-mono text-xs">{Number(t.row_count).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* ── Change DATABASE_URL ── */}
              <div className="bg-[#111114] border border-[#F5A623]/20 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#F5A623]/10 border border-[#F5A623]/30 flex items-center justify-center text-xl">🔌</div>
                  <div>
                    <h2 className="font-bold text-[#E8E4DE]">تغيير قاعدة البيانات</h2>
                    <p className="text-[#A8A298] text-xs">تحديث رابط الاتصال DATABASE_URL</p>
                  </div>
                </div>

                {/* Current URL */}
                <div className="bg-[#0A0A0B] border border-[#1F1F24] rounded-xl p-3">
                  <p className="text-xs text-[#A8A298] mb-1">الرابط الحالي</p>
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-mono text-[#F5A623] truncate flex-1">
                      {dbInfo?.maskedUrl || '—'}
                    </p>
                  </div>
                </div>

                {/* New URL input */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-[#A8A298]">الرابط الجديد (DATABASE_URL)</label>
                  <div className="relative">
                    <input
                      type={showDbUrl ? 'text' : 'password'}
                      value={newDbUrl}
                      onChange={e => { setNewDbUrl(e.target.value); setDbUrlMsg(null); }}
                      placeholder="postgresql://user:password@host/dbname"
                      dir="ltr"
                      className="w-full bg-[#0A0A0B] border border-[#1F1F24] rounded-xl px-4 py-3 text-[#E8E4DE] text-xs font-mono placeholder-[#A8A298]/40 focus:outline-none focus:border-[#F5A623]/50 focus:ring-1 focus:ring-[#F5A623]/20 transition-all pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowDbUrl(v => !v)}
                      className="absolute inset-y-0 right-3 flex items-center text-[#A8A298] hover:text-[#E8E4DE] transition-colors">
                      {showDbUrl
                        ? <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" /></svg>
                        : <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                      }
                    </button>
                  </div>
                  <p className="text-xs text-[#A8A298]/60">
                    مثال Neon: <span className="font-mono text-[#A8A298]">postgresql://user:pass@ep-xxx.neon.tech/neondb?sslmode=require</span>
                  </p>
                </div>

                {dbUrlMsg && (
                  <div className={`rounded-xl px-4 py-3 text-sm text-center ${dbUrlMsg.type === 'ok' ? 'bg-green-500/10 border border-green-500/30 text-green-400' : 'bg-red-500/10 border border-red-500/30 text-red-400'}`}>
                    {dbUrlMsg.text}
                  </div>
                )}

                <button
                  onClick={handleSaveDbUrl}
                  disabled={dbUrlSaving || !newDbUrl.trim()}
                  className={`w-full py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${dbUrlSaving || !newDbUrl.trim() ? 'bg-[#1A1A1F] text-[#A8A298] cursor-not-allowed border border-[#1F1F24]' : 'bg-[#F5A623] text-[#0A0A0B] hover:bg-[#F5A623]/90 cursor-pointer'}`}>
                  {dbUrlSaving
                    ? <><svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg> جارٍ الاختبار والحفظ...</>
                    : <><span>💾</span> حفظ رابط قاعدة البيانات</>
                  }
                </button>
              </div>

              {/* Danger Zone */}
              <div className="bg-[#111114] border border-red-500/20 rounded-2xl p-6">
                <button onClick={() => setShowDangerZone(v => !v)} className="flex items-center gap-3 w-full text-left">
                  <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-xl">⚠️</div>
                  <div className="flex-1">
                    <h2 className="font-bold text-red-400">Danger Zone</h2>
                    <p className="text-[#A8A298] text-xs">عمليات لا يمكن التراجع عنها</p>
                  </div>
                  <span className="text-[#A8A298] text-sm">{showDangerZone ? '▲' : '▼'}</span>
                </button>
                {showDangerZone && (
                  <div className="mt-5 pt-5 border-t border-red-500/10 space-y-4">
                    <div className="bg-red-500/5 border border-red-500/10 rounded-xl p-4 text-xs text-red-400/80 space-y-1">
                      <p className="font-semibold text-red-400">🗑️ حذف جميع الطلبات</p>
                      <p>سيتم حذف جميع الطلبات من قاعدة البيانات نهائياً. هذا الإجراء لا يمكن التراجع عنه.</p>
                    </div>
                    <div>
                      <label className="block text-xs text-[#A8A298] mb-1.5">اكتب <code className="font-mono text-red-400">DELETE ALL ORDERS</code> للتأكيد</label>
                      <input
                        type="text" value={deleteConfirm}
                        onChange={e => setDeleteConfirm(e.target.value)}
                        placeholder="DELETE ALL ORDERS"
                        className={`${inputCls} border-red-500/20 focus:border-red-500/50 focus:ring-red-500/10 font-mono`}
                        dir="ltr"
                      />
                    </div>
                    <button onClick={handleDeleteOrders} disabled={deleteLoading || deleteConfirm !== 'DELETE ALL ORDERS'}
                      className="w-full py-3 rounded-xl font-bold text-white bg-red-500/80 hover:bg-red-500 disabled:opacity-30 disabled:cursor-not-allowed transition-all border border-red-500/30">
                      {deleteLoading ? '⏳ جاري الحذف...' : '🗑️ حذف جميع الطلبات نهائياً'}
                    </button>
                    {deleteMsg && (
                      <p className={`text-sm text-center py-2.5 px-4 rounded-xl border ${deleteMsg.type === 'ok' ? 'text-green-400 bg-green-400/10 border-green-400/20' : 'text-red-400 bg-red-400/10 border-red-400/20'}`}>
                        {deleteMsg.text}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* ══════ TAB: PASSWORD ══════ */}
      {tab === 'password' && (
        <div className="px-4 md:px-8 py-10 max-w-md mx-auto" dir="rtl">
          <div className="bg-[#111114] border border-[#1F1F24] rounded-2xl p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F5A623] to-[#FF6B2B] flex items-center justify-center text-xl">🔑</div>
              <div>
                <h2 className="text-[#E8E4DE] font-bold text-lg">تغيير كلمة المرور</h2>
                <p className="text-[#A8A298] text-xs">قم بتحديث كلمة مرور لوحة التحكم</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#A8A298] mb-2">كلمة المرور الحالية</label>
                <input
                  type="password" value={pwdCurrent} onChange={e => setPwdCurrent(e.target.value)}
                  placeholder="أدخل كلمة المرور الحالية"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A8A298] mb-2">كلمة المرور الجديدة</label>
                <input
                  type="password" value={pwdNew} onChange={e => setPwdNew(e.target.value)}
                  placeholder="6 أحرف على الأقل"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A8A298] mb-2">تأكيد كلمة المرور الجديدة</label>
                <input
                  type="password" value={pwdConfirm} onChange={e => setPwdConfirm(e.target.value)}
                  placeholder="أعد كتابة كلمة المرور الجديدة"
                  className={inputCls}
                />
              </div>

              {pwdMsg && (
                <p className={`text-sm text-center py-2.5 px-4 rounded-xl border ${
                  pwdMsg.type === 'ok'
                    ? 'text-green-400 bg-green-400/10 border-green-400/20'
                    : 'text-red-400 bg-red-400/10 border-red-400/20'
                }`}>{pwdMsg.text}</p>
              )}

              <button
                onClick={handleChangePassword}
                disabled={pwdLoading}
                className="w-full py-3 rounded-xl font-bold text-[#0A0A0B] bg-gradient-to-r from-[#F5A623] to-[#FF6B2B] hover:opacity-90 disabled:opacity-50 transition-all mt-2"
              >
                {pwdLoading ? '⏳ جاري الحفظ...' : '💾 حفظ كلمة المرور'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
