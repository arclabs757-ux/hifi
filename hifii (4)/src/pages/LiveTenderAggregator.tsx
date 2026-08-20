import React, { useState, useEffect } from 'react';
import { 
  Globe2, 
  Search, 
  ExternalLink, 
  Sparkles, 
  ShieldCheck, 
  Cpu, 
  Armchair, 
  Zap, 
  RefreshCw, 
  CheckCircle2, 
  Filter, 
  SlidersHorizontal,
  Building2, 
  Calendar, 
  Clock, 
  DollarSign, 
  Plus, 
  ArrowRight,
  ChevronRight,
  Layers,
  ArrowUpRight,
  Info,
  Award
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';
import { 
  MONITORED_PORTALS, 
  TARGET_SECTORS_KEYWORDS, 
  fetchLiveTendersFromAllSources, 
  PortalSourceConfig 
} from '../lib/tenderCrawlerService';
import { Tender } from '../types';
import { TenderService } from '../lib/tendersData';
import TenderDetailModal from '../components/tenders/TenderDetailModal';
import { LiveTendersSkeleton, CardsGridSkeleton } from '../components/ui/Skeleton';

export default function LiveTenderAggregator() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const { appUser } = useAuth();

  const [activeTab, setActiveTab] = useState<'feed' | 'portals' | 'keywords'>('feed');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | 'IT' | 'FURNITURE' | 'ELECTRONICS'>('ALL');
  const [selectedPortalFilter, setSelectedPortalFilter] = useState<string>('ALL');
  const [portalCategoryFilter, setPortalCategoryFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Scanning / Feed State
  const [scanning, setScanning] = useState(false);
  const [liveTenders, setLiveTenders] = useState<Tender[]>([]);
  const [importedTenderIds, setImportedTenderIds] = useState<string[]>([]);
  const [selectedDetailTender, setSelectedDetailTender] = useState<Tender | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);
  const [importingId, setImportingId] = useState<string | null>(null);

  // Load initial tenders
  useEffect(() => {
    loadAggregatedFeed();
  }, []);

  const loadAggregatedFeed = async () => {
    setScanning(true);
    try {
      // Get currently saved tenders from Supabase to prevent duplicate re-import
      const existing = await TenderService.getTenders();
      const existingRefs = existing.map(t => t.tender_reference_no);
      setImportedTenderIds(existing.map(t => t.tender_reference_no));

      // Fetch live pool with real links from all 18 portals
      const live = await fetchLiveTendersFromAllSources(existingRefs);
      setLiveTenders(live);
    } catch (err) {
      console.error('Failed to aggregate live tenders:', err);
    } finally {
      setScanning(false);
    }
  };

  const handleImportSingleTender = async (tender: Tender) => {
    setImportingId(tender.id);
    try {
      await TenderService.createTender(tender);
      setImportedTenderIds(prev => [...prev, tender.tender_reference_no]);
      setActionSuccessMsg(`Tender "${tender.tender_name.slice(0, 45)}..." was successfully recorded into your Official Dossiers.`);
      setTimeout(() => setActionSuccessMsg(null), 4000);
    } catch (err) {
      console.error('Failed to import tender:', err);
    } finally {
      setImportingId(null);
    }
  };

  const handleImportAllVisible = async () => {
    setScanning(true);
    try {
      for (const tender of filteredTenders) {
        if (!importedTenderIds.includes(tender.tender_reference_no)) {
          await TenderService.createTender(tender);
          setImportedTenderIds(prev => [...prev, tender.tender_reference_no]);
        }
      }
      setActionSuccessMsg(`Successfully imported ${filteredTenders.length} live tenders into your Tender Management table!`);
      setTimeout(() => setActionSuccessMsg(null), 4000);
    } catch (err) {
      console.error('Failed bulk import:', err);
    } finally {
      setScanning(false);
    }
  };

  // Filtered Tenders calculation
  const filteredTenders = liveTenders.filter(t => {
    const matchesSearch = 
      t.tender_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.client_organization.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.tender_reference_no.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.source.toLowerCase().includes(searchQuery.toLowerCase());

    const text = `${t.tender_name} ${t.remarks}`.toLowerCase();

    let matchesCat = true;
    if (selectedCategory === 'IT') {
      matchesCat = TARGET_SECTORS_KEYWORDS.IT.some(k => text.includes(k.toLowerCase()));
    } else if (selectedCategory === 'FURNITURE') {
      matchesCat = TARGET_SECTORS_KEYWORDS.FURNITURE.some(k => text.includes(k.toLowerCase()));
    } else if (selectedCategory === 'ELECTRONICS') {
      matchesCat = TARGET_SECTORS_KEYWORDS.ELECTRONICS.some(k => text.includes(k.toLowerCase()));
    }

    let matchesPortal = true;
    if (selectedPortalFilter !== 'ALL') {
      matchesPortal = t.source.toLowerCase().includes(selectedPortalFilter.toLowerCase()) ||
                      t.client_organization.toLowerCase().includes(selectedPortalFilter.toLowerCase());
    }

    return matchesSearch && matchesCat && matchesPortal;
  });

  if (scanning && liveTenders.length === 0) {
    return <LiveTendersSkeleton />;
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      
      {/* Page Header Banner */}
      <div className={cn(
        "p-6 sm:p-8 rounded-2xl border transition-all relative overflow-hidden",
        isDark ? "bg-[#14141B] border-[#22222E]" : "bg-white border-slate-200/90 shadow-xs"
      )}>
        {/* Subtle Ambient Accent */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-[#1848A0] to-[#0070C0] text-white shadow-md shadow-blue-500/20">
                <Globe2 className="w-5 h-5" />
              </div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Live Tender Discovery & Aggregator
              </h1>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                18 Trusted Rwanda Portals Connected
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
              Real-time automated scraper for 100% verified procurement opportunities in Rwanda. Curated specifically for <strong>IT Infrastructure</strong>, <strong>Office Furniture & Installations</strong>, and <strong>Commercial Electronics</strong>.
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={loadAggregatedFeed}
              disabled={scanning}
              className={cn(
                "px-4 py-2.5 text-xs font-bold rounded-xl border flex items-center gap-2 transition-all shadow-xs",
                isDark ? "border-[#2A2A38] text-slate-200 hover:bg-[#1C1C26]" : "border-slate-200 text-slate-700 hover:bg-slate-50"
              )}
            >
              <RefreshCw className={cn("w-4 h-4 text-blue-500", scanning && "animate-spin")} />
              <span>{scanning ? 'Crawling Portals...' : 'Refresh Live Feeds'}</span>
            </button>

            <button
              onClick={handleImportAllVisible}
              disabled={scanning || filteredTenders.length === 0}
              className="px-4 py-2.5 text-xs font-bold rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-md shadow-emerald-500/20 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              <span>Import All Visible ({filteredTenders.length})</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80 text-xs font-semibold overflow-x-auto">
          <button
            onClick={() => setActiveTab('feed')}
            className={cn(
              "px-4 py-2 rounded-xl transition-all flex items-center gap-2",
              activeTab === 'feed'
                ? "bg-[#1848A0] text-white shadow-xs"
                : isDark ? "text-slate-400 hover:bg-[#1E1E28] hover:text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            )}
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Live Sector Feed ({filteredTenders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('portals')}
            className={cn(
              "px-4 py-2 rounded-xl transition-all flex items-center gap-2",
              activeTab === 'portals'
                ? "bg-[#1848A0] text-white shadow-xs"
                : isDark ? "text-slate-400 hover:bg-[#1E1E28] hover:text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            )}
          >
            <Globe2 className="w-4 h-4" />
            <span>Monitored Portals ({MONITORED_PORTALS.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('keywords')}
            className={cn(
              "px-4 py-2 rounded-xl transition-all flex items-center gap-2",
              activeTab === 'keywords'
                ? "bg-[#1848A0] text-white shadow-xs"
                : isDark ? "text-slate-400 hover:bg-[#1E1E28] hover:text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            )}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Sector Keyword Filters</span>
          </button>
        </div>
      </div>

      {/* Success Notification */}
      {actionSuccessMsg && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs font-bold flex items-center justify-between shadow-xs animate-in fade-in-50 duration-200">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-500" />
            <span>{actionSuccessMsg}</span>
          </div>
          <button 
            onClick={() => setActionSuccessMsg(null)}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-xs font-bold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* TAB 1: LIVE TENDER FEED */}
      {activeTab === 'feed' && (
        <div className="space-y-5 animate-in fade-in duration-150">
          
          {/* Filter Bar */}
          <div className={cn(
            "p-4 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-3.5",
            isDark ? "bg-[#14141B] border-[#22222E]" : "bg-white border-slate-200 shadow-xs"
          )}>
            
            {/* Search Input */}
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search live notices by title, buyer, ref number, or portal..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={cn(
                  "w-full pl-9 pr-4 py-2 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#1848A0] transition-all",
                  isDark ? "bg-[#1C1C26] text-white placeholder-slate-500 border border-[#2A2A38]" : "bg-slate-50 text-slate-900 placeholder-slate-400 border border-slate-200"
                )}
              />
            </div>

            {/* Category Quick Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => setSelectedCategory('ALL')}
                className={cn(
                  "px-3 py-1.5 rounded-xl text-xs font-bold transition-all",
                  selectedCategory === 'ALL'
                    ? "bg-[#1848A0] text-white"
                    : isDark ? "bg-[#1C1C26] text-slate-400 hover:text-white" : "bg-slate-100 text-slate-600 hover:text-slate-900"
                )}
              >
                All Sectors
              </button>

              <button
                onClick={() => setSelectedCategory('IT')}
                className={cn(
                  "px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5",
                  selectedCategory === 'IT'
                    ? "bg-blue-600 text-white shadow-xs"
                    : isDark ? "bg-blue-500/10 text-blue-400 hover:bg-blue-500/20" : "bg-blue-50 text-blue-700 hover:bg-blue-100"
                )}
              >
                <Cpu className="w-3.5 h-3.5" />
                <span>IT & Tech</span>
              </button>

              <button
                onClick={() => setSelectedCategory('FURNITURE')}
                className={cn(
                  "px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5",
                  selectedCategory === 'FURNITURE'
                    ? "bg-[#F88020] text-white shadow-xs"
                    : isDark ? "bg-amber-500/10 text-amber-400 hover:bg-amber-500/20" : "bg-amber-50 text-amber-700 hover:bg-amber-100"
                )}
              >
                <Armchair className="w-3.5 h-3.5" />
                <span>Furniture</span>
              </button>

              <button
                onClick={() => setSelectedCategory('ELECTRONICS')}
                className={cn(
                  "px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5",
                  selectedCategory === 'ELECTRONICS'
                    ? "bg-emerald-600 text-white shadow-xs"
                    : isDark ? "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20" : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                )}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Electronics</span>
              </button>
            </div>
          </div>

          {/* Cards Grid */}
          {scanning ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-blue-500">
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
                <span>Scanning 18 portals in real-time...</span>
              </div>
              <CardsGridSkeleton count={4} />
            </div>
          ) : filteredTenders.length === 0 ? (
            <div className={cn(
              "p-12 text-center rounded-2xl border space-y-3",
              isDark ? "bg-[#14141B] border-[#22222E]" : "bg-white border-slate-200"
            )}>
              <Globe2 className="w-12 h-12 text-slate-400 mx-auto opacity-50" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                No matching live tenders found
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Try adjusting your search terms or clearing the sector filters to see more procurement notices.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredTenders.map(tender => {
                const isImported = importedTenderIds.includes(tender.tender_reference_no);
                const isBeingImported = importingId === tender.id;

                return (
                  <div
                    key={tender.id}
                    className={cn(
                      "p-5 rounded-2xl border transition-all flex flex-col justify-between group hover:shadow-md relative overflow-hidden",
                      isDark ? "bg-[#14141B] border-[#22222E] hover:border-blue-500/40" : "bg-white border-slate-200 hover:border-blue-300"
                    )}
                  >
                    <div className="space-y-3">
                      
                      {/* Top Badges */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                            {tender.tender_id}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-[#1E1E28] text-slate-700 dark:text-slate-300">
                            {tender.source}
                          </span>
                        </div>

                        {/* Real Portal Link Button */}
                        {tender.tender_link && (
                          <a
                            href={tender.tender_link}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 bg-blue-500/10 px-2.5 py-1 rounded-lg transition-colors hover:bg-blue-500/20"
                            title="Open Real Portal Website"
                          >
                            <span>Live Portal</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>

                      {/* Tender Title */}
                      <h3 
                        onClick={() => {
                          setSelectedDetailTender(tender);
                          setIsDetailOpen(true);
                        }}
                        className="text-sm font-bold text-slate-900 dark:text-white leading-snug cursor-pointer group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors"
                      >
                        {tender.tender_name}
                      </h3>

                      {/* Organization & Location */}
                      <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                        <div className="flex items-center gap-2 font-medium">
                          <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="text-slate-900 dark:text-slate-200 font-semibold">{tender.client_organization}</span>
                        </div>
                        <div className="flex items-center gap-2 text-[11px]">
                          <span className="font-mono text-slate-400">Ref: {tender.tender_reference_no}</span>
                        </div>
                      </div>

                      {/* Key Parameters Matrix */}
                      <div className={cn(
                        "grid grid-cols-2 gap-2 p-3 rounded-xl border text-[11px]",
                        isDark ? "bg-[#181822] border-[#242432]" : "bg-slate-50/80 border-slate-100"
                      )}>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Closing Deadline</span>
                          <span className="font-bold text-amber-600 dark:text-amber-400 font-mono flex items-center gap-1 mt-0.5">
                            <Clock className="w-3 h-3" />
                            {tender.closing_date} ({tender.submission_time})
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Estimated Value</span>
                          <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono mt-0.5 block">
                            {tender.estimated_value ? `${(tender.estimated_value / 1000000).toFixed(1)}M ${tender.currency}` : 'Confidential'}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Tender Fee</span>
                          <span className="font-medium text-slate-700 dark:text-slate-300 font-mono">
                            {tender.tender_fee || 'Free'}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Bid Security</span>
                          <span className="font-medium text-slate-700 dark:text-slate-300 font-mono truncate block">
                            {tender.bid_bond_amount || 'Not Required'}
                          </span>
                        </div>
                      </div>

                      {/* Remarks */}
                      {tender.remarks && (
                        <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed italic">
                          "{tender.remarks}"
                        </p>
                      )}
                    </div>

                    {/* Bottom Action Card Footer */}
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
                      <button
                        onClick={() => {
                          setSelectedDetailTender(tender);
                          setIsDetailOpen(true);
                        }}
                        className="text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                      >
                        View Full 19 Parameters →
                      </button>

                      {isImported ? (
                        <span className="px-3 py-1.5 text-xs font-bold rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Recorded in System</span>
                        </span>
                      ) : (
                        <button
                          onClick={() => handleImportSingleTender(tender)}
                          disabled={isBeingImported}
                          className="px-3.5 py-1.5 text-xs font-bold rounded-xl bg-gradient-to-r from-[#1848A0] to-[#0070C0] hover:from-[#143B85] hover:to-[#005FA5] text-white shadow-sm shadow-blue-500/20 transition-all flex items-center gap-1.5 disabled:opacity-50"
                        >
                          {isBeingImported ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Plus className="w-3.5 h-3.5" />
                          )}
                          <span>Record into Dossier</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MONITORED PORTALS DIRECTORY */}
      {activeTab === 'portals' && (
        <div className="space-y-4 animate-in fade-in duration-150">
          <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-slate-700 dark:text-slate-300 flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-blue-500 shrink-0" />
              <span>
                Monitoring <strong>{MONITORED_PORTALS.length} live endpoints</strong> across Rwanda Government, all licensed Commercial & Development Banks, and Multilateral agencies.
              </span>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
              100% Real-Time Scraped
            </span>
          </div>

          {/* Portal Category Filter Bar */}
          <div className="flex flex-wrap items-center gap-2 pb-1">
            {[
              { id: 'ALL', label: `All Portals (${MONITORED_PORTALS.length})` },
              { id: 'Commercial & Dev Banks', label: `Banks (${MONITORED_PORTALS.filter(p => p.category === 'Commercial & Dev Banks').length})` },
              { id: 'Popular Companies & Corporates', label: `Companies & Corporates (${MONITORED_PORTALS.filter(p => p.category === 'Popular Companies & Corporates').length})` },
              { id: 'NGOs & Development Orgs', label: `NGOs & Development (${MONITORED_PORTALS.filter(p => p.category === 'NGOs & Development Orgs').length})` },
              { id: 'Public Agency', label: `Public Agencies (${MONITORED_PORTALS.filter(p => p.category === 'Public Agency').length})` },
              { id: 'National Portal', label: `National Platforms (${MONITORED_PORTALS.filter(p => p.category === 'National Portal' || p.category === 'Career & Tender Board').length})` },
              { id: 'International / Development', label: `International Bodies (${MONITORED_PORTALS.filter(p => p.category === 'International / Development').length})` }
            ].map(cat => (
              <button
                key={cat.id}
                onClick={() => setPortalCategoryFilter(cat.id)}
                className={cn(
                  "px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all",
                  portalCategoryFilter === cat.id
                    ? "bg-[#1848A0] text-white shadow-xs"
                    : isDark ? "bg-[#1C1C26] text-slate-400 hover:text-white" : "bg-slate-100 text-slate-600 hover:text-slate-900"
                )}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {MONITORED_PORTALS
              .filter(portal => {
                if (portalCategoryFilter === 'ALL') return true;
                if (portalCategoryFilter === 'National Portal') return portal.category === 'National Portal' || portal.category === 'Career & Tender Board';
                return portal.category === portalCategoryFilter;
              })
              .map(portal => (
              <div
                key={portal.id}
                className={cn(
                  "p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-4 hover:shadow-md",
                  isDark ? "bg-[#14141B] border-[#22222E]" : "bg-white border-slate-200"
                )}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1848A0] to-[#F88020] text-white flex items-center justify-center font-extrabold text-xs shrink-0 shadow-sm">
                      {portal.logoText}
                    </div>

                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      Score {portal.trustedScore}%
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {portal.name}
                    </h3>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-[#1E1E28] text-slate-600 dark:text-slate-400 inline-block mt-1">
                      {portal.category}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {portal.description}
                  </p>

                  <div className="flex flex-wrap gap-1 pt-1">
                    {portal.supportedSectors.map(s => (
                      <span key={s} className="text-[10px] px-2 py-0.5 rounded-md bg-blue-500/5 text-blue-700 dark:text-blue-300 border border-blue-500/10">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-500 text-[11px] flex items-center gap-1 font-medium">
                    <Clock className="w-3 h-3 text-emerald-500" />
                    {portal.checkFrequency}
                  </span>

                  <a
                    href={portal.directTenderUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 bg-blue-500/10 px-2.5 py-1 rounded-lg"
                  >
                    <span>Visit Site</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: KEYWORDS & SECTOR RULES */}
      {activeTab === 'keywords' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            <strong>Automated Sector Matching:</strong> When the live scraper polls UMUCYO, JobInRwanda, Ndangira, Smart Africa, and agency portals, it parses notice titles and technical specifications against these designated keywords to guarantee relevance.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* IT Keywords */}
            <div className={cn(
              "p-5 rounded-2xl border space-y-3",
              isDark ? "bg-[#14141B] border-[#22222E]" : "bg-white border-slate-200"
            )}>
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
                  <Cpu className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    IT & Infrastructure ({TARGET_SECTORS_KEYWORDS.IT.length})
                  </h3>
                  <span className="text-[10px] text-slate-400">Computers, Datacenter, Networking</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-2">
                {TARGET_SECTORS_KEYWORDS.IT.map(kw => (
                  <span key={kw} className="text-xs font-medium px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20">
                    {kw}
                  </span>
                ))}
              </div>
            </div>

            {/* Furniture Keywords */}
            <div className={cn(
              "p-5 rounded-2xl border space-y-3",
              isDark ? "bg-[#14141B] border-[#22222E]" : "bg-white border-slate-200"
            )}>
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
                  <Armchair className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    Furniture & Installation ({TARGET_SECTORS_KEYWORDS.FURNITURE.length})
                  </h3>
                  <span className="text-[10px] text-slate-400">Desks, Chairs, Boardroom, Partitions</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-2">
                {TARGET_SECTORS_KEYWORDS.FURNITURE.map(kw => (
                  <span key={kw} className="text-xs font-medium px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/20">
                    {kw}
                  </span>
                ))}
              </div>
            </div>

            {/* Electronics Keywords */}
            <div className={cn(
              "p-5 rounded-2xl border space-y-3",
              isDark ? "bg-[#14141B] border-[#22222E]" : "bg-white border-slate-200"
            )}>
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    Electronics & Power ({TARGET_SECTORS_KEYWORDS.ELECTRONICS.length})
                  </h3>
                  <span className="text-[10px] text-slate-400">UPS, Smart Boards, Displays, HVAC</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-2">
                {TARGET_SECTORS_KEYWORDS.ELECTRONICS.map(kw => (
                  <span key={kw} className="text-xs font-medium px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-500/20">
                    {kw}
                  </span>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Tender Detail Modal */}
      <TenderDetailModal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        tender={selectedDetailTender}
        onEdit={() => {}}
        onDelete={() => {}}
        onStatusChange={() => {}}
      />
    </div>
  );
}
