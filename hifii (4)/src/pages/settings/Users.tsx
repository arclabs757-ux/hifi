import React, { useState, useEffect, useMemo } from 'react';
import { 
  ShieldCheck, 
  Users, 
  UserPlus, 
  Search, 
  Mail, 
  CheckCircle2, 
  XCircle, 
  Edit3, 
  Trash2,
  Check,
  UserCheck,
  Download,
  Upload,
  LayoutGrid,
  List,
  FileSpreadsheet,
  TrendingUp,
  Shield,
  Sparkles,
  X,
  Building2,
  Briefcase,
  Layers,
  KeyRound,
  Lock,
  Eye,
  EyeOff,
  RefreshCw,
  Copy,
  Phone,
  Send
} from 'lucide-react';
import { AppUser, Role, UserStatus } from '../../types';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { cn } from '../../lib/utils';
import { UsersManagementSkeleton } from '../../components/ui/Skeleton';
import UserEnterpriseTable, { ROLES_CONFIG } from '../../components/settings/UserEnterpriseTable';
import { exportUsersToExcel, downloadUserTemplate } from '../../lib/excel';

type UserViewMode = 'table' | 'cards';

export default function UserManagement() {
  const { appUser } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<UserViewMode>('table');

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // General Edit/Create Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AppUser | null>(null);
  const [formData, setFormData] = useState<{
    name: string;
    email: string;
    role: Role;
    status: UserStatus;
    password: string;
    pin: string;
    phone: string;
    department: string;
    requires_password_change: boolean;
  }>({
    name: '',
    email: '',
    role: 'MARKETING_EXECUTIVE',
    status: 'ACTIVE',
    password: '',
    pin: '',
    phone: '',
    department: '',
    requires_password_change: false
  });

  // Dedicated Quick Credentials Modal
  const [credentialsModalUser, setCredentialsModalUser] = useState<AppUser | null>(null);
  const [credPassword, setCredPassword] = useState('');
  const [credPin, setCredPin] = useState('');
  const [credRequireReset, setCredRequireReset] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [copiedCreds, setCopiedCreds] = useState(false);

  const [saving, setSaving] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from('profiles').select('*').order('name');
      if (!error && data) {
        setUsers(data as AppUser[]);
        return;
      }
    } catch (err) {
      console.warn('Error loading users from database:', err);
    } finally {
      setLoading(false);
    }
  };

  const generateStrongPassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%';
    let res = 'Hifi#2026!';
    for (let i = 0; i < 3; i++) {
      res += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return res;
  };

  const generatePin = () => {
    return Math.floor(1000 + Math.random() * 9000).toString();
  };

  const handleOpenModal = (user?: AppUser) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        password: user.password || 'password123',
        pin: user.pin || '1234',
        phone: user.phone || '',
        department: user.department || '',
        requires_password_change: Boolean(user.requires_password_change)
      });
    } else {
      setEditingUser(null);
      setFormData({
        name: '',
        email: '',
        role: 'MARKETING_EXECUTIVE',
        status: 'ACTIVE',
        password: generateStrongPassword(),
        pin: generatePin(),
        phone: '',
        department: '',
        requires_password_change: true
      });
    }
    setShowPassword(false);
    setIsModalOpen(true);
  };

  const handleOpenCredentialsModal = (user: AppUser) => {
    setCredentialsModalUser(user);
    setCredPassword(user.password || 'password123');
    setCredPin(user.pin || '1234');
    setCredRequireReset(Boolean(user.requires_password_change));
    setShowPassword(false);
    setCopiedCreds(false);
  };

  const handleSaveCredentialsQuick = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!credentialsModalUser) return;

    setSaving(true);
    try {
      const updates = {
        password: credPassword.trim() || 'password123',
        pin: credPin.trim() || '1234',
        requires_password_change: credRequireReset,
        password_updated_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      await supabase.from('profiles').update(updates).eq('id', credentialsModalUser.id);
      
      setUsers(prev => prev.map(u => u.id === credentialsModalUser.id ? { ...u, ...updates } : u));
      
      // If current user, update session
      if (appUser?.id === credentialsModalUser.id) {
        const stored = localStorage.getItem('hifi_auth_user');
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            localStorage.setItem('hifi_auth_user', JSON.stringify({ ...parsed, ...updates }));
          } catch {}
        }
      }

      showToast(`Login credentials updated for ${credentialsModalUser.name}`);
      setCredentialsModalUser(null);
    } catch (err) {
      console.error('Error saving credentials:', err);
      showToast('Failed to update credentials');
    } finally {
      setSaving(false);
    }
  };

  const handleCopyCredentialsCard = (name: string, email: string, role: string, pass: string, pin: string) => {
    const roleMeta = ROLES_CONFIG.find(r => r.value === role);
    const cardText = `🔐 *HIFI ONE Enterprise Portal Credentials*\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n👤 Employee: ${name}\n📧 Email: ${email}\n🔑 Password: ${pass}\n🔢 Security PIN: ${pin}\n🛡️ System Role: ${roleMeta?.label || role}\n🌐 Portal Access: ${window.location.origin || 'https://hifi-one.internal'}\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n_Please keep your credentials secure. You may change your password anytime under Account Settings._`;

    navigator.clipboard.writeText(cardText);
    setCopiedCreds(true);
    setTimeout(() => setCopiedCreds(false), 2500);
    showToast('Credentials card copied to clipboard!');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim()) return;

    setSaving(true);
    try {
      if (editingUser) {
        const updates = {
          ...formData,
          updated_at: new Date().toISOString()
        };
        await supabase.from('profiles').update(updates).eq('id', editingUser.id);
        setUsers(prev => prev.map(u => u.id === editingUser.id ? { ...u, ...updates } : u));
        showToast('User profile & credentials updated successfully!');
      } else {
        const newUser: AppUser = {
          id: `usr-${Date.now().toString(36)}`,
          name: formData.name.trim(),
          email: formData.email.trim(),
          role: formData.role,
          status: formData.status,
          password: formData.password || 'password123',
          pin: formData.pin || '1234',
          phone: formData.phone || '',
          department: formData.department || '',
          requires_password_change: formData.requires_password_change,
          created_at: new Date().toISOString(),
          last_login_at: new Date().toISOString()
        };
        await supabase.from('profiles').insert([newUser]);
        setUsers(prev => [newUser, ...prev]);
        showToast('New team member added with configured credentials!');
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error('Error saving user:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteUser = async (id: string) => {
    try {
      await supabase.from('profiles').delete().eq('id', id);
    } catch (err) {
      console.warn('Delete error:', err);
    }
    setUsers(prev => prev.filter(u => u.id !== id));
    showToast('User account removed');
  };

  const toggleUserStatus = async (user: AppUser) => {
    const newStatus: UserStatus = user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await supabase.from('profiles').update({ status: newStatus }).eq('id', user.id);
    } catch (err) {
      console.warn('Status toggle error:', err);
    }
    setUsers(prev => prev.map(u => u.id === user.id ? { ...u, status: newStatus } : u));
    showToast(`User status updated to ${newStatus}`);
  };

  // Bulk Handlers
  const handleBulkStatusChange = async (ids: string[], newStatus: UserStatus) => {
    try {
      await supabase.from('profiles').update({ status: newStatus }).in('id', ids);
    } catch (err) {
      console.warn('Bulk status error:', err);
    }
    setUsers(prev => prev.map(u => ids.includes(u.id) ? { ...u, status: newStatus } : u));
    showToast(`Updated status to ${newStatus} for ${ids.length} users`);
  };

  const handleBulkRoleChange = async (ids: string[], newRole: Role) => {
    try {
      await supabase.from('profiles').update({ role: newRole }).in('id', ids);
    } catch (err) {
      console.warn('Bulk role error:', err);
    }
    setUsers(prev => prev.map(u => ids.includes(u.id) ? { ...u, role: newRole } : u));
    showToast(`Reassigned ${ids.length} users to ${newRole.replace(/_/g, ' ')}`);
  };

  const handleBulkDelete = async (ids: string[]) => {
    try {
      await supabase.from('profiles').delete().in('id', ids);
    } catch (err) {
      console.warn('Bulk delete error:', err);
    }
    setUsers(prev => prev.filter(u => !ids.includes(u.id)));
    showToast(`Removed ${ids.length} users from system`);
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // KPI Metrics
  const metrics = useMemo(() => {
    const total = users.length;
    const active = users.filter(u => u.status === 'ACTIVE').length;
    const inactive = users.filter(u => u.status === 'INACTIVE').length;
    const tenderOfficers = users.filter(u => u.role === 'TENDER_OFFICER').length;
    const fieldMarketing = users.filter(u => u.role === 'MARKETING_EXECUTIVE' || u.role === 'MARKETING_MANAGER').length;
    const admins = users.filter(u => u.role === 'SYSTEM_ADMIN' || u.role === 'CEO').length;

    return {
      total,
      active,
      inactive,
      tenderOfficers,
      fieldMarketing,
      admins
    };
  }, [users]);

  // Filtered Users
  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = u.name.toLowerCase().includes(q);
        const matchesEmail = u.email.toLowerCase().includes(q);
        const matchesId = u.id.toLowerCase().includes(q);
        const roleMeta = ROLES_CONFIG.find(r => r.value === u.role);
        const matchesRoleLabel = roleMeta?.label.toLowerCase().includes(q);
        const matchesDept = roleMeta?.department.toLowerCase().includes(q);

        if (!matchesName && !matchesEmail && !matchesId && !matchesRoleLabel && !matchesDept) {
          return false;
        }
      }

      if (roleFilter !== 'ALL' && u.role !== roleFilter) {
        return false;
      }

      if (statusFilter !== 'ALL' && u.status !== statusFilter) {
        return false;
      }

      return true;
    });
  }, [users, searchQuery, roleFilter, statusFilter]);

  const hasActiveFilters = searchQuery.trim() !== '' || roleFilter !== 'ALL' || statusFilter !== 'ALL';

  const clearAllFilters = () => {
    setSearchQuery('');
    setRoleFilter('ALL');
    setStatusFilter('ALL');
  };

  if (loading) {
    return <UsersManagementSkeleton />;
  }

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-5 right-5 z-50 p-4 rounded-2xl bg-emerald-600 text-white font-bold text-xs shadow-2xl flex items-center gap-2 animate-in slide-in-from-top-3">
          <Check className="w-4 h-4" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header & Global Action Strip */}
      <div className={cn(
        "p-6 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs",
        isDark ? "bg-[#15151A] border-[#22222E]" : "bg-white border-slate-200"
      )}>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-extrabold uppercase tracking-widest bg-[#1848A0]/10 text-[#1848A0] dark:text-blue-400 px-2.5 py-0.5 rounded-full border border-[#1848A0]/20">
              Identity & Access Management
            </span>
            <span className="text-xs font-semibold text-slate-400 font-mono">• {users.length} Active Accounts</span>
          </div>
          <h1 className={cn("text-2xl font-black tracking-tight", isDark ? "text-white" : "text-slate-900")}>
            Enterprise User & Access Directory
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Manage organizational staff roster, role permissions, departmental assignments, and login access.
          </p>
        </div>

        {/* Global Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => downloadUserTemplate()}
            className={cn(
              "px-3.5 py-2 text-xs font-bold rounded-xl border transition-all flex items-center gap-1.5 cursor-pointer",
              isDark ? "border-[#2A2A38] bg-[#181822] text-slate-300 hover:bg-[#20202E]" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            )}
            title="Download Excel import template"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-blue-500" />
            <span className="hidden sm:inline">Template</span>
          </button>

          <button
            onClick={() => exportUsersToExcel(filteredUsers)}
            className={cn(
              "px-3.5 py-2 text-xs font-bold rounded-xl border transition-all flex items-center gap-1.5 cursor-pointer",
              isDark ? "border-[#2A2A38] bg-[#181822] text-slate-300 hover:bg-[#20202E]" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            )}
            title="Export all filtered users to Excel spreadsheet"
          >
            <Download className="w-3.5 h-3.5 text-emerald-500" />
            <span>Export ({filteredUsers.length})</span>
          </button>

          <button
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1848A0] text-white text-xs font-bold hover:bg-[#003880] transition-colors shadow-md shadow-blue-500/20 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Team Member</span>
          </button>
        </div>
      </div>

      {/* KPI Metric Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className={cn(
          "p-4 rounded-2xl border transition-all",
          isDark ? "bg-[#15151A] border-[#22222E]" : "bg-white border-slate-200/80 shadow-xs"
        )}>
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold">
            <span>Total Staff Roster</span>
            <Users className="w-4 h-4 text-[#1848A0] dark:text-blue-400" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1.5 font-mono">
            {metrics.total}
          </div>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold block truncate">
            {metrics.active} Active • {metrics.inactive} Suspended
          </span>
        </div>

        <div className={cn(
          "p-4 rounded-2xl border transition-all",
          isDark ? "bg-[#15151A] border-[#22222E]" : "bg-white border-slate-200/80 shadow-xs"
        )}>
          <div className="flex items-center justify-between text-orange-500 text-xs font-bold">
            <span>Tender Officers</span>
            <Briefcase className="w-4 h-4" />
          </div>
          <div className="text-2xl font-black text-orange-600 dark:text-orange-400 mt-1.5 font-mono">
            {metrics.tenderOfficers}
          </div>
          <span className="text-[11px] text-slate-400 font-medium">Certified for UMUCYO bid delegation</span>
        </div>

        <div className={cn(
          "p-4 rounded-2xl border transition-all",
          isDark ? "bg-[#15151A] border-[#22222E]" : "bg-white border-slate-200/80 shadow-xs"
        )}>
          <div className="flex items-center justify-between text-emerald-500 text-xs font-bold">
            <span>Field Marketing</span>
            <Building2 className="w-4 h-4" />
          </div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1.5 font-mono">
            {metrics.fieldMarketing}
          </div>
          <span className="text-[11px] text-slate-400 font-medium">Field executives & marketing leads</span>
        </div>

        <div className={cn(
          "p-4 rounded-2xl border transition-all",
          isDark ? "bg-[#15151A] border-[#22222E]" : "bg-white border-slate-200/80 shadow-xs"
        )}>
          <div className="flex items-center justify-between text-purple-500 text-xs font-bold">
            <span>System Governance</span>
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div className="text-2xl font-black text-purple-600 dark:text-purple-400 mt-1.5 font-mono">
            {metrics.admins}
          </div>
          <span className="text-[11px] text-slate-400 font-medium">System Administrators & Executives</span>
        </div>
      </div>

      {/* Search, Filters & View Mode Bar */}
      <div className={cn(
        "p-4 rounded-2xl border flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3.5 shadow-xs",
        isDark ? "bg-[#15151A] border-[#22222E]" : "bg-white border-slate-200"
      )}>
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search staff by Name, Email, Employee ID, Department, or Role..."
            className={cn(
              "w-full pl-9 pr-8 py-2 rounded-xl border text-xs font-medium outline-hidden transition-all",
              isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white placeholder-slate-500 focus:border-blue-500" : "bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-[#1848A0] focus:bg-white"
            )}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Dropdown Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Role Filter */}
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className={cn(
              "px-3 py-2 rounded-xl border text-xs font-bold outline-hidden transition-all cursor-pointer",
              isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
            )}
          >
            <option value="ALL">All System Roles</option>
            {ROLES_CONFIG.map(r => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={cn(
              "px-3 py-2 rounded-xl border text-xs font-bold outline-hidden transition-all cursor-pointer",
              isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
            )}
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active Staff</option>
            <option value="INACTIVE">Suspended Accounts</option>
          </select>

          {/* View Mode Toggle: Table vs Cards */}
          <div className={cn(
            "p-0.5 rounded-xl border flex items-center",
            isDark ? "bg-[#1B1B22] border-[#2A2A38]" : "bg-slate-100 border-slate-200"
          )}>
            <button
              onClick={() => setViewMode('table')}
              className={cn(
                "p-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all cursor-pointer",
                viewMode === 'table' 
                  ? isDark ? "bg-[#2A2A3A] text-white shadow-xs" : "bg-white text-slate-900 shadow-xs" 
                  : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              )}
              title="Enterprise Excel Table Grid"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('cards')}
              className={cn(
                "p-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all cursor-pointer",
                viewMode === 'cards' 
                  ? isDark ? "bg-[#2A2A3A] text-white shadow-xs" : "bg-white text-slate-900 shadow-xs" 
                  : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              )}
              title="Visual Cards Grid"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Active Filter Chips */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400 font-semibold text-[11px] uppercase tracking-wider">Active Filters:</span>
          
          {searchQuery && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 font-medium">
              Search: "{searchQuery}"
              <button onClick={() => setSearchQuery('')} className="hover:text-blue-800"><X className="w-3 h-3" /></button>
            </span>
          )}

          {roleFilter !== 'ALL' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 font-medium">
              Role: {ROLES_CONFIG.find(r => r.value === roleFilter)?.label || roleFilter}
              <button onClick={() => setRoleFilter('ALL')} className="hover:text-purple-800"><X className="w-3 h-3" /></button>
            </span>
          )}

          {statusFilter !== 'ALL' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-medium">
              Status: {statusFilter}
              <button onClick={() => setStatusFilter('ALL')} className="hover:text-emerald-800"><X className="w-3 h-3" /></button>
            </span>
          )}

          <button
            onClick={clearAllFilters}
            className="text-[11px] text-red-500 hover:text-red-700 font-bold underline ml-1 cursor-pointer"
          >
            Clear All
          </button>
        </div>
      )}

      {/* Main Content: Table View vs Cards View */}
      {filteredUsers.length === 0 ? (
        <div className={cn(
          "p-16 rounded-2xl border text-center space-y-4",
          isDark ? "bg-[#15151A] border-[#22222E]" : "bg-white border-slate-200"
        )}>
          <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-[#1848A0] dark:text-blue-400 flex items-center justify-center mx-auto">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">No Users Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
              {hasActiveFilters
                ? 'Try adjusting your search query, role filter, or status filter.'
                : 'No users currently registered in the corporate directory.'}
            </p>
          </div>
          <div className="flex items-center justify-center gap-2">
            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="px-3.5 py-2 text-xs font-bold rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
              >
                Clear Filters
              </button>
            )}
            <button
              onClick={() => handleOpenModal()}
              className="px-4 py-2 text-xs font-bold rounded-xl bg-[#1848A0] text-white shadow-md hover:bg-[#003880] transition-all inline-flex items-center gap-2 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              Add Team Member
            </button>
          </div>
        </div>
      ) : viewMode === 'table' ? (
        <UserEnterpriseTable
          users={filteredUsers}
          onEditUser={handleOpenModal}
          onManageCredentials={handleOpenCredentialsModal}
          onToggleStatus={toggleUserStatus}
          onDeleteUser={handleDeleteUser}
          onBulkStatusChange={handleBulkStatusChange}
          onBulkRoleChange={handleBulkRoleChange}
          onBulkDelete={handleBulkDelete}
          currentUserId={appUser?.id}
        />
      ) : (
        /* Visual Cards Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredUsers.map((user) => {
            const roleMeta = ROLES_CONFIG.find(r => r.value === user.role) || ROLES_CONFIG[0];
            const isCurrentUser = appUser?.id === user.id;

            return (
              <div
                key={user.id}
                className={cn(
                  "p-5 rounded-2xl border transition-all flex flex-col justify-between group shadow-xs hover:border-[#1848A0]",
                  isDark ? "bg-[#15151A] border-[#2A2A35]" : "bg-white border-slate-200"
                )}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1848A0] to-[#0070C0] text-white flex items-center justify-center font-black text-sm shrink-0">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className={cn("text-sm font-bold tracking-tight line-clamp-1", isDark ? "text-white" : "text-slate-900")}>
                            {user.name}
                          </h3>
                          {isCurrentUser && (
                            <span className="px-1.5 py-0.2 rounded-full text-[9px] font-black uppercase tracking-wider bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
                              You
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-0.5">
                          <Mail className="w-3 h-3" />
                          <span className="truncate max-w-[170px]">{user.email}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => toggleUserStatus(user)}
                      className={cn(
                        "px-2.5 py-0.5 rounded-full text-[10px] font-bold border shrink-0 transition-colors cursor-pointer",
                        user.status === 'ACTIVE'
                          ? isDark ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" : "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : isDark ? "bg-rose-500/15 text-rose-400 border-rose-500/30" : "bg-rose-50 text-rose-700 border-rose-200"
                      )}
                    >
                      {user.status}
                    </button>
                  </div>

                  <div className="mb-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className={cn(
                        "inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border",
                        isDark ? roleMeta.badgeStyleDark : roleMeta.badgeStyleLight
                      )}>
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>{roleMeta.label}</span>
                      </span>
                      <span className="text-[11px] text-slate-400 font-medium">
                        {roleMeta.department}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      {roleMeta.description}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t dark:border-[#252530] flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-semibold font-mono">
                    ID: {user.id}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenCredentialsModal(user)}
                      className="p-1.5 rounded-lg text-amber-500 hover:bg-amber-500/10 transition-colors cursor-pointer"
                      title="Manage Login Credentials (Password & PIN)"
                    >
                      <KeyRound className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleOpenModal(user)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-[#1848A0] dark:hover:text-blue-400 hover:bg-blue-500/10 transition-colors cursor-pointer"
                      title="Edit User Profile"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Remove user "${user.name}"?`)) {
                          handleDeleteUser(user.id);
                        }
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                      title="Delete User"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Quick Credentials Management Modal */}
      {credentialsModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className={cn(
            "w-full max-w-md rounded-2xl border shadow-2xl overflow-hidden transition-all animate-in zoom-in-95 duration-150",
            isDark ? "bg-[#15151A] border-[#2A2A38] text-white" : "bg-white border-slate-200 text-slate-900"
          )}>
            <div className="flex items-center justify-between p-5 border-b dark:border-[#252530] bg-gradient-to-r from-amber-500/10 via-transparent to-transparent">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center font-bold">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold flex items-center gap-1.5">
                    User Login Credentials
                  </h3>
                  <p className="text-xs text-slate-400 font-medium">
                    {credentialsModalUser.name} ({credentialsModalUser.email})
                  </p>
                </div>
              </div>
              <button
                onClick={() => setCredentialsModalUser(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveCredentialsQuick} className="p-5 space-y-4">
              {/* User overview banner */}
              <div className={cn(
                "p-3 rounded-xl border flex items-center justify-between text-xs",
                isDark ? "bg-[#181822] border-[#282838]" : "bg-slate-50 border-slate-200"
              )}>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-black tracking-wider block">Assigned Role</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {ROLES_CONFIG.find(r => r.value === credentialsModalUser.role)?.label || credentialsModalUser.role}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 uppercase font-black tracking-wider block">Status</span>
                  <span className={cn(
                    "px-2 py-0.5 rounded-full text-[10px] font-bold inline-block",
                    credentialsModalUser.status === 'ACTIVE'
                      ? "bg-emerald-500/15 text-emerald-500"
                      : "bg-rose-500/15 text-rose-500"
                  )}>
                    {credentialsModalUser.status}
                  </span>
                </div>
              </div>

              {/* Password field */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5 text-amber-500" />
                    Login Password *
                  </label>
                  <button
                    type="button"
                    onClick={() => setCredPassword(generateStrongPassword())}
                    className="text-[11px] text-blue-500 hover:text-blue-600 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Auto-Generate
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={credPassword}
                    onChange={(e) => setCredPassword(e.target.value)}
                    placeholder="Enter login password"
                    className={cn(
                      "w-full px-3.5 py-2.5 pr-10 rounded-xl border text-xs sm:text-sm font-mono font-medium focus:outline-none focus:ring-2 focus:ring-amber-500",
                      isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Security PIN field */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <KeyRound className="w-3.5 h-3.5 text-amber-500" />
                    Field Authorization PIN (4-6 Digits)
                  </label>
                  <button
                    type="button"
                    onClick={() => setCredPin(generatePin())}
                    className="text-[11px] text-blue-500 hover:text-blue-600 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Auto-Generate
                  </button>
                </div>
                <input
                  type="text"
                  maxLength={6}
                  value={credPin}
                  onChange={(e) => setCredPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="e.g. 4892"
                  className={cn(
                    "w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-mono font-bold tracking-widest focus:outline-none focus:ring-2 focus:ring-amber-500",
                    isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                  )}
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Used by field officers for offline check-ins, quick PIN unlock, and high-security approvals.
                </p>
              </div>

              {/* Force password change toggle */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="credRequireReset"
                  checked={credRequireReset}
                  onChange={(e) => setCredRequireReset(e.target.checked)}
                  className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 cursor-pointer w-4 h-4"
                />
                <label htmlFor="credRequireReset" className="text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                  Require employee to change password on next portal login
                </label>
              </div>

              {/* Copy Shareable Card Button */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => handleCopyCredentialsCard(
                    credentialsModalUser.name,
                    credentialsModalUser.email,
                    credentialsModalUser.role,
                    credPassword,
                    credPin
                  )}
                  className={cn(
                    "w-full py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer",
                    copiedCreds 
                      ? "bg-emerald-500 text-white border-emerald-500" 
                      : isDark ? "bg-[#1C1C26] border-[#2A2A38] text-slate-200 hover:bg-[#252535]" : "bg-slate-100 border-slate-200 text-slate-800 hover:bg-slate-200"
                  )}
                >
                  {copiedCreds ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Credentials Card Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-amber-500" />
                      <span>Copy Formatted Credentials Slip</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t dark:border-[#252530]">
                <button
                  type="button"
                  onClick={() => setCredentialsModalUser(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold hover:bg-amber-700 transition-colors cursor-pointer shadow-md flex items-center gap-1.5"
                >
                  <Lock className="w-3.5 h-3.5" />
                  {saving ? 'Updating...' : 'Save Credentials'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit User Full Profile Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className={cn(
            "w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden transition-all animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col",
            isDark ? "bg-[#15151A] border-[#2A2A38] text-white" : "bg-white border-slate-200 text-slate-900"
          )}>
            <div className="flex items-center justify-between p-5 border-b dark:border-[#252530] shrink-0">
              <div>
                <h3 className="text-base font-bold">
                  {editingUser ? 'Edit User Profile & Access' : 'Add New Corporate Team Member'}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Configure corporate profile, login credentials, and assigned role permissions.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4 overflow-y-auto">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
                  Full Employee Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Aimable Nshimiyimana"
                  className={cn(
                    "w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#1848A0]",
                    isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                  )}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
                  Corporate Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="employee@hifitrading.rw"
                  className={cn(
                    "w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#1848A0]",
                    isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                  )}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
                    System Role Assignment
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as Role })}
                    className={cn(
                      "w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#1848A0] cursor-pointer",
                      isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                    )}
                  >
                    {ROLES_CONFIG.map(r => (
                      <option key={r.value} value={r.value}>{r.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
                    Account Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as UserStatus })}
                    className={cn(
                      "w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#1848A0] cursor-pointer",
                      isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                    )}
                  >
                    <option value="ACTIVE">Active Account</option>
                    <option value="INACTIVE">Suspended Account</option>
                  </select>
                </div>
              </div>

              {/* Login Credentials Section */}
              <div className={cn(
                "p-4 rounded-xl border space-y-3",
                isDark ? "bg-[#181822] border-[#282838]" : "bg-amber-50/50 border-amber-200/60"
              )}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-bold text-xs text-amber-700 dark:text-amber-400">
                    <Lock className="w-3.5 h-3.5" />
                    <span>Login Credentials Setup</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setFormData(prev => ({
                        ...prev,
                        password: generateStrongPassword(),
                        pin: generatePin()
                      }));
                    }}
                    className="text-[10px] text-blue-500 hover:text-blue-600 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Auto-Generate Both
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-400">
                      Login Password *
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        placeholder="Password"
                        className={cn(
                          "w-full px-3 py-2 pr-8 rounded-lg border text-xs font-mono font-medium focus:outline-none focus:ring-2 focus:ring-amber-500",
                          isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-white border-slate-200 text-slate-900"
                        )}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-400">
                      Security PIN (4-6 Digits)
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={formData.pin}
                      onChange={(e) => setFormData({ ...formData, pin: e.target.value.replace(/\D/g, '') })}
                      placeholder="e.g. 1234"
                      className={cn(
                        "w-full px-3 py-2 rounded-lg border text-xs font-mono font-bold tracking-widest focus:outline-none focus:ring-2 focus:ring-amber-500",
                        isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-white border-slate-200 text-slate-900"
                      )}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="modalRequireReset"
                    checked={formData.requires_password_change}
                    onChange={(e) => setFormData({ ...formData, requires_password_change: e.target.checked })}
                    className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 cursor-pointer w-3.5 h-3.5"
                  />
                  <label htmlFor="modalRequireReset" className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                    Require user to reset password on initial sign-in
                  </label>
                </div>
              </div>

              {/* Role Scope Details Preview */}
              <div className={cn(
                "p-3 rounded-xl border text-xs space-y-1.5",
                isDark ? "bg-[#181822] border-[#282838]" : "bg-blue-50/50 border-blue-100"
              )}>
                <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-200">
                  <KeyRound className="w-3.5 h-3.5 text-[#1848A0] dark:text-blue-400" />
                  <span>Authorized Duties Preview</span>
                </div>
                <p className="text-slate-500 text-[11px]">
                  {ROLES_CONFIG.find(r => r.value === formData.role)?.description}
                </p>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t dark:border-[#252530] shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-[#1848A0] text-white text-xs font-bold hover:bg-[#003880] transition-colors cursor-pointer shadow-md"
                >
                  {saving ? 'Saving...' : 'Save User Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
