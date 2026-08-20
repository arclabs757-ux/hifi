import React, { useState, useEffect } from 'react';
import { 
  Contact2, 
  Plus, 
  Search, 
  Phone, 
  Mail, 
  Building2, 
  MessageSquare, 
  ShieldCheck, 
  Edit3, 
  Trash2,
  Check,
  Award
} from 'lucide-react';
import { Contact, Organization } from '../types';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { cn } from '../lib/utils';
import { ContactsSkeleton } from '../components/ui/Skeleton';

export default function Contacts() {
  const { appUser } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [contacts, setContacts] = useState<Contact[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrgFilter, setSelectedOrgFilter] = useState('ALL');

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [formData, setFormData] = useState<Partial<Contact>>({
    name: '',
    organization_id: '',
    position: '',
    department: '',
    phone: '',
    whatsapp: '',
    email: '',
    is_decision_maker: true,
    relationship_strength: 'STRONG',
    notes: ''
  });
  const [saving, setSaving] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [cntRes, orgRes] = await Promise.all([
        supabase.from('contacts').select('*').order('name'),
        supabase.from('organizations').select('*').order('name')
      ]);

      if (cntRes.data) setContacts(cntRes.data as Contact[]);
      if (orgRes.data) setOrganizations(orgRes.data as Organization[]);
    } catch (err) {
      console.warn('Error loading contacts:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (cnt?: Contact) => {
    if (cnt) {
      setEditingContact(cnt);
      setFormData(cnt);
    } else {
      setEditingContact(null);
      setFormData({
        name: '',
        organization_id: organizations[0]?.id || '',
        position: '',
        department: '',
        phone: '',
        whatsapp: '',
        email: '',
        is_decision_maker: true,
        relationship_strength: 'STRONG',
        notes: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) return;

    setSaving(true);
    try {
      if (editingContact) {
        await supabase.from('contacts').update(formData).eq('id', editingContact.id);
        setContacts(prev => prev.map(c => c.id === editingContact.id ? { ...c, ...formData } : c));
        showToast('Contact updated successfully!');
      } else {
        const newContact: Contact = {
          id: `cnt-${Date.now()}`,
          name: formData.name.trim(),
          organization_id: formData.organization_id || (organizations[0]?.id ?? 'org-001'),
          position: formData.position || 'Representative',
          department: formData.department || 'Procurement',
          phone: formData.phone || '',
          whatsapp: formData.whatsapp || formData.phone || '',
          email: formData.email || '',
          is_decision_maker: formData.is_decision_maker ?? true,
          relationship_strength: formData.relationship_strength || 'STRONG',
          notes: formData.notes || '',
          created_by: appUser?.id || 'usr-system',
          created_at: new Date().toISOString()
        };
        await supabase.from('contacts').insert([newContact]);
        setContacts(prev => [newContact, ...prev]);
        showToast('New contact added!');
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error('Error saving contact:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this contact?')) return;
    try {
      await supabase.from('contacts').delete().eq('id', id);
      setContacts(prev => prev.filter(c => c.id !== id));
      showToast('Contact removed.');
    } catch (err) {
      console.error('Error deleting contact:', err);
    }
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const filteredContacts = contacts.filter(contact => {
    const matchesSearch = 
      contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (contact.position && contact.position.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (contact.email && contact.email.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesOrg = selectedOrgFilter === 'ALL' || contact.organization_id === selectedOrgFilter;
    return matchesSearch && matchesOrg;
  });

  if (loading) {
    return <ContactsSkeleton />;
  }

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Toast */}
      {toastMsg && (
        <div className="fixed top-5 right-5 z-50 p-4 rounded-2xl bg-emerald-500 text-white font-bold text-xs shadow-xl flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className={cn(
        "p-6 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs",
        isDark ? "bg-[#15151A] border-[#2A2A35]" : "bg-white border-slate-200"
      )}>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-extrabold uppercase tracking-widest bg-[#1848A0]/10 text-[#1848A0] dark:text-blue-400 px-2.5 py-0.5 rounded-full">
              Key Stakeholders
            </span>
            <span className="text-xs font-semibold text-slate-400">• {contacts.length} Decision Makers & Contacts</span>
          </div>
          <h1 className={cn("text-2xl font-black tracking-tight", isDark ? "text-white" : "text-slate-900")}>
            Directory of Key Contacts
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Procurement officers, engineers, department leads, and executive sponsors.
          </p>
        </div>

        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1848A0] text-white text-xs font-bold hover:bg-[#003880] transition-colors shadow-sm cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Contact</span>
        </button>
      </div>

      {/* Search & Filter */}
      <div className={cn(
        "p-4 rounded-2xl border flex flex-col sm:flex-row items-center gap-3 shadow-xs",
        isDark ? "bg-[#15151A] border-[#2A2A35]" : "bg-white border-slate-200"
      )}>
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search contacts by name, role, email..."
            className={cn(
              "w-full pl-9 pr-3 py-2 rounded-xl border text-xs font-medium outline-hidden transition-all",
              isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white placeholder-slate-500" : "bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400"
            )}
          />
        </div>

        <select
          value={selectedOrgFilter}
          onChange={(e) => setSelectedOrgFilter(e.target.value)}
          className={cn(
            "px-3 py-2 rounded-xl border text-xs font-bold outline-hidden transition-all w-full sm:w-auto",
            isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
          )}
        >
          <option value="ALL">All Organizations</option>
          {organizations.map(org => (
            <option key={org.id} value={org.id}>{org.name}</option>
          ))}
        </select>
      </div>

      {/* Contacts List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredContacts.map((contact) => {
          const org = organizations.find(o => o.id === contact.organization_id);
          return (
            <div
              key={contact.id}
              className={cn(
                "p-5 rounded-2xl border transition-all flex flex-col justify-between group shadow-xs hover:border-[#1848A0]",
                isDark ? "bg-[#15151A] border-[#2A2A35]" : "bg-white border-slate-200"
              )}
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1848A0] to-[#0070C0] text-white flex items-center justify-center font-black text-sm shrink-0">
                      {contact.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className={cn("text-sm font-bold tracking-tight line-clamp-1", isDark ? "text-white" : "text-slate-900")}>
                        {contact.name}
                      </h3>
                      <span className="text-[11px] text-slate-400 font-medium line-clamp-1">
                        {contact.position || 'Contact'} {contact.department ? `• ${contact.department}` : ''}
                      </span>
                    </div>
                  </div>

                  {contact.is_decision_maker && (
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 shrink-0">
                      Decision Maker
                    </span>
                  )}
                </div>

                {org && (
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#1848A0] dark:text-blue-400 mb-3 bg-[#1848A0]/5 px-2.5 py-1.5 rounded-lg border border-[#1848A0]/10">
                    <Building2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{org.name}</span>
                  </div>
                )}

                <div className="space-y-2 text-xs text-slate-400 mb-4">
                  {contact.phone && (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span className="text-slate-300 font-semibold">{contact.phone}</span>
                      </div>
                      <a
                        href={`https://wa.me/${contact.phone.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded hover:bg-emerald-500/20"
                      >
                        WhatsApp
                      </a>
                    </div>
                  )}

                  {contact.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                      <a href={`mailto:${contact.email}`} className="text-slate-300 font-semibold hover:underline truncate">{contact.email}</a>
                    </div>
                  )}

                  {contact.notes && (
                    <p className="text-[11px] text-slate-400 italic bg-slate-100 dark:bg-[#0B0B0E] p-2 rounded-lg border dark:border-slate-800 line-clamp-2">
                      "{contact.notes}"
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t dark:border-[#252530] flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Strength: <span className="text-emerald-500">{contact.relationship_strength || 'STRONG'}</span>
                </span>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenModal(contact)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-[#1848A0] dark:hover:text-blue-400 transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(contact.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className={cn(
            "w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden transition-all",
            isDark ? "bg-[#15151A] border-[#2A2A38] text-white" : "bg-white border-slate-200 text-slate-900"
          )}>
            <div className="flex items-center justify-between p-5 border-b dark:border-[#252530]">
              <h3 className="text-base font-bold">
                {editingContact ? 'Edit Contact Details' : 'Add New Key Contact'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Jean Paul Ndayisaba"
                  className={cn(
                    "w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#1848A0]",
                    isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                  )}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
                  Organization
                </label>
                <select
                  value={formData.organization_id || ''}
                  onChange={(e) => setFormData({ ...formData, organization_id: e.target.value })}
                  className={cn(
                    "w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#1848A0]",
                    isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                  )}
                >
                  {organizations.map(org => (
                    <option key={org.id} value={org.id}>{org.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
                    Position / Job Title
                  </label>
                  <input
                    type="text"
                    value={formData.position || ''}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    placeholder="e.g. Director of Procurement"
                    className={cn(
                      "w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#1848A0]",
                      isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                    )}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
                    Department
                  </label>
                  <input
                    type="text"
                    value={formData.department || ''}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    placeholder="e.g. Procurement & Logistics"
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
                    Phone / Mobile
                  </label>
                  <input
                    type="text"
                    value={formData.phone || ''}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value, whatsapp: e.target.value })}
                    placeholder="+250 788 ..."
                    className={cn(
                      "w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#1848A0]",
                      isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                    )}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
                    Email
                  </label>
                  <input
                    type="email"
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="contact@org.rw"
                    className={cn(
                      "w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#1848A0]",
                      isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                    )}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="decisionMaker"
                  checked={formData.is_decision_maker ?? true}
                  onChange={(e) => setFormData({ ...formData, is_decision_maker: e.target.checked })}
                  className="rounded border-slate-300 text-[#1848A0] focus:ring-[#1848A0]"
                />
                <label htmlFor="decisionMaker" className="text-xs font-bold text-slate-300 cursor-pointer">
                  Is Key Procurement Decision Maker
                </label>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t dark:border-[#252530]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-[#1848A0] text-white text-xs font-bold hover:bg-[#003880]"
                >
                  {saving ? 'Saving...' : 'Save Contact'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
