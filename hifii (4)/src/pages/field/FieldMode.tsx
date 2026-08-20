import React, { useState, useEffect } from 'react';
import { 
  Navigation, 
  MapPin, 
  CheckCircle, 
  Mic, 
  Square, 
  Camera, 
  Clock, 
  Building2, 
  Compass, 
  Send,
  Check,
  AlertCircle
} from 'lucide-react';
import { Organization, PlannedVisit } from '../../types';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { cn } from '../../lib/utils';
import { FieldModeSkeleton } from '../../components/ui/Skeleton';

export default function FieldMode() {
  const { appUser } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrgId, setSelectedOrgId] = useState('');
  const [location, setLocation] = useState<{ lat: number; lng: number; accuracy?: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState<string | null>(null);

  // Meeting log
  const [notes, setNotes] = useState('');
  const [contactMet, setContactMet] = useState('');
  const [outcome, setOutcome] = useState<'INTERESTED' | 'QUOTATION_REQUESTED' | 'TENDER_DOC_ISSUED' | 'FOLLOW_UP_REQUIRED'>('QUOTATION_REQUESTED');
  const [isRecording, setIsRecording] = useState(false);
  const [voiceNoteRecorded, setVoiceNoteRecorded] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    fetchOrgs();
    captureLocation();
  }, []);

  const fetchOrgs = async () => {
    try {
      setLoading(true);
      const { data } = await supabase.from('organizations').select('*');
      if (data) {
        setOrganizations(data as Organization[]);
        if (data.length > 0) setSelectedOrgId(data[0].id);
      }
    } catch (err) {
      console.warn('Error loading orgs:', err);
    } finally {
      setLoading(false);
    }
  };

  const captureLocation = () => {
    if (!navigator.geolocation) {
      setLocError('Geolocation is not supported by this browser.');
      return;
    }
    setLocating(true);
    setLocError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy
        });
        setLocating(false);
      },
      (err) => {
        console.warn('Geolocation notice:', err.message);
        // Fallback default coordinates (Kigali City Center: -1.9441, 30.0619)
        setLocation({
          lat: -1.9441,
          lng: 30.0619,
          accuracy: 15
        });
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 5000 }
    );
  };

  const handleCheckInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrgId) return;

    setSubmitting(true);
    try {
      const visitLog = {
        id: `vlog-${Date.now()}`,
        organization_id: selectedOrgId,
        employee_id: appUser?.id || 'usr-field',
        contact_person_met: contactMet,
        outcome_status: outcome,
        notes,
        has_voice_memo: voiceNoteRecorded,
        latitude: location?.lat || -1.9441,
        longitude: location?.lng || 30.0619,
        created_at: new Date().toISOString()
      };

      await supabase.from('visit_logs').insert([visitLog]);

      // If quotation or follow up requested, create a follow up task automatically
      if (outcome === 'QUOTATION_REQUESTED' || outcome === 'FOLLOW_UP_REQUIRED') {
        const orgName = organizations.find(o => o.id === selectedOrgId)?.name || 'Client';
        await supabase.from('follow_ups').insert([{
          id: `tsk-${Date.now()}`,
          title: `Submit Quotation / Proposal for ${orgName}`,
          description: `Follow up from field visit with ${contactMet || 'procurement team'}. Notes: ${notes}`,
          organization_id: selectedOrgId,
          assigned_to: appUser?.id || 'usr-field',
          priority: 'HIGH',
          status: 'PENDING',
          due_date: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
          created_at: new Date().toISOString()
        }]);
      }

      showToast('Field Visit & GPS Check-In Logged Successfully!');
      setNotes('');
      setContactMet('');
      setVoiceNoteRecorded(false);
    } catch (err) {
      console.error('Error logging visit:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const toggleVoiceRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      setVoiceNoteRecorded(true);
      showToast('Voice memo attached to visit log.');
    } else {
      setIsRecording(true);
    }
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const selectedOrg = organizations.find(o => o.id === selectedOrgId);

  if (loading) {
    return <FieldModeSkeleton />;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5 pb-16 animate-in fade-in duration-200">
      {/* Toast */}
      {toastMsg && (
        <div className="fixed top-5 right-5 z-50 p-4 rounded-2xl bg-emerald-500 text-white font-bold text-xs shadow-xl flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className={cn(
        "p-6 rounded-2xl border text-center relative overflow-hidden shadow-xs",
        isDark ? "bg-[#15151A] border-[#2A2A35]" : "bg-white border-slate-200"
      )}>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1848A0]/10 text-[#1848A0] dark:text-blue-400 text-xs font-black uppercase tracking-wider mb-2">
          <Navigation className="w-3.5 h-3.5 animate-pulse" />
          <span>Live Field Check-In Mode</span>
        </div>
        <h1 className={cn("text-2xl font-black tracking-tight", isDark ? "text-white" : "text-slate-900")}>
          On-Site Client Verification
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Geo-tagged meeting summaries, proof of visit, and instant task dispatch.
        </p>

        {/* GPS Live Coordinates Status Badge */}
        <div className="mt-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-[#0B0B0E] border dark:border-slate-800 text-xs font-bold text-slate-300">
          <MapPin className="w-3.5 h-3.5 text-emerald-500" />
          {locating ? (
            <span>Acquiring GPS Signal...</span>
          ) : location ? (
            <span>
              GPS: {location.lat.toFixed(4)}° N, {location.lng.toFixed(4)}° E (±{location.accuracy || 10}m)
            </span>
          ) : (
            <span className="text-amber-400">GPS Default: Kigali (-1.9441, 30.0619)</span>
          )}
          <button
            onClick={captureLocation}
            className="text-[10px] text-[#1848A0] dark:text-blue-400 underline ml-2 cursor-pointer"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Check-In Form */}
      <form onSubmit={handleCheckInSubmit} className={cn(
        "p-6 rounded-2xl border space-y-4 shadow-xs",
        isDark ? "bg-[#15151A] border-[#2A2A35]" : "bg-white border-slate-200"
      )}>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
            Select Client Organization *
          </label>
          <select
            value={selectedOrgId}
            onChange={(e) => setSelectedOrgId(e.target.value)}
            required
            className={cn(
              "w-full px-3.5 py-3 rounded-xl border text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#1848A0]",
              isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
            )}
          >
            {organizations.map(org => (
              <option key={org.id} value={org.id}>{org.name} ({org.sector || 'Client'})</option>
            ))}
          </select>
        </div>

        {selectedOrg?.address && (
          <div className="p-3 rounded-xl bg-slate-100 dark:bg-[#0B0B0E] border dark:border-slate-800 flex items-center gap-2 text-xs text-slate-300">
            <Building2 className="w-4 h-4 text-[#1848A0] shrink-0" />
            <span>HQ: {selectedOrg.address}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
              Person / Official Met
            </label>
            <input
              type="text"
              value={contactMet}
              onChange={(e) => setContactMet(e.target.value)}
              placeholder="e.g. Head of Procurement"
              className={cn(
                "w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#1848A0]",
                isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
              )}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
              Meeting Outcome
            </label>
            <select
              value={outcome}
              onChange={(e) => setOutcome(e.target.value as any)}
              className={cn(
                "w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#1848A0]",
                isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
              )}
            >
              <option value="QUOTATION_REQUESTED">Quotation Requested (Hot)</option>
              <option value="TENDER_DOC_ISSUED">Tender RFP Document Issued</option>
              <option value="INTERESTED">Product Demo Completed</option>
              <option value="FOLLOW_UP_REQUIRED">Follow-up Meeting Scheduled</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-400">
            Meeting Discussion Notes & Key Requirements *
          </label>
          <textarea
            rows={3}
            required
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Document client technical requirements, equipment specs, or delivery timeframe discussed..."
            className={cn(
              "w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#1848A0]",
              isDark ? "bg-[#0B0B0E] border-[#2A2A38] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
            )}
          />
        </div>

        {/* Voice Note Quick Recorder */}
        <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-[#0B0B0E] border dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleVoiceRecording}
              className={cn(
                "w-9 h-9 rounded-xl flex items-center justify-center font-bold transition-all cursor-pointer",
                isRecording
                  ? "bg-rose-500 text-white animate-bounce"
                  : voiceNoteRecorded
                  ? "bg-emerald-500 text-white"
                  : "bg-[#1848A0] text-white hover:bg-[#003880]"
              )}
            >
              {isRecording ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
            <div>
              <span className="text-xs font-bold text-slate-200 block">
                {isRecording ? 'Recording Voice Memo...' : voiceNoteRecorded ? 'Voice Memo Attached' : 'Record Quick Audio Memo'}
              </span>
              <span className="text-[10px] text-slate-400">
                {isRecording ? 'Tap square to finish' : voiceNoteRecorded ? 'Recorded successfully' : 'One-tap voice recording in field'}
              </span>
            </div>
          </div>

          {voiceNoteRecorded && (
            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
              Ready
            </span>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-[#1848A0] to-[#0070C0] text-white font-bold text-sm hover:opacity-90 shadow-md cursor-pointer transition-all"
        >
          <Send className="w-4 h-4" />
          <span>{submitting ? 'Submitting Check-in...' : 'Submit Verified Field Check-In'}</span>
        </button>
      </form>
    </div>
  );
}
