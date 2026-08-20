import React, { useState } from 'react';
import { X, CheckCircle, Clock } from 'lucide-react';
import { Organization, AppUser, Priority, FollowUp } from '../../types';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { cn } from '../../lib/utils';

export interface QuickTaskModalProps {
  isOpen?: boolean;
  onClose: () => void;
  onSaved?: (task: FollowUp) => void;
  onTaskCreated?: () => void;
  organizations?: Organization[];
  executives?: AppUser[];
}

export default function QuickTaskModal({
  isOpen = true,
  onClose,
  onSaved,
  onTaskCreated,
  organizations = [],
  executives = []
}: QuickTaskModalProps) {
  const { appUser } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [organizationId, setOrganizationId] = useState(organizations[0]?.id || '');
  const [assignedTo, setAssignedTo] = useState(appUser?.id || executives[0]?.id || '');
  const [priority, setPriority] = useState<Priority>('HIGH');
  const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [saving, setSaving] = useState(false);

  if (isOpen === false) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setSaving(true);
    try {
      const newTask: Partial<FollowUp> = {
        id: `tsk-${Date.now()}`,
        title: title.trim(),
        description: description.trim(),
        organization_id: organizationId || (organizations[0]?.id ?? 'org-001'),
        assigned_to: assignedTo || (appUser?.id ?? 'usr-officer'),
        priority,
        due_date: dueDate,
        status: 'PENDING',
        created_by: appUser?.id || 'usr-officer',
        created_at: new Date().toISOString()
      };

      await supabase.from('follow_ups').insert([newTask]);
      if (onSaved) onSaved(newTask as FollowUp);
      if (onTaskCreated) onTaskCreated();
      onClose();
    } catch (err) {
      console.error('Error creating follow up:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className={cn(
        "w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden transition-all",
        isDark ? "bg-[#15151A] border-[#2A2A38] text-white" : "bg-white border-slate-200 text-slate-900"
      )}>
        <div className="flex items-center justify-between p-5 border-b dark:border-[#252530]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold">
              <Clock className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold">Add Follow-up Action Item</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
              Task Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Send formal price quotation for tender RFP"
              className={cn(
                "w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#1848A0]",
                isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
              )}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
                Organization
              </label>
              <select
                value={organizationId}
                onChange={(e) => setOrganizationId(e.target.value)}
                className={cn(
                  "w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#1848A0]",
                  isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                )}
              >
                {organizations.map(org => (
                  <option key={org.id} value={org.id}>{org.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className={cn(
                  "w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#1848A0]",
                  isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                )}
              >
                <option value="HIGH">High Priority (Tier 1)</option>
                <option value="MEDIUM">Medium Priority</option>
                <option value="LOW">Low Priority</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className={cn(
                  "w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#1848A0]",
                  isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                )}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
                Assignee
              </label>
              <select
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                className={cn(
                  "w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#1848A0]",
                  isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                )}
              >
                {executives.map(exec => (
                  <option key={exec.id} value={exec.id}>{exec.name} ({exec.role.replace(/_/g, ' ')})</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
              Details / Notes
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Additional specifics regarding this task..."
              className={cn(
                "w-full px-3.5 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#1848A0]",
                isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
              )}
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t dark:border-[#252530]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-[#1848A0] text-white text-xs font-bold hover:bg-[#003880] transition-colors"
            >
              {saving ? 'Saving...' : 'Create Action Item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
