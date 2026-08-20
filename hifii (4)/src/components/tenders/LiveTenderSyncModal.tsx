import React, { useState } from 'react';
import { 
  X, 
  Globe2, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  Search, 
  SlidersHorizontal, 
  Layers, 
  Building2, 
  ExternalLink, 
  Sparkles, 
  Cpu, 
  Armchair, 
  Zap, 
  ArrowRight,
  ShieldCheck,
  Check
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { cn } from '../../lib/utils';
import { MONITORED_PORTALS, TARGET_SECTORS_KEYWORDS, fetchLiveTendersFromAllSources, PortalSourceConfig } from '../../lib/tenderCrawlerService';
import { Tender } from '../../types';

interface LiveTenderSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingTenders: Tender[];
  onSyncComplete: (newTenders: Tender[]) => Promise<void>;
}

export default function LiveTenderSyncModal({
  isOpen,
  onClose,
  existingTenders,
  onSyncComplete
}: LiveTenderSyncModalProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [activeTab, setActiveTab] = useState<'sync' | 'portals' | 'keywords'>('sync');
  const [selectedPortals, setSelectedPortals] = useState<string[]>(MONITORED_PORTALS.map(p => p.id));
  const [portalCategoryTab, setPortalCategoryTab] = useState<string>('ALL');
  const [selectedCategories, setSelectedCategories] = useState<{
    it: boolean;
    furniture: boolean;
    electronics: boolean;
  }>({
    it: true,
    furniture: true,
    electronics: true
  });

  const [scanning, setScanning] = useState(false);
  const [scanResults, setScanResults] = useState<Tender[]>([]);
  const [hasScanned, setHasScanned] = useState(false);
  const [importing, setImporting] = useState(false);
  const [selectedToImport, setSelectedToImport] = useState<string[]>([]);
  const [syncSuccessMsg, setSyncSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleTogglePortal = (id: string) => {
    setSelectedPortals(prev => 
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  const handleSelectAllPortals = () => {
    if (selectedPortals.length === MONITORED_PORTALS.length) {
      setSelectedPortals([]);
    } else {
      setSelectedPortals(MONITORED_PORTALS.map(p => p.id));
    }
  };

  const handleStartLiveScan = async () => {
    setScanning(true);
    setHasScanned(false);
    setSyncSuccessMsg(null);
    setScanResults([]);

    try {
      const existingRefs = existingTenders.map(t => t.tender_reference_no);
      const fetched = await fetchLiveTendersFromAllSources(existingRefs);

      // Filter by selected categories
      const filtered = fetched.filter(t => {
        const text = `${t.tender_name} ${t.remarks} ${t.source}`.toLowerCase();
        
        const itMatch = selectedCategories.it && TARGET_SECTORS_KEYWORDS.IT.some(k => text.includes(k.toLowerCase()));
        const furnMatch = selectedCategories.furniture && TARGET_SECTORS_KEYWORDS.FURNITURE.some(k => text.includes(k.toLowerCase()));
        const elecMatch = selectedCategories.electronics && TARGET_SECTORS_KEYWORDS.ELECTRONICS.some(k => text.includes(k.toLowerCase()));

        return itMatch || furnMatch || elecMatch;
      });

      setScanResults(filtered);
      setSelectedToImport(filtered.map(t => t.id));
      setHasScanned(true);
    } catch (err) {
      console.error('Scan error:', err);
    } finally {
      setScanning(false);
    }
  };

  const handleToggleSelectTender = (id: string) => {
    setSelectedToImport(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleConfirmImport = async () => {
    const toImport = scanResults.filter(t => selectedToImport.includes(t.id));
    if (toImport.length === 0) return;

    setImporting(true);
    try {
      await onSyncComplete(toImport);
      setSyncSuccessMsg(`Successfully imported ${toImport.length} verified live tenders into HIFI ONE!`);
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err) {
      console.error('Failed to import live tenders:', err);
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
      <div className={cn(
        "relative w-full max-w-4xl rounded-2xl shadow-2xl border flex flex-col max-h-[92vh] overflow-hidden transition-all",
        isDark ? "bg-[#15151A] border-[#2A2A35] text-slate-100" : "bg-white border-slate-200 text-slate-900"
      )}>
        
        {/* Header */}
        <div className={cn(
          "px-6 py-4 border-b flex items-center justify-between shrink-0",
          isDark ? "border-[#22222E] bg-[#1A1A22]" : "border-slate-100 bg-slate-50/80"
        )}>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-[#1848A0] to-[#0070C0] text-white shadow-md shadow-blue-500/20">
              <Globe2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  Live Rwanda Tender Scraper & Aggregator
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  Live Feeds Connected
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Automated multi-portal crawler for IT Hardware, Office Furniture, and Commercial Electronics
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={cn(
              "p-2 rounded-lg transition-colors",
              isDark ? "text-slate-400 hover:text-white hover:bg-[#22222E]" : "text-slate-500 hover:text-slate-900 hover:bg-slate-100"
            )}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className={cn(
          "px-6 pt-2 border-b flex items-center gap-2 text-xs font-semibold shrink-0",
          isDark ? "border-[#22222E] bg-[#15151A]" : "border-slate-100 bg-white"
        )}>
          <button
            type="button"
            onClick={() => setActiveTab('sync')}
            className={cn(
              "py-2.5 px-3.5 border-b-2 flex items-center gap-2 transition-all",
              activeTab === 'sync'
                ? "border-[#1848A0] text-[#1848A0] dark:text-blue-400 font-bold"
                : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
            )}
          >
            <Sparkles className="w-4 h-4 text-[#F88020]" />
            Live Scan & Ingestion
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('portals')}
            className={cn(
              "py-2.5 px-3.5 border-b-2 flex items-center gap-2 transition-all",
              activeTab === 'portals'
                ? "border-[#1848A0] text-[#1848A0] dark:text-blue-400 font-bold"
                : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
            )}
          >
            <Globe2 className="w-4 h-4" />
            Monitored Portals ({MONITORED_PORTALS.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('keywords')}
            className={cn(
              "py-2.5 px-3.5 border-b-2 flex items-center gap-2 transition-all",
              activeTab === 'keywords'
                ? "border-[#1848A0] text-[#1848A0] dark:text-blue-400 font-bold"
                : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
            )}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Keywords & Sector Filters
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {syncSuccessMsg && (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>{syncSuccessMsg}</span>
            </div>
          )}

          {/* TAB 1: LIVE SCAN & INGESTION */}
          {activeTab === 'sync' && (
            <div className="space-y-6 animate-in fade-in-50 duration-150">
              
              {/* Sector Selection Cards */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
                  Select Target Business Sectors for Live Aggregation
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  
                  {/* 1. IT Hardware */}
                  <div 
                    onClick={() => setSelectedCategories(p => ({ ...p, it: !p.it }))}
                    className={cn(
                      "p-3.5 rounded-xl border cursor-pointer transition-all flex items-start gap-3",
                      selectedCategories.it 
                        ? isDark ? "bg-blue-500/10 border-blue-500/50" : "bg-blue-50/80 border-blue-300 shadow-xs"
                        : isDark ? "bg-[#181822] border-[#262632] opacity-60" : "bg-slate-50 border-slate-200 opacity-60"
                    )}
                  >
                    <div className={cn(
                      "p-2 rounded-lg shrink-0",
                      selectedCategories.it ? "bg-[#1848A0] text-white" : "bg-slate-200 dark:bg-slate-700 text-slate-500"
                    )}>
                      <Cpu className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">IT & Infrastructure</span>
                        <input 
                          type="checkbox" 
                          checked={selectedCategories.it} 
                          onChange={() => {}} 
                          className="rounded text-blue-600 pointer-events-none" 
                        />
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-tight">
                        Laptops, Desktops, Servers, Cisco switches, Datacenters, CCTV
                      </p>
                    </div>
                  </div>

                  {/* 2. Furniture & Installation */}
                  <div 
                    onClick={() => setSelectedCategories(p => ({ ...p, furniture: !p.furniture }))}
                    className={cn(
                      "p-3.5 rounded-xl border cursor-pointer transition-all flex items-start gap-3",
                      selectedCategories.furniture 
                        ? isDark ? "bg-amber-500/10 border-amber-500/50" : "bg-amber-50/80 border-amber-300 shadow-xs"
                        : isDark ? "bg-[#181822] border-[#262632] opacity-60" : "bg-slate-50 border-slate-200 opacity-60"
                    )}
                  >
                    <div className={cn(
                      "p-2 rounded-lg shrink-0",
                      selectedCategories.furniture ? "bg-[#F88020] text-white" : "bg-slate-200 dark:bg-slate-700 text-slate-500"
                    )}>
                      <Armchair className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">Furniture & Fitouts</span>
                        <input 
                          type="checkbox" 
                          checked={selectedCategories.furniture} 
                          onChange={() => {}} 
                          className="rounded text-amber-600 pointer-events-none" 
                        />
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-tight">
                        Workstations, Ergonomic chairs, Boardroom tables, Partitions
                      </p>
                    </div>
                  </div>

                  {/* 3. Electronics & Appliances */}
                  <div 
                    onClick={() => setSelectedCategories(p => ({ ...p, electronics: !p.electronics }))}
                    className={cn(
                      "p-3.5 rounded-xl border cursor-pointer transition-all flex items-start gap-3",
                      selectedCategories.electronics 
                        ? isDark ? "bg-emerald-500/10 border-emerald-500/50" : "bg-emerald-50/80 border-emerald-300 shadow-xs"
                        : isDark ? "bg-[#181822] border-[#262632] opacity-60" : "bg-slate-50 border-slate-200 opacity-60"
                    )}
                  >
                    <div className={cn(
                      "p-2 rounded-lg shrink-0",
                      selectedCategories.electronics ? "bg-emerald-600 text-white" : "bg-slate-200 dark:bg-slate-700 text-slate-500"
                    )}>
                      <Zap className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">Electronics & Power</span>
                        <input 
                          type="checkbox" 
                          checked={selectedCategories.electronics} 
                          onChange={() => {}} 
                          className="rounded text-emerald-600 pointer-events-none" 
                        />
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-tight">
                        UPS backup, Smart Boards, Displays, HVAC Air Conditioning
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Banner */}
              <div className={cn(
                "p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3",
                isDark ? "bg-[#1A1A24] border-[#262634]" : "bg-slate-50 border-slate-200"
              )}>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Globe2 className="w-4 h-4 text-blue-500" />
                    Connected to {selectedPortals.length} of {MONITORED_PORTALS.length} Monitored Rwanda Feeds
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Includes UMUCYO, JobInRwanda, Ndangira, Smart Africa, MINICT, RURA, REG, RRA
                  </p>
                </div>

                <button
                  onClick={handleStartLiveScan}
                  disabled={scanning}
                  className="px-4 py-2.5 text-xs font-bold rounded-xl bg-gradient-to-r from-[#1848A0] to-[#0070C0] hover:from-[#143B85] hover:to-[#005FA5] text-white shadow-md shadow-blue-500/25 transition-all flex items-center gap-2 shrink-0 self-start sm:self-auto disabled:opacity-50"
                >
                  <RefreshCw className={cn("w-4 h-4", scanning && "animate-spin")} />
                  {scanning ? 'Crawling Portals...' : 'Scan Live Tenders Now'}
                </button>
              </div>

              {/* Scanning Results Display */}
              {scanning ? (
                <div className="p-12 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full border-4 border-blue-500 border-t-transparent animate-spin mx-auto" />
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      Connecting to Rwanda E-Procurement & Tender Gateways...
                    </h4>
                    <p className="text-xs text-slate-500 mt-1">
                      Filtering notices matching IT, Furniture & Electronics specifications
                    </p>
                  </div>
                </div>
              ) : hasScanned && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        Found {scanResults.length} Matching Live Tenders
                      </h4>
                      <p className="text-xs text-slate-500">
                        {scanResults.length === 0 
                          ? 'All active tenders on monitored sites are already synchronized with your system.' 
                          : 'Select which tender dossiers to save into your management database.'}
                      </p>
                    </div>

                    {scanResults.length > 0 && (
                      <button
                        onClick={() => {
                          if (selectedToImport.length === scanResults.length) {
                            setSelectedToImport([]);
                          } else {
                            setSelectedToImport(scanResults.map(t => t.id));
                          }
                        }}
                        className="text-xs font-bold text-[#1848A0] dark:text-blue-400 hover:underline"
                      >
                        {selectedToImport.length === scanResults.length ? 'Deselect All' : 'Select All'}
                      </button>
                    )}
                  </div>

                  {/* Results List */}
                  <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                    {scanResults.map(tender => {
                      const isSelected = selectedToImport.includes(tender.id);

                      return (
                        <div
                          key={tender.id}
                          onClick={() => handleToggleSelectTender(tender.id)}
                          className={cn(
                            "p-3.5 rounded-xl border transition-all cursor-pointer flex items-start gap-3.5",
                            isSelected
                              ? isDark ? "bg-blue-500/10 border-blue-500/40" : "bg-blue-50/70 border-blue-300 shadow-xs"
                              : isDark ? "bg-[#181822] border-[#262632]" : "bg-white border-slate-200"
                          )}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {}}
                            className="mt-1 rounded text-blue-600 pointer-events-none"
                          />

                          <div className="flex-1 min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400">
                                {tender.tender_id}
                              </span>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-[#252532] text-slate-700 dark:text-slate-300">
                                Source: {tender.source}
                              </span>
                              <span className="text-[10px] font-mono text-slate-400 truncate">
                                Ref: {tender.tender_reference_no}
                              </span>
                            </div>

                            <h5 className="text-xs font-bold text-slate-900 dark:text-white leading-snug line-clamp-2">
                              {tender.tender_name}
                            </h5>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-600 dark:text-slate-400">
                              <span className="flex items-center gap-1 font-medium">
                                <Building2 className="w-3 h-3 text-slate-400" />
                                {tender.client_organization}
                              </span>
                              <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                                Closing: {tender.closing_date} ({tender.submission_time})
                              </span>
                              {tender.estimated_value && (
                                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                                  Est: {(tender.estimated_value / 1000000).toFixed(1)}M {tender.currency}
                                </span>
                              )}
                            </div>
                          </div>

                          {tender.tender_link && (
                            <a
                              href={tender.tender_link}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="p-2 rounded-lg text-slate-400 hover:text-blue-500 hover:bg-blue-500/10 transition-colors shrink-0"
                              title="Visit Original Portal"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: MONITORED PORTALS DIRECTORY */}
          {activeTab === 'portals' && (
            <div className="space-y-4 animate-in fade-in-50 duration-150">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    Configured Procurement Portals & Banks in Rwanda ({MONITORED_PORTALS.length})
                  </h4>
                  <p className="text-xs text-slate-500">
                    Select target procurement portals, national platforms, and commercial banks
                  </p>
                </div>
                <button
                  onClick={handleSelectAllPortals}
                  className="text-xs font-bold text-[#1848A0] dark:text-blue-400 hover:underline"
                >
                  {selectedPortals.length === MONITORED_PORTALS.length ? 'Disable All' : 'Enable All'}
                </button>
              </div>

              {/* Category Quick Filter Pills */}
              <div className="flex flex-wrap items-center gap-1.5 pb-1">
                {[
                  { id: 'ALL', label: `All (${MONITORED_PORTALS.length})` },
                  { id: 'Commercial & Dev Banks', label: `Banks (${MONITORED_PORTALS.filter(p => p.category === 'Commercial & Dev Banks').length})` },
                  { id: 'Popular Companies & Corporates', label: `Companies (${MONITORED_PORTALS.filter(p => p.category === 'Popular Companies & Corporates').length})` },
                  { id: 'NGOs & Development Orgs', label: `NGOs (${MONITORED_PORTALS.filter(p => p.category === 'NGOs & Development Orgs').length})` },
                  { id: 'Public Agency', label: `Agencies (${MONITORED_PORTALS.filter(p => p.category === 'Public Agency').length})` },
                  { id: 'National Portal', label: `National (${MONITORED_PORTALS.filter(p => p.category === 'National Portal' || p.category === 'Career & Tender Board').length})` },
                  { id: 'International / Development', label: `International (${MONITORED_PORTALS.filter(p => p.category === 'International / Development').length})` }
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setPortalCategoryTab(tab.id)}
                    className={cn(
                      "px-3 py-1 rounded-lg text-xs font-bold transition-all",
                      portalCategoryTab === tab.id
                        ? "bg-[#1848A0] text-white"
                        : isDark ? "bg-[#1C1C26] text-slate-400 hover:text-white" : "bg-slate-100 text-slate-600 hover:text-slate-900"
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[55vh] overflow-y-auto pr-1">
                {MONITORED_PORTALS
                  .filter(portal => {
                    if (portalCategoryTab === 'ALL') return true;
                    if (portalCategoryTab === 'National Portal') return portal.category === 'National Portal' || portal.category === 'Career & Tender Board';
                    return portal.category === portalCategoryTab;
                  })
                  .map(portal => {
                  const isChecked = selectedPortals.includes(portal.id);

                  return (
                    <div
                      key={portal.id}
                      onClick={() => handleTogglePortal(portal.id)}
                      className={cn(
                        "p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3",
                        isChecked
                          ? isDark ? "bg-[#181822] border-[#2A2A38]" : "bg-white border-slate-200 shadow-xs"
                          : isDark ? "bg-[#121217] border-[#1F1F28] opacity-50" : "bg-slate-50 border-slate-200 opacity-50"
                      )}
                    >
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1848A0] to-[#F88020] text-white flex items-center justify-center font-extrabold text-xs shrink-0 shadow-xs">
                        {portal.logoText}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <h5 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {portal.name}
                          </h5>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {}}
                            className="rounded text-blue-600 pointer-events-none"
                          />
                        </div>

                        <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-slate-100 dark:bg-[#20202C] text-slate-600 dark:text-slate-400 inline-block mt-0.5">
                          {portal.category}
                        </span>

                        <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                          {portal.description}
                        </p>

                        <div className="mt-2 flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-[10px]">
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            {portal.checkFrequency}
                          </span>
                          <a
                            href={portal.directTenderUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-0.5 font-medium"
                          >
                            <span>Live Portal</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: KEYWORDS & SECTOR RULES */}
          {activeTab === 'keywords' && (
            <div className="space-y-5 animate-in fade-in-50 duration-150">
              <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <strong>Intelligent Keyword Filter:</strong> Tenders from UMUCYO, JobInRwanda, Ndangira, Smart Africa, and ministry portals are automatically parsed. Only notices containing one or more of the designated sector keywords below are matched and populated into your system.
              </div>

              {/* IT Keywords */}
              <div className={cn(
                "p-4 rounded-xl border space-y-2.5",
                isDark ? "bg-[#181822] border-[#262632]" : "bg-slate-50 border-slate-200"
              )}>
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-blue-500" />
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    IT & Infrastructure Keywords ({TARGET_SECTORS_KEYWORDS.IT.length})
                  </h4>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {TARGET_SECTORS_KEYWORDS.IT.map(kw => (
                    <span key={kw} className="text-xs font-medium px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20">
                      {kw}
                    </span>
                  ))}
                </div>
              </div>

              {/* Furniture Keywords */}
              <div className={cn(
                "p-4 rounded-xl border space-y-2.5",
                isDark ? "bg-[#181822] border-[#262632]" : "bg-slate-50 border-slate-200"
              )}>
                <div className="flex items-center gap-2">
                  <Armchair className="w-4 h-4 text-amber-500" />
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    Office Furniture & Installation Keywords ({TARGET_SECTORS_KEYWORDS.FURNITURE.length})
                  </h4>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {TARGET_SECTORS_KEYWORDS.FURNITURE.map(kw => (
                    <span key={kw} className="text-xs font-medium px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/20">
                      {kw}
                    </span>
                  ))}
                </div>
              </div>

              {/* Electronics Keywords */}
              <div className={cn(
                "p-4 rounded-xl border space-y-2.5",
                isDark ? "bg-[#181822] border-[#262632]" : "bg-slate-50 border-slate-200"
              )}>
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-emerald-500" />
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    Commercial Electronics & Power Keywords ({TARGET_SECTORS_KEYWORDS.ELECTRONICS.length})
                  </h4>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {TARGET_SECTORS_KEYWORDS.ELECTRONICS.map(kw => (
                    <span key={kw} className="text-xs font-medium px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-500/20">
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className={cn(
          "px-6 py-4 border-t flex items-center justify-between shrink-0",
          isDark ? "border-[#22222E] bg-[#1A1A22]" : "border-slate-100 bg-slate-50/80"
        )}>
          <button
            onClick={onClose}
            className={cn(
              "px-4 py-2 text-xs font-bold rounded-xl border transition-all",
              isDark ? "border-[#2E2E3C] text-slate-300 hover:bg-[#1E1E28]" : "border-slate-200 text-slate-700 hover:bg-slate-100"
            )}
          >
            Close
          </button>

          {activeTab === 'sync' && hasScanned && scanResults.length > 0 && (
            <button
              onClick={handleConfirmImport}
              disabled={selectedToImport.length === 0 || importing}
              className="px-5 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-md shadow-emerald-500/20 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {importing ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              Import {selectedToImport.length} Selected Tenders
            </button>
          )}

          {activeTab !== 'sync' && (
            <button
              onClick={() => setActiveTab('sync')}
              className="px-4 py-2 text-xs font-bold rounded-xl bg-[#1848A0] text-white hover:bg-[#143B85] transition-all flex items-center gap-1.5"
            >
              <span>Go to Scanner</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
