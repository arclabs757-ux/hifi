import React, { useState, useEffect, useMemo } from 'react';
import { 
  Building2, 
  Plus, 
  Search, 
  Phone, 
  Mail, 
  Globe, 
  MapPin, 
  Edit3, 
  Trash2, 
  ExternalLink,
  Users,
  Briefcase,
  ChevronRight,
  Filter,
  Check,
  Download,
  ArrowUpDown,
  MoreHorizontal,
  Table as TableIcon,
  LayoutGrid,
  Sparkles,
  ShieldCheck,
  Compass,
  FileSpreadsheet,
  Calendar,
  X,
  MessageSquare,
  UserCheck,
  Layers,
  Clock,
  Tag
} from 'lucide-react';
import { Organization, Contact, Priority, RelationshipStatus, PlannedVisit } from '../types';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { cn } from '../lib/utils';
import * as XLSX from 'xlsx';
import { OrganizationsSkeleton } from '../components/ui/Skeleton';

type SortField = 'name' | 'type_of_business' | 'relationship_status' | 'priority' | 'city' | 'created_at';
type SortOrder = 'asc' | 'desc';

export default function Organizations() {
  const { appUser } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [plannedVisits, setPlannedVisits] = useState<PlannedVisit[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBusinessType, setSelectedBusinessType] = useState('ALL');
  const [selectedPriority, setSelectedPriority] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  // Sorting
  const [sortField, setSortField] = useState<SortField>('created_at');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  // Slide-over Drawer for Organization 360 Detail
  const [drawerOrg, setDrawerOrg] = useState<Organization | null>(null);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrg, setEditingOrg] = useState<Organization | null>(null);
  const [formData, setFormData] = useState<Partial<Organization>>({
    name: '',
    type_of_business: '',
    phone: '',
    email: '',
    website: '',
    address: '',
    city: 'Kigali',
    district: '',
    relationship_status: 'Lead',
    priority: 'HIGH'
  });

  // Quick Add Contact from drawer
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [contactFormData, setContactFormData] = useState<Partial<Contact>>({
    name: '',
    position: '',
    department: '',
    phone: '',
    email: '',
    whatsapp: '',
    is_decision_maker: true
  });

  const [saving, setSaving] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [orgsRes, cntRes, visRes] = await Promise.all([
        supabase.from('organizations').select('*').order('created_at', { ascending: false }),
        supabase.from('contacts').select('*'),
        supabase.from('planned_visits').select('*')
      ]);

      if (orgsRes.data) setOrganizations(orgsRes.data as Organization[]);
      if (cntRes.data) setContacts(cntRes.data as Contact[]);
      if (visRes.data) setPlannedVisits(visRes.data as PlannedVisit[]);
    } catch (err) {
      console.warn('Error loading organizations:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (org?: Organization) => {
    if (org) {
      setEditingOrg(org);
      setFormData({
        name: org.name || '',
        type_of_business: org.type_of_business || org.business_type || '',
        phone: org.phone || '',
        email: org.email || '',
        website: org.website || '',
        address: org.address || '',
        city: org.city || 'Kigali',
        district: org.district || '',
        relationship_status: org.relationship_status || 'Lead',
        priority: org.priority || 'HIGH'
      });
    } else {
      setEditingOrg(null);
      setFormData({
        name: '',
        type_of_business: '',
        phone: '',
        email: '',
        website: '',
        address: '',
        city: 'Kigali',
        district: '',
        relationship_status: 'Lead',
        priority: 'HIGH'
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) return;

    setSaving(true);
    try {
      const bizType = formData.type_of_business?.trim() || '';

      if (editingOrg) {
        const updatePayload: Partial<Organization> = {
          name: formData.name.trim(),
          type_of_business: bizType,
          business_type: bizType,
          phone: formData.phone?.trim() || '',
          email: formData.email?.trim() || '',
          website: formData.website?.trim() || '',
          address: formData.address?.trim() || '',
          city: formData.city?.trim() || 'Kigali',
          district: formData.district?.trim() || '',
          relationship_status: (formData.relationship_status as RelationshipStatus) || 'Lead',
          priority: (formData.priority as Priority) || 'MEDIUM',
          updated_at: new Date().toISOString()
        };

        await supabase.from('organizations').update(updatePayload).eq('id', editingOrg.id);
        setOrganizations(prev => prev.map(o => o.id === editingOrg.id ? { ...o, ...updatePayload } : o));
        if (drawerOrg?.id === editingOrg.id) {
          setDrawerOrg({ ...drawerOrg, ...updatePayload } as Organization);
        }
        showToast('Organization updated successfully!');
      } else {
        const newOrg: Organization = {
          id: `org-${Date.now()}`,
          name: formData.name.trim(),
          type_of_business: bizType,
          business_type: bizType,
          phone: formData.phone?.trim() || '',
          email: formData.email?.trim() || '',
          website: formData.website?.trim() || '',
          address: formData.address?.trim() || '',
          city: formData.city?.trim() || 'Kigali',
          district: formData.district?.trim() || '',
          relationship_status: (formData.relationship_status as RelationshipStatus) || 'Lead',
          priority: (formData.priority as Priority) || 'MEDIUM',
          created_by: appUser?.id || 'usr-system',
          created_at: new Date().toISOString()
        };
        await supabase.from('organizations').insert([newOrg]);
        setOrganizations(prev => [newOrg, ...prev]);
        showToast('New organization registered successfully!');
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error('Error saving organization:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete ${name}? This will remove associated relationship mappings.`)) return;
    try {
      await supabase.from('organizations').delete().eq('id', id);
      setOrganizations(prev => prev.filter(o => o.id !== id));
      if (drawerOrg?.id === id) {
        setDrawerOrg(null);
      }
      showToast('Organization removed.');
    } catch (err) {
      console.error('Error deleting organization:', err);
    }
  };

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactFormData.name?.trim() || !drawerOrg) return;

    try {
      const newContact: Contact = {
        id: `cnt-${Date.now()}`,
        organization_id: drawerOrg.id,
        name: contactFormData.name.trim(),
        position: contactFormData.position?.trim() || '',
        department: contactFormData.department?.trim() || '',
        phone: contactFormData.phone?.trim() || '',
        whatsapp: contactFormData.whatsapp?.trim() || contactFormData.phone?.trim() || '',
        email: contactFormData.email?.trim() || '',
        is_decision_maker: contactFormData.is_decision_maker ?? true,
        relationship_strength: 'STRONG',
        created_by: appUser?.id || 'usr-system',
        created_at: new Date().toISOString()
      };

      await supabase.from('contacts').insert([newContact]);
      setContacts(prev => [newContact, ...prev]);
      setIsContactModalOpen(false);
      setContactFormData({
        name: '',
        position: '',
        department: '',
        phone: '',
        email: '',
        whatsapp: '',
        is_decision_maker: true
      });
      showToast('Key contact linked to organization!');
    } catch (err) {
      console.error('Error adding contact:', err);
    }
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  // Export to Excel
  const exportToExcel = () => {
    if (organizations.length === 0) {
      showToast('No organizations to export.');
      return;
    }

    const exportRows = filteredOrgs.map(org => {
      const orgContacts = contacts.filter(c => c.organization_id === org.id);
      const bizType = org.type_of_business || org.business_type || '-';
      return {
        'Organization Name': org.name,
        'Business Type': bizType,
        'Relationship Status': org.relationship_status || 'Lead',
        'Priority Tier': org.priority || 'MEDIUM',
        'Phone': org.phone || '-',
        'Email': org.email || '-',
        'Website': org.website || '-',
        'Address': org.address || '-',
        'City': org.city || 'Kigali',
        'District': org.district || '-',
        'Total Key Contacts': orgContacts.length,
        'Created Date': org.created_at ? new Date(org.created_at).toLocaleDateString() : '-'
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(exportRows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Organizations');
    XLSX.writeFile(workbook, `HIFI_ONE_Organizations_${new Date().toISOString().split('T')[0]}.xlsx`);
    showToast('Exported organization directory to Excel.');
  };

  // Distinct business types directly from database
  const businessTypes = useMemo(() => {
    const types = organizations.map(o => o.type_of_business || o.business_type).filter(Boolean) as string[];
    return Array.from(new Set(types));
  }, [organizations]);

  const filteredOrgs = useMemo(() => {
    let result = organizations.filter(org => {
      const q = searchQuery.toLowerCase();
      const bizType = (org.type_of_business || org.business_type || '').toLowerCase();
      
      const matchesSearch = 
        org.name.toLowerCase().includes(q) ||
        bizType.includes(q) ||
        (org.city && org.city.toLowerCase().includes(q)) ||
        (org.phone && org.phone.toLowerCase().includes(q)) ||
        (org.email && org.email.toLowerCase().includes(q));

      const currentOrgType = org.type_of_business || org.business_type;
      const matchesType = selectedBusinessType === 'ALL' || currentOrgType === selectedBusinessType;
      const matchesPriority = selectedPriority === 'ALL' || org.priority === selectedPriority;
      const matchesStatus = selectedStatus === 'ALL' || org.relationship_status === selectedStatus;

      return matchesSearch && matchesType && matchesPriority && matchesStatus;
    });

    result.sort((a, b) => {
      let valA: any = a[sortField] || (sortField === 'type_of_business' ? (a.business_type || '') : '');
      let valB: any = b[sortField] || (sortField === 'type_of_business' ? (b.business_type || '') : '');

      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [organizations, searchQuery, selectedBusinessType, selectedPriority, selectedStatus, sortField, sortOrder]);

  // Key KPI stats
  const totalCount = organizations.length;
  const highPriorityCount = organizations.filter(o => o.priority === 'HIGH').length;
  const customersCount = organizations.filter(o => o.relationship_status === 'Customer').length;
  const leadsCount = organizations.filter(o => o.relationship_status === 'Lead' || !o.relationship_status).length;

  if (loading) {
    return <OrganizationsSkeleton />;
  }

  return (
    <div className="space-y-5 pb-16 animate-in fade-in duration-200">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-5 right-5 z-50 p-4 rounded-2xl bg-emerald-600 text-white font-bold text-xs shadow-xl flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Top Banner & Header */}
      <div className={cn(
        "p-6 rounded-2xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xs",
        isDark ? "bg-[#15151A] border-[#2A2A35]" : "bg-white border-slate-200"
      )}>
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[11px] font-extrabold uppercase tracking-wider bg-[#1848A0]/10 text-[#1848A0] dark:text-blue-400 px-2.5 py-0.5 rounded-md">
              Enterprise Master Directory
            </span>
            <span className="text-xs font-semibold text-slate-400">
              • {filteredOrgs.length} of {totalCount} Accounts
            </span>
          </div>
          <h1 className={cn("text-2xl font-black tracking-tight", isDark ? "text-white" : "text-slate-900")}>
            Organizations & Accounts
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5 max-w-2xl">
            Central repository for client institutions, government utilities, business enterprises, and key procurement targets.
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto shrink-0">
          <button
            onClick={exportToExcel}
            className={cn(
              "flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer",
              isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-slate-300 hover:bg-[#1A1A24]" : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
            )}
            title="Export to Excel Spreadsheet"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
            <span className="hidden sm:inline">Export Excel</span>
          </button>

          <button
            onClick={() => handleOpenModal()}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1848A0] text-white text-xs font-bold hover:bg-[#003880] transition-colors shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Organization</span>
          </button>
        </div>
      </div>

      {/* KPI Overview Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className={cn(
          "p-4 rounded-xl border flex flex-col justify-between shadow-xs",
          isDark ? "bg-[#15151A] border-[#2A2A35]" : "bg-white border-slate-200"
        )}>
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Accounts</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className={cn("text-2xl font-black tracking-tight", isDark ? "text-white" : "text-slate-900")}>
              {totalCount}
            </span>
            <span className="text-[10px] font-bold text-[#1848A0] dark:text-blue-400 bg-[#1848A0]/10 px-2 py-0.5 rounded">
              Active DB
            </span>
          </div>
        </div>

        <div className={cn(
          "p-4 rounded-xl border flex flex-col justify-between shadow-xs",
          isDark ? "bg-[#15151A] border-[#2A2A35]" : "bg-white border-slate-200"
        )}>
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Tier 1 High Priority</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-black text-[#F88020]">
              {highPriorityCount}
            </span>
            <span className="text-[10px] font-bold text-[#F88020] bg-[#F88020]/10 px-2 py-0.5 rounded">
              Hot Focus
            </span>
          </div>
        </div>

        <div className={cn(
          "p-4 rounded-xl border flex flex-col justify-between shadow-xs",
          isDark ? "bg-[#15151A] border-[#2A2A35]" : "bg-white border-slate-200"
        )}>
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Active Customers</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-black text-emerald-500">
              {customersCount}
            </span>
            <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded">
              Contracted
            </span>
          </div>
        </div>

        <div className={cn(
          "p-4 rounded-xl border flex flex-col justify-between shadow-xs",
          isDark ? "bg-[#15151A] border-[#2A2A35]" : "bg-white border-slate-200"
        )}>
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Prospective Leads</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className={cn("text-2xl font-black", isDark ? "text-slate-200" : "text-slate-700")}>
              {leadsCount}
            </span>
            <span className="text-[10px] font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
              Pipeline
            </span>
          </div>
        </div>
      </div>

      {/* Search, Business Type, Status & View Mode Filters */}
      <div className={cn(
        "p-4 rounded-2xl border space-y-3 shadow-xs",
        isDark ? "bg-[#15151A] border-[#2A2A35]" : "bg-white border-slate-200"
      )}>
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by organization name, business type, city, phone or email..."
              className={cn(
                "w-full pl-9 pr-3 py-2.5 rounded-xl border text-xs font-medium outline-none transition-all",
                isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white placeholder-slate-500 focus:border-[#1848A0]" : "bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-[#1848A0]"
              )}
            />
          </div>

          {/* Filters Group */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
            {/* Business Type Filter */}
            <select
              value={selectedBusinessType}
              onChange={(e) => setSelectedBusinessType(e.target.value)}
              className={cn(
                "px-3 py-2.5 rounded-xl border text-xs font-bold outline-none transition-all",
                isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
              )}
            >
              <option value="ALL">All Business Types ({businessTypes.length})</option>
              {businessTypes.map(bType => (
                <option key={bType} value={bType}>{bType}</option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className={cn(
                "px-3 py-2.5 rounded-xl border text-xs font-bold outline-none transition-all",
                isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
              )}
            >
              <option value="ALL">All Statuses</option>
              <option value="Customer">Customer</option>
              <option value="Lead">Lead</option>
              <option value="Partner">Partner</option>
              <option value="Inactive">Inactive</option>
            </select>

            {/* Priority Filter */}
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className={cn(
                "px-3 py-2.5 rounded-xl border text-xs font-bold outline-none transition-all",
                isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
              )}
            >
              <option value="ALL">All Priorities</option>
              <option value="HIGH">High Priority</option>
              <option value="MEDIUM">Medium Priority</option>
              <option value="LOW">Low Priority</option>
            </select>

            {/* View Mode Toggle */}
            <div className={cn(
              "flex items-center p-1 rounded-xl border",
              isDark ? "bg-[#0B0B0E] border-[#2A2A38]" : "bg-slate-100 border-slate-200"
            )}>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={cn(
                  "p-1.5 rounded-lg transition-colors cursor-pointer",
                  viewMode === 'table'
                    ? "bg-[#1848A0] text-white"
                    : "text-slate-400 hover:text-slate-200"
                )}
                title="Management Table View (Default)"
              >
                <TableIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={cn(
                  "p-1.5 rounded-lg transition-colors cursor-pointer",
                  viewMode === 'grid'
                    ? "bg-[#1848A0] text-white"
                    : "text-slate-400 hover:text-slate-200"
                )}
                title="Cards Grid View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area: Default Table View or Grid */}
      {loading ? (
        <div className={cn(
          "p-12 text-center rounded-2xl border",
          isDark ? "bg-[#15151A] border-[#2A2A35]" : "bg-white border-slate-200"
        )}>
          <div className="w-8 h-8 border-3 border-[#1848A0] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs font-semibold text-slate-400">Loading organizations data from database...</p>
        </div>
      ) : filteredOrgs.length === 0 ? (
        <div className={cn(
          "p-12 text-center rounded-2xl border",
          isDark ? "bg-[#15151A] border-[#2A2A35]" : "bg-white border-slate-200"
        )}>
          <Building2 className="w-10 h-10 text-slate-400 mx-auto mb-3 opacity-60" />
          <h3 className={cn("text-base font-bold mb-1", isDark ? "text-white" : "text-slate-900")}>
            {searchQuery || selectedBusinessType !== 'ALL' || selectedPriority !== 'ALL' || selectedStatus !== 'ALL'
              ? 'No matching organizations found'
              : 'No Organizations Registered Yet'}
          </h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mb-4">
            {searchQuery || selectedBusinessType !== 'ALL' || selectedPriority !== 'ALL' || selectedStatus !== 'ALL'
              ? 'Try adjusting your search criteria or resetting filters.'
              : 'Add your first enterprise account, government agency, or corporate client to start tracking visits and tenders.'}
          </p>
          <button
            onClick={() => handleOpenModal()}
            className="px-4 py-2.5 bg-[#1848A0] text-white text-xs font-bold rounded-xl hover:bg-[#003880] transition-colors cursor-pointer shadow-sm"
          >
            + Register Organization
          </button>
        </div>
      ) : viewMode === 'table' ? (
        /* ========================================================================= */
        /* ENTERPRISE RESPONSIVE MANAGEMENT TABLE (DEFAULT)                          */
        /* ========================================================================= */
        <div className={cn(
          "rounded-2xl border shadow-xs overflow-hidden",
          isDark ? "bg-[#15151A] border-[#2A2A35]" : "bg-white border-slate-200"
        )}>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className={cn(
                  "border-b font-extrabold uppercase tracking-wider text-[11px]",
                  isDark ? "bg-[#0E0E12] border-[#2A2A35] text-slate-400" : "bg-slate-50 border-slate-200 text-slate-600"
                )}>
                  {/* Organization Name */}
                  <th 
                    onClick={() => handleSort('name')}
                    className="py-3.5 px-4 cursor-pointer hover:text-[#1848A0] transition-colors select-none"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Organization Name</span>
                      <ArrowUpDown className="w-3 h-3 opacity-60" />
                    </div>
                  </th>

                  {/* Business Type from Database */}
                  <th 
                    onClick={() => handleSort('type_of_business')}
                    className="py-3.5 px-4 cursor-pointer hover:text-[#1848A0] transition-colors select-none hidden sm:table-cell"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Business Type</span>
                      <ArrowUpDown className="w-3 h-3 opacity-60" />
                    </div>
                  </th>

                  {/* Relationship & Priority */}
                  <th 
                    onClick={() => handleSort('priority')}
                    className="py-3.5 px-4 cursor-pointer hover:text-[#1848A0] transition-colors select-none"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Status & Priority</span>
                      <ArrowUpDown className="w-3 h-3 opacity-60" />
                    </div>
                  </th>

                  {/* Direct Contact Info */}
                  <th className="py-3.5 px-4 hidden md:table-cell">
                    <span>Contact Info & Location</span>
                  </th>

                  {/* Key Contacts Count */}
                  <th className="py-3.5 px-4 text-center hidden lg:table-cell">
                    <span>Key Contacts</span>
                  </th>

                  {/* Actions Column */}
                  <th className="py-3.5 px-4 text-right">
                    <span>Actions</span>
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y dark:divide-[#252532] divide-slate-100">
                {filteredOrgs.map((org) => {
                  const orgContacts = contacts.filter(c => c.organization_id === org.id);
                  const bizType = org.type_of_business || org.business_type;

                  return (
                    <tr 
                      key={org.id}
                      onClick={() => setDrawerOrg(org)}
                      className={cn(
                        "transition-colors group cursor-pointer",
                        isDark ? "hover:bg-[#1C1C24]/80" : "hover:bg-slate-50/90",
                        drawerOrg?.id === org.id && (isDark ? "bg-[#1C1C28]" : "bg-blue-50/60")
                      )}
                    >
                      {/* Organization Name */}
                      <td className="py-3.5 px-4 align-middle">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-[#1848A0]/10 text-[#1848A0] dark:text-blue-400 flex items-center justify-center font-black text-xs shrink-0">
                            <Building2 className="w-4 h-4" />
                          </div>
                          <div>
                            <div className={cn("font-bold text-xs sm:text-sm tracking-tight line-clamp-1 group-hover:text-[#1848A0] transition-colors", isDark ? "text-white" : "text-slate-900")}>
                              {org.name}
                            </div>
                            {org.city && (
                              <div className="text-[11px] text-slate-400 font-medium line-clamp-1 sm:hidden">
                                {org.city}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Business Type directly from database */}
                      <td className="py-3.5 px-4 align-middle hidden sm:table-cell">
                        {bizType ? (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#0B0B0E] border dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200">
                            <Briefcase className="w-3.5 h-3.5 text-[#1848A0] dark:text-blue-400 shrink-0" />
                            <span>{bizType}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 font-medium">-</span>
                        )}
                      </td>

                      {/* Status & Priority Badges */}
                      <td className="py-3.5 px-4 align-middle">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {/* Relationship Badge */}
                          <span className={cn(
                            "px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wide",
                            org.relationship_status === 'Customer'
                              ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                              : org.relationship_status === 'Partner'
                              ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-400 border dark:border-slate-700"
                          )}>
                            {org.relationship_status || 'Lead'}
                          </span>

                          {/* Priority Badge */}
                          <span className={cn(
                            "px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wide",
                            org.priority === 'HIGH'
                              ? "bg-[#F88020]/10 text-[#F88020] border border-[#F88020]/20"
                              : org.priority === 'MEDIUM'
                              ? "bg-[#1848A0]/10 text-[#1848A0] dark:text-blue-400 border border-[#1848A0]/20"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-400"
                          )}>
                            {org.priority || 'MED'}
                          </span>
                        </div>
                      </td>

                      {/* Contact Info & Location */}
                      <td className="py-3.5 px-4 align-middle hidden md:table-cell">
                        <div className="space-y-1 text-[11px] text-slate-400">
                          {org.phone && (
                            <div className="flex items-center gap-1.5">
                              <Phone className="w-3 h-3 text-emerald-500 shrink-0" />
                              <a 
                                href={`tel:${org.phone}`} 
                                onClick={(e) => e.stopPropagation()} 
                                className="hover:underline font-semibold text-slate-300"
                              >
                                {org.phone}
                              </a>
                            </div>
                          )}
                          {org.email && (
                            <div className="flex items-center gap-1.5">
                              <Mail className="w-3 h-3 text-blue-400 shrink-0" />
                              <a 
                                href={`mailto:${org.email}`} 
                                onClick={(e) => e.stopPropagation()} 
                                className="hover:underline truncate max-w-[160px] text-slate-300"
                              >
                                {org.email}
                              </a>
                            </div>
                          )}
                          {org.address && (
                            <div className="flex items-center gap-1.5 text-slate-400">
                              <MapPin className="w-3 h-3 shrink-0" />
                              <span className="truncate max-w-[160px]">{org.address}</span>
                            </div>
                          )}
                          {!org.phone && !org.email && !org.address && (
                            <span className="text-slate-500">-</span>
                          )}
                        </div>
                      </td>

                      {/* Key Contacts Count */}
                      <td className="py-3.5 px-4 align-middle text-center hidden lg:table-cell">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#0B0B0E] border dark:border-slate-800 text-slate-300 font-bold text-xs">
                          <Users className="w-3.5 h-3.5 text-[#F88020]" />
                          <span>{orgContacts.length}</span>
                        </div>
                      </td>

                      {/* Action Buttons */}
                      <td className="py-3.5 px-4 align-middle text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1">
                          {org.website && (
                            <a
                              href={org.website.startsWith('http') ? org.website : `https://${org.website}`}
                              target="_blank"
                              rel="noreferrer"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-[#1848A0] dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-[#252532] transition-colors cursor-pointer"
                              title="Visit Organization Website"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          )}
                          <button
                            onClick={() => handleOpenModal(org)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-[#1848A0] dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-[#252532] transition-colors cursor-pointer"
                            title="Edit Organization Details"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(org.id, org.name)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                            title="Delete Organization"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Table Footer with Summary */}
          <div className={cn(
            "p-3.5 border-t flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400",
            isDark ? "bg-[#0E0E12] border-[#2A2A35]" : "bg-slate-50 border-slate-200"
          )}>
            <span>Showing {filteredOrgs.length} of {totalCount} total organizations</span>
            <span className="font-semibold text-[11px] text-slate-400">Click any row to open the 360° Management Drawer</span>
          </div>
        </div>
      ) : (
        /* ========================================================================= */
        /* CARDS GRID VIEW OPTION                                                   */
        /* ========================================================================= */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredOrgs.map((org) => {
            const orgContacts = contacts.filter(c => c.organization_id === org.id);
            const bizType = org.type_of_business || org.business_type;

            return (
              <div
                key={org.id}
                onClick={() => setDrawerOrg(org)}
                className={cn(
                  "p-5 rounded-2xl border transition-all flex flex-col justify-between group shadow-xs hover:border-[#1848A0] cursor-pointer",
                  isDark ? "bg-[#15151A] border-[#2A2A35]" : "bg-white border-slate-200"
                )}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#1848A0]/10 text-[#1848A0] dark:text-blue-400 flex items-center justify-center font-black text-sm shrink-0">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className={cn("text-sm font-bold tracking-tight line-clamp-1 group-hover:text-[#1848A0] transition-colors", isDark ? "text-white" : "text-slate-900")}>
                          {org.name}
                        </h3>
                        {bizType && (
                          <span className="text-[11px] text-slate-400 font-medium line-clamp-1">
                            {bizType}
                          </span>
                        )}
                      </div>
                    </div>

                    <span className={cn(
                      "px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase shrink-0",
                      org.priority === 'HIGH' ? "bg-[#F88020]/10 text-[#F88020]" : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                    )}>
                      {org.priority || 'STANDARD'}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs text-slate-400 mb-4">
                    {bizType && (
                      <div className="flex items-center gap-2">
                        <Briefcase className="w-3.5 h-3.5 text-[#1848A0] dark:text-blue-400 shrink-0" />
                        <span className="truncate font-semibold text-slate-300">{bizType}</span>
                      </div>
                    )}
                    {org.address && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{org.address}</span>
                      </div>
                    )}
                    {org.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <a 
                          href={`tel:${org.phone}`} 
                          onClick={(e) => e.stopPropagation()} 
                          className="hover:underline text-slate-300 font-semibold"
                        >
                          {org.phone}
                        </a>
                      </div>
                    )}
                    {org.email && (
                      <div className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                        <a 
                          href={`mailto:${org.email}`} 
                          onClick={(e) => e.stopPropagation()} 
                          className="hover:underline truncate text-slate-300 font-semibold"
                        >
                          {org.email}
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t dark:border-[#252530] flex items-center justify-between" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
                    <Users className="w-3.5 h-3.5 text-[#F88020]" />
                    <span>{orgContacts.length} Contacts</span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenModal(org)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-[#1848A0] dark:hover:text-blue-400 transition-colors cursor-pointer"
                      title="Edit Organization"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(org.id, org.name)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                      title="Delete Organization"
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

      {/* ========================================================================= */}
      {/* 360° ORGANIZATION MANAGEMENT SLIDE-OVER DRAWER                            */}
      {/* ========================================================================= */}
      {drawerOrg && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className={cn(
            "w-full max-w-xl h-full border-l shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-200",
            isDark ? "bg-[#121217] border-[#2A2A38] text-white" : "bg-white border-slate-200 text-slate-900"
          )}>
            {/* Drawer Top Header */}
            <div>
              <div className="p-6 border-b dark:border-[#252532] flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#1848A0]/10 text-[#1848A0] dark:text-blue-400 flex items-center justify-center font-black text-base shrink-0">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={cn(
                        "px-2 py-0.5 rounded text-[10px] font-extrabold uppercase",
                        drawerOrg.relationship_status === 'Customer' ? "bg-emerald-500/10 text-emerald-500" : "bg-blue-500/10 text-blue-400"
                      )}>
                        {drawerOrg.relationship_status || 'Lead'}
                      </span>
                      <span className={cn(
                        "px-2 py-0.5 rounded text-[10px] font-extrabold uppercase",
                        drawerOrg.priority === 'HIGH' ? "bg-[#F88020]/10 text-[#F88020]" : "bg-slate-100 dark:bg-slate-800 text-slate-400"
                      )}>
                        {drawerOrg.priority || 'MEDIUM'} Priority
                      </span>
                    </div>
                    <h2 className={cn("text-xl font-black tracking-tight", isDark ? "text-white" : "text-slate-900")}>
                      {drawerOrg.name}
                    </h2>
                    {(drawerOrg.type_of_business || drawerOrg.business_type) && (
                      <p className="text-xs text-slate-400 font-medium mt-0.5">
                        {drawerOrg.type_of_business || drawerOrg.business_type}
                      </p>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => setDrawerOrg(null)}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Action Toolbar */}
              <div className="p-4 border-b dark:border-[#252532] bg-slate-50 dark:bg-[#0B0B0E] flex flex-wrap items-center gap-2">
                <button
                  onClick={() => handleOpenModal(drawerOrg)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-xs font-bold hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Profile</span>
                </button>

                <button
                  onClick={() => setIsContactModalOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1848A0] text-white text-xs font-bold hover:bg-[#003880] transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Key Contact</span>
                </button>

                {drawerOrg.website && (
                  <a
                    href={drawerOrg.website.startsWith('http') ? drawerOrg.website : `https://${drawerOrg.website}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border dark:border-slate-800 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition-colors"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Website</span>
                  </a>
                )}
              </div>

              {/* Drawer Body Content */}
              <div className="p-6 space-y-6">
                {/* Organization Details Grid */}
                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-3">
                    Corporate Profile & Database Properties
                  </h4>
                  <div className={cn(
                    "p-4 rounded-xl border space-y-2.5 text-xs",
                    isDark ? "bg-[#181820] border-[#2A2A38]" : "bg-slate-50 border-slate-200"
                  )}>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 font-medium">Business Type</span>
                      <span className="font-bold">{drawerOrg.type_of_business || drawerOrg.business_type || '-'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 font-medium">Headquarters City</span>
                      <span className="font-bold">{drawerOrg.city || '-'}</span>
                    </div>
                    {drawerOrg.district && (
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 font-medium">District</span>
                        <span className="font-bold">{drawerOrg.district}</span>
                      </div>
                    )}
                    {drawerOrg.address && (
                      <div className="flex items-start justify-between gap-4">
                        <span className="text-slate-400 font-medium shrink-0">Physical Address</span>
                        <span className="font-semibold text-right">{drawerOrg.address}</span>
                      </div>
                    )}
                    {drawerOrg.phone && (
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 font-medium">Primary Phone</span>
                        <a href={`tel:${drawerOrg.phone}`} className="font-bold text-emerald-500 hover:underline">
                          {drawerOrg.phone}
                        </a>
                      </div>
                    )}
                    {drawerOrg.email && (
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 font-medium">Primary Email</span>
                        <a href={`mailto:${drawerOrg.email}`} className="font-bold text-blue-400 hover:underline">
                          {drawerOrg.email}
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                {/* Key Decision Makers & Contacts */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                      Key Decision Makers ({contacts.filter(c => c.organization_id === drawerOrg.id).length})
                    </h4>
                    <button
                      onClick={() => setIsContactModalOpen(true)}
                      className="text-xs font-bold text-[#1848A0] dark:text-blue-400 hover:underline cursor-pointer"
                    >
                      + Link Person
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {contacts.filter(c => c.organization_id === drawerOrg.id).length === 0 ? (
                      <div className={cn(
                        "p-5 text-center rounded-xl border text-xs text-slate-400",
                        isDark ? "bg-[#181820] border-[#2A2A38]" : "bg-slate-50 border-slate-200"
                      )}>
                        No designated executive contacts recorded for this account.
                      </div>
                    ) : (
                      contacts.filter(c => c.organization_id === drawerOrg.id).map(contact => (
                        <div
                          key={contact.id}
                          className={cn(
                            "p-3.5 rounded-xl border flex items-center justify-between gap-3 shadow-xs",
                            isDark ? "bg-[#181820] border-[#2A2A38]" : "bg-white border-slate-200"
                          )}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-[#F88020]/10 text-[#F88020] flex items-center justify-center font-black text-xs shrink-0">
                              {contact.name.charAt(0)}
                            </div>
                            <div>
                              <div className="font-bold text-xs">{contact.name}</div>
                              <div className="text-[11px] text-slate-400">
                                {contact.position || 'Representative'} {contact.department ? `• ${contact.department}` : ''}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {contact.phone && (
                              <a
                                href={`tel:${contact.phone}`}
                                className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20"
                                title="Call Contact"
                              >
                                <Phone className="w-3.5 h-3.5" />
                              </a>
                            )}
                            {contact.email && (
                              <a
                                href={`mailto:${contact.email}`}
                                className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20"
                                title="Send Email"
                              >
                                <Mail className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Visit History / Scheduled Engagements */}
                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-3">
                    Field Engagements & Visit Logs
                  </h4>
                  <div className="space-y-2">
                    {plannedVisits.filter(v => v.organization_id === drawerOrg.id).length === 0 ? (
                      <div className={cn(
                        "p-4 text-center rounded-xl border text-xs text-slate-400",
                        isDark ? "bg-[#181820] border-[#2A2A38]" : "bg-slate-50 border-slate-200"
                      )}>
                        No field visits recorded for this account.
                      </div>
                    ) : (
                      plannedVisits.filter(v => v.organization_id === drawerOrg.id).map(visit => (
                        <div
                          key={visit.id}
                          className={cn(
                            "p-3 rounded-xl border flex items-center justify-between text-xs",
                            isDark ? "bg-[#181820] border-[#2A2A38]" : "bg-white border-slate-200"
                          )}
                        >
                          <div>
                            <div className="font-bold">{visit.purpose}</div>
                            <div className="text-[11px] text-slate-400">{visit.planned_date}</div>
                          </div>
                          <span className={cn(
                            "px-2 py-0.5 rounded text-[10px] font-bold",
                            visit.status === 'COMPLETED' ? "bg-emerald-500/10 text-emerald-500" : "bg-blue-500/10 text-blue-400"
                          )}>
                            {visit.status}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Drawer Bottom Close */}
            <div className="p-4 border-t dark:border-[#252532] bg-slate-50 dark:bg-[#0E0E12] flex items-center justify-between">
              <span className="text-[11px] text-slate-400">ID: {drawerOrg.id}</span>
              <button
                onClick={() => setDrawerOrg(null)}
                className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold hover:bg-slate-300 dark:hover:bg-slate-700 cursor-pointer"
              >
                Close Drawer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Add Contact Modal from Drawer */}
      {isContactModalOpen && drawerOrg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className={cn(
            "w-full max-w-md rounded-2xl border shadow-2xl p-5 space-y-4",
            isDark ? "bg-[#15151A] border-[#2A2A38] text-white" : "bg-white border-slate-200 text-slate-900"
          )}>
            <div className="flex items-center justify-between border-b dark:border-[#252532] pb-3">
              <h3 className="text-base font-bold">Add Contact to {drawerOrg.name}</h3>
              <button onClick={() => setIsContactModalOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleSaveContact} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-400 mb-1 uppercase tracking-wider text-[10px]">Contact Full Name *</label>
                <input
                  type="text"
                  required
                  value={contactFormData.name || ''}
                  onChange={(e) => setContactFormData({ ...contactFormData, name: e.target.value })}
                  placeholder="e.g. Jean Pierre Habimana"
                  className={cn(
                    "w-full px-3.5 py-2 rounded-xl border font-medium outline-none",
                    isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-400 mb-1 uppercase tracking-wider text-[10px]">Position / Role</label>
                  <input
                    type="text"
                    value={contactFormData.position || ''}
                    onChange={(e) => setContactFormData({ ...contactFormData, position: e.target.value })}
                    placeholder="Head of Procurement"
                    className={cn(
                      "w-full px-3.5 py-2 rounded-xl border font-medium outline-none",
                      isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                    )}
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-400 mb-1 uppercase tracking-wider text-[10px]">Department</label>
                  <input
                    type="text"
                    value={contactFormData.department || ''}
                    onChange={(e) => setContactFormData({ ...contactFormData, department: e.target.value })}
                    placeholder="Logistics"
                    className={cn(
                      "w-full px-3.5 py-2 rounded-xl border font-medium outline-none",
                      isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                    )}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-400 mb-1 uppercase tracking-wider text-[10px]">Direct Phone</label>
                  <input
                    type="text"
                    value={contactFormData.phone || ''}
                    onChange={(e) => setContactFormData({ ...contactFormData, phone: e.target.value })}
                    placeholder="+250 788 ..."
                    className={cn(
                      "w-full px-3.5 py-2 rounded-xl border font-medium outline-none",
                      isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                    )}
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-400 mb-1 uppercase tracking-wider text-[10px]">Email Address</label>
                  <input
                    type="email"
                    value={contactFormData.email || ''}
                    onChange={(e) => setContactFormData({ ...contactFormData, email: e.target.value })}
                    placeholder="jpierre@company.rw"
                    className={cn(
                      "w-full px-3.5 py-2 rounded-xl border font-medium outline-none",
                      isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                    )}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t dark:border-[#252532]">
                <button
                  type="button"
                  onClick={() => setIsContactModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#1848A0] text-white font-bold hover:bg-[#003880] cursor-pointer"
                >
                  Link Contact
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create / Edit Organization Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className={cn(
            "w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden transition-all",
            isDark ? "bg-[#15151A] border-[#2A2A38] text-white" : "bg-white border-slate-200 text-slate-900"
          )}>
            <div className="flex items-center justify-between p-5 border-b dark:border-[#252530]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#1848A0]/10 text-[#1848A0] dark:text-blue-400 flex items-center justify-center font-bold">
                  <Building2 className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold">
                  {editingOrg ? 'Edit Organization' : 'Create New Organization'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
                  Organization Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Rwanda Energy Group (REG)"
                  className={cn(
                    "w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#1848A0]",
                    isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                  )}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
                    Business Type
                  </label>
                  <input
                    type="text"
                    value={formData.type_of_business || ''}
                    onChange={(e) => setFormData({ ...formData, type_of_business: e.target.value })}
                    placeholder="e.g. Government, Commercial, Healthcare"
                    className={cn(
                      "w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#1848A0]",
                      isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                    )}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
                    City / Province
                  </label>
                  <input
                    type="text"
                    value={formData.city || 'Kigali'}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="Kigali"
                    className={cn(
                      "w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#1848A0]",
                      isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                    )}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
                    Relationship Status
                  </label>
                  <select
                    value={formData.relationship_status || 'Lead'}
                    onChange={(e) => setFormData({ ...formData, relationship_status: e.target.value as RelationshipStatus })}
                    className={cn(
                      "w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#1848A0]",
                      isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                    )}
                  >
                    <option value="Lead">Lead</option>
                    <option value="Customer">Customer</option>
                    <option value="Partner">Partner</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
                    Priority Tier
                  </label>
                  <select
                    value={formData.priority || 'HIGH'}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value as Priority })}
                    className={cn(
                      "w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#1848A0]",
                      isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                    )}
                  >
                    <option value="HIGH">High Priority (Tier 1)</option>
                    <option value="MEDIUM">Medium Priority (Tier 2)</option>
                    <option value="LOW">Low Priority (Standard)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
                    Official Phone
                  </label>
                  <input
                    type="text"
                    value={formData.phone || ''}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+250 788 ..."
                    className={cn(
                      "w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#1848A0]",
                      isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                    )}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
                    Official Email
                  </label>
                  <input
                    type="email"
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="info@company.rw"
                    className={cn(
                      "w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#1848A0]",
                      isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                    )}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
                    Website URL
                  </label>
                  <input
                    type="text"
                    value={formData.website || ''}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    placeholder="https://company.rw"
                    className={cn(
                      "w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#1848A0]",
                      isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                    )}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
                    Headquarters Physical Address
                  </label>
                  <input
                    type="text"
                    value={formData.address || ''}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="KN 82 St, Nyarugenge, Kigali"
                    className={cn(
                      "w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#1848A0]",
                      isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                    )}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t dark:border-[#252530]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-[#1848A0] text-white text-xs font-bold hover:bg-[#003880] transition-colors cursor-pointer shadow-sm"
                >
                  {saving ? 'Saving...' : 'Save Organization'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
