import React, { useState } from 'react';
import { X, Calendar, MapPin } from 'lucide-react';
import { Organization, AppUser, Priority, PlannedVisit } from '../../types';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { cn } from '../../lib/utils';

export interface QuickVisitModalProps {
  isOpen?: boolean;
  onClose: () => void;
  onSaved?: (visit: PlannedVisit) => void;
  onVisitCreated?: () => void;
  organizations?: Organization[];
  executives?: AppUser[];
}

export default function QuickVisitModal({
  isOpen = true,
  onClose,
  onSaved,
  onVisitCreated,
  organizations = [],
  executives = []
}: QuickVisitModalProps) {
  const { appUser } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [purpose, setPurpose] = useState('');
  const [organizationId, setOrganizationId] = useState(organizations[0]?.id || '');
  const [employeeId, setEmployeeId] = useState(appUser?.id || executives[0]?.id || '');
  const [plannedDate, setPlannedDate] = useState(new Date().toISOString().split('T')[0]);
  const [plannedStartTime, setPlannedStartTime] = useState('10:00 AM');
  const [estimatedDuration, setEstimatedDuration] = useState(45);
  const [priority, setPriority] = useState<Priority>('HIGH');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  if (isOpen === false) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!purpose.trim()) return;

    setSaving(true);
    try {
      const newVisit: Partial<PlannedVisit> = {
        id: `vst-${Date.now()}`,
        purpose: purpose.trim(),
        organization_id: organizationId || (organizations[0]?.id ?? 'org-001'),
        employee_id: employeeId || (appUser?.id ?? 'usr-officer'),
        planned_date: plannedDate,
        planned_start_time: plannedStartTime,
        estimated_duration: Number(estimatedDuration) || 45,
        priority,
        assignment_type: 'SELF_PLANNED',
        status: 'PLANNED',
        notes: notes.trim(),
        created_at: new Date().toISOString()
      };

      await supabase.from('planned_visits').insert([newVisit]);
      if (onSaved) onSaved(newVisit as PlannedVisit);
      if (onVisitCreated) onVisitCreated();
      onClose();
    } catch (err) {
      console.error('Error creating planned visit:', err);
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
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-[#1848A0] dark:text-blue-400 flex items-center justify-center font-bold">
              <Calendar className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold">Schedule Field Visit</h3>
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
              Visit Purpose / Goal *
            </label>
            <input
              type="text"
              required
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="e.g. Tender pre-bid clarification & stakeholder briefing"
              className={cn(
                "w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#1848A0]",
                isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
              )}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
                Target Organization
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
                Field Officer
              </label>
              <select
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
                Planned Date
              </label>
              <input
                type="date"
                value={plannedDate}
                onChange={(e) => setPlannedDate(e.target.value)}
                className={cn(
                  "w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#1848A0]",
                  isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                )}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
                Time
              </label>
              <input
                type="text"
                value={plannedStartTime}
                onChange={(e) => setPlannedStartTime(e.target.value)}
                placeholder="10:00 AM"
                className={cn(
                  "w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#1848A0]",
                  isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                )}
              />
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
                <option value="HIGH">High Priority</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
              Meeting Notes / Agenda
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Preparation notes, required sample units or docs..."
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
              {saving ? 'Scheduling...' : 'Confirm Planned Visit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
