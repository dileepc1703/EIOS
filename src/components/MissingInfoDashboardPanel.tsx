import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Database,
  FileWarning,
  Filter,
  MapPin,
  PlusCircle,
  Search,
  ShieldAlert,
  UserCheck,
  UserX,
  Zap,
} from 'lucide-react';
import { NATIONAL_JURISDICTIONS } from '../domain/eiosSeedData';
import { NationalConstituencyRecord } from '../domain/nationalConstituencyRegistry';
import {
  assignMissingInfoTask,
  auditMissingInformationGaps,
  EnrichmentTaskPriority,
  FlaggedMissingInfoConstituency,
  MissingInfoEnrichmentTask,
  MissingInformationGapType,
  RESEARCH_LEAD_SPECIALIST_ASSIGNEES,
  resolveMissingInfoTask,
} from '../domain/eiosEngine';

interface MissingInfoDashboardPanelProps {
  constituencies: NationalConstituencyRecord[];
  tasks: MissingInfoEnrichmentTask[];
  onUpdateTasks: (nextTasks: MissingInfoEnrichmentTask[]) => void;
  onOpenConstituencyProfile: (constituencyId: string) => void;
  onEnrichSingleConstituency: (constituencyId: string) => void;
}

const GAP_TYPE_METADATA: Record<
  MissingInformationGapType,
  {
    label: string;
    shortBadge: string;
    defaultAssignee: string;
    badgeClass: string;
    borderClass: string;
  }
> = {
  NULL_HISTORICAL_RESULTS: {
    label: 'Null Historical Election Results',
    shortBadge: 'Null Historical Results',
    defaultAssignee: 'ECI Form 20 Historical Archival Agent',
    badgeClass: 'bg-rose-950/90 text-rose-300 border-rose-700/70',
    borderClass: 'border-rose-500/50',
  },
  MISSING_MP_PROFILE: {
    label: 'Missing Current MP / MLA Profile',
    shortBadge: 'Missing Current MP Profile',
    defaultAssignee: 'MyNeta / Form 26 MP Profile Dossier Analyst',
    badgeClass: 'bg-amber-950/90 text-amber-300 border-amber-700/70',
    borderClass: 'border-amber-500/50',
  },
  OUTDATED_BOUNDARY_DATA: {
    label: 'Outdated Boundary / GIS Data',
    shortBadge: 'Outdated Boundary Data',
    defaultAssignee: 'Delimitation & GIS Boundary Crosswalk Desk',
    badgeClass: 'bg-purple-950/90 text-purple-300 border-purple-700/70',
    borderClass: 'border-purple-500/50',
  },
};

export const MissingInfoDashboardPanel: React.FC<MissingInfoDashboardPanelProps> = ({
  constituencies,
  tasks,
  onUpdateTasks,
  onOpenConstituencyProfile,
  onEnrichSingleConstituency,
}) => {
  // Active Role State (defaults to RESEARCH_LEAD for task assignment authority)
  const [activeUserRole, setActiveUserRole] = useState<'RESEARCH_LEAD' | 'ANALYST_VIEWER'>(
    'RESEARCH_LEAD'
  );

  // Filter State
  const [selectedGapFilter, setSelectedGapFilter] = useState<
    'ALL' | MissingInformationGapType
  >('ALL');
  const [selectedStateFilter, setSelectedStateFilter] = useState<string>('ALL');
  const [selectedHouseFilter, setSelectedHouseFilter] = useState<
    'ALL' | 'LOK_SABHA' | 'STATE_ASSEMBLY'
  >('LOK_SABHA');
  const [assignmentFilter, setAssignmentFilter] = useState<
    'ALL' | 'UNASSIGNED_ONLY' | 'ASSIGNED_ONLY'
  >('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Task Assignment Form State (for Research Lead)
  const [activeTargetSeatId, setActiveTargetSeatId] = useState<string>('LS-S24-005');
  const [formGapType, setFormGapType] =
    useState<MissingInformationGapType>('MISSING_MP_PROFILE');
  const [formAssignee, setFormAssignee] = useState<string>(
    RESEARCH_LEAD_SPECIALIST_ASSIGNEES[1]
  );
  const [formPriority, setFormPriority] =
    useState<EnrichmentTaskPriority>('P0_IMMEDIATE');
  const [formDueDate, setFormDueDate] = useState<string>('2026-11-24');
  const [formInstructions, setFormInstructions] = useState<string>(
    'Verify statutory ECI Form 20 / Form 26 records and link SHA-256 provenance checksum.'
  );
  const [lastActionBanner, setLastActionBanner] = useState<string | null>(null);

  // Run deterministic Missing Information Audit across all 4,666 constituencies
  const auditSummary = useMemo(
    () => auditMissingInformationGaps(constituencies, tasks),
    [constituencies, tasks]
  );

  // Filter flagged constituencies
  const filteredFlaggedSeats = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return auditSummary.flaggedConstituencies.filter((item) => {
      if (item.activeGapTypes.length === 0) return false;
      if (
        selectedGapFilter !== 'ALL' &&
        !item.activeGapTypes.includes(selectedGapFilter)
      ) {
        return false;
      }
      if (
        selectedStateFilter !== 'ALL' &&
        item.stateCode !== selectedStateFilter
      ) {
        return false;
      }
      if (
        selectedHouseFilter !== 'ALL' &&
        item.constituencyType !== selectedHouseFilter
      ) {
        return false;
      }
      if (assignmentFilter === 'UNASSIGNED_ONLY' && item.assignedTasks.length > 0) {
        return false;
      }
      if (assignmentFilter === 'ASSIGNED_ONLY' && item.assignedTasks.length === 0) {
        return false;
      }
      if (q) {
        const hay = `${item.constituencyId} ${item.constituencyName} ${item.stateName} ${item.districtName} ${item.currentRepresentativeName}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [
    auditSummary.flaggedConstituencies,
    selectedGapFilter,
    selectedStateFilter,
    selectedHouseFilter,
    assignmentFilter,
    searchQuery,
  ]);

  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(filteredFlaggedSeats.length / pageSize));
  const paginatedFlaggedSeats = useMemo(
    () =>
      filteredFlaggedSeats.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
      ),
    [filteredFlaggedSeats, currentPage]
  );

  const selectedTargetSeatRecord = useMemo(
    () =>
      auditSummary.flaggedConstituencies.find(
        (f) => f.constituencyId === activeTargetSeatId
      ) ||
      filteredFlaggedSeats[0] ||
      auditSummary.flaggedConstituencies[0],
    [auditSummary.flaggedConstituencies, filteredFlaggedSeats, activeTargetSeatId]
  );

  const handlePrepareAssignment = (
    seat: FlaggedMissingInfoConstituency,
    gapType: MissingInformationGapType
  ) => {
    setActiveTargetSeatId(seat.constituencyId);
    setFormGapType(gapType);
    setFormAssignee(GAP_TYPE_METADATA[gapType].defaultAssignee);
    setFormPriority('P0_IMMEDIATE');
    const reason =
      gapType === 'NULL_HISTORICAL_RESULTS'
        ? seat.nullHistoricalReason
        : gapType === 'MISSING_MP_PROFILE'
        ? seat.missingMpProfileReason
        : seat.outdatedBoundaryReason;
    setFormInstructions(
      reason ||
        `Enrich ${GAP_TYPE_METADATA[gapType].label} for ${seat.constituencyName} (${seat.constituencyId}).`
    );
  };

  const handleAssignTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeUserRole !== 'RESEARCH_LEAD' || !selectedTargetSeatRecord) return;

    const updated = assignMissingInfoTask(tasks, {
      constituencyId: selectedTargetSeatRecord.constituencyId,
      constituencyName: selectedTargetSeatRecord.constituencyName,
      stateCode: selectedTargetSeatRecord.stateCode,
      stateName: selectedTargetSeatRecord.stateName,
      constituencyType: selectedTargetSeatRecord.constituencyType,
      missingGapType: formGapType,
      gapDescription:
        formInstructions.trim() ||
        GAP_TYPE_METADATA[formGapType].label,
      assignedToAgentOrAnalyst: formAssignee,
      priority: formPriority,
      dueDate: formDueDate,
      verificationNotes: `Research Lead Task Assignment: ${formInstructions.trim()}`,
    });

    onUpdateTasks(updated);
    setLastActionBanner(
      `Research Lead assigned [${GAP_TYPE_METADATA[formGapType].shortBadge}] task for ${selectedTargetSeatRecord.constituencyName} (${selectedTargetSeatRecord.constituencyId}) to ${formAssignee}.`
    );
  };

  const handleQuickAssignSeatGap = (
    seat: FlaggedMissingInfoConstituency,
    gapType: MissingInformationGapType
  ) => {
    if (activeUserRole !== 'RESEARCH_LEAD') return;
    const defaultAgent = GAP_TYPE_METADATA[gapType].defaultAssignee;
    const desc =
      gapType === 'NULL_HISTORICAL_RESULTS'
        ? seat.nullHistoricalReason || 'Backfill null historical election results'
        : gapType === 'MISSING_MP_PROFILE'
        ? seat.missingMpProfileReason || 'Enrich current MP/MLA Form 26 profile'
        : seat.outdatedBoundaryReason || 'Sync post-delimitation GIS boundary polygon';

    const updated = assignMissingInfoTask(tasks, {
      constituencyId: seat.constituencyId,
      constituencyName: seat.constituencyName,
      stateCode: seat.stateCode,
      stateName: seat.stateName,
      constituencyType: seat.constituencyType,
      missingGapType: gapType,
      gapDescription: desc,
      assignedToAgentOrAnalyst: defaultAgent,
      priority: 'P0_IMMEDIATE',
      dueDate: '2026-11-23',
      verificationNotes: `Quick-assigned by Research Lead to ${defaultAgent}`,
    });

    onUpdateTasks(updated);
    setLastActionBanner(
      `Assigned ${GAP_TYPE_METADATA[gapType].shortBadge} enrichment for ${seat.constituencyName} (${seat.constituencyId}) to ${defaultAgent}.`
    );
  };

  const handleBulkAssignFiltered = () => {
    if (activeUserRole !== 'RESEARCH_LEAD') return;
    let nextTasks = [...tasks];
    const batchTargets = filteredFlaggedSeats.slice(0, 8);
    let assignedCount = 0;

    for (const seat of batchTargets) {
      const targetGap =
        selectedGapFilter !== 'ALL' && seat.activeGapTypes.includes(selectedGapFilter)
          ? selectedGapFilter
          : seat.activeGapTypes[0];
      if (!targetGap) continue;

      const defaultAgent = GAP_TYPE_METADATA[targetGap].defaultAssignee;
      nextTasks = assignMissingInfoTask(nextTasks, {
        constituencyId: seat.constituencyId,
        constituencyName: seat.constituencyName,
        stateCode: seat.stateCode,
        stateName: seat.stateName,
        constituencyType: seat.constituencyType,
        missingGapType: targetGap,
        gapDescription: `Batch Research Lead assignment: Enrich ${GAP_TYPE_METADATA[targetGap].shortBadge}`,
        assignedToAgentOrAnalyst: defaultAgent,
        priority: 'P1_HIGH',
        dueDate: '2026-11-25',
        verificationNotes: `Batch-assigned by Research Lead (${defaultAgent})`,
      });
      assignedCount += 1;
    }

    onUpdateTasks(nextTasks);
    setLastActionBanner(
      `Research Lead bulk-assigned ${assignedCount} constituency enrichment tasks across current filter.`
    );
  };

  const handleResolveTaskAndEnrich = (task: MissingInfoEnrichmentTask) => {
    const updated = resolveMissingInfoTask(
      tasks,
      task.id,
      `Enrichment verified by Research Lead (${task.assignedToAgentOrAnalyst}) at ${new Date()
        .toISOString()
        .slice(11, 19)} UTC`
    );
    onUpdateTasks(updated);
    onEnrichSingleConstituency(task.constituencyId);
    setLastActionBanner(
      `Verified & resolved [${GAP_TYPE_METADATA[task.missingGapType].shortBadge}] for ${task.constituencyName} (${task.constituencyId}).`
    );
  };

  return (
    <section
      aria-label="Missing Information Dashboard Panel"
      className="bg-[#0D162C] border border-slate-700/90 rounded-2xl p-6 space-y-6 shadow-xl"
    >
      {/* Top Header & Research Lead Role Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-rose-950/90 border border-rose-700/70 text-rose-300 text-[11px] font-mono">
            <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
            <span>MISSING INFORMATION &amp; DATA ENRICHMENT AUDIT PANEL</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">
            Missing Information Dashboard — Research Lead Task Assignment
          </h2>
          <p className="text-xs text-slate-300 max-w-3xl">
            Flags constituencies with{' '}
            <strong className="text-rose-300">null historical election results</strong>,{' '}
            <strong className="text-amber-300">missing current MP/MLA profiles</strong>, or{' '}
            <strong className="text-purple-300">outdated boundary data</strong>, enabling the{' '}
            <strong className="text-emerald-300">Research Lead</strong> role to assign, prioritize,
            and verify targeted data enrichment tasks.
          </p>
        </div>

        {/* Role Selector & Bulk Action */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-[#091022] border border-slate-700 rounded-xl p-2 flex items-center gap-2 text-xs">
            <span className="text-slate-400 font-mono text-[11px]">Active Role:</span>
            <select
              aria-label="Select Active Governance Role"
              value={activeUserRole}
              onChange={(e) =>
                setActiveUserRole(e.target.value as 'RESEARCH_LEAD' | 'ANALYST_VIEWER')
              }
              className="bg-emerald-950/90 border border-emerald-600/70 text-emerald-300 font-bold rounded-lg px-2.5 py-1 text-xs"
            >
              <option value="RESEARCH_LEAD">Research Lead (Task Assignment Authority)</option>
              <option value="ANALYST_VIEWER">Analyst Viewer (Read-Only Audit)</option>
            </select>
          </div>

          {activeUserRole === 'RESEARCH_LEAD' && (
            <button
              type="button"
              onClick={handleBulkAssignFiltered}
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-md"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Bulk Assign Top 8 Flagged Seats</span>
            </button>
          )}
        </div>
      </div>

      {/* Confirmation Banner when Research Lead assigns or resolves a task */}
      {lastActionBanner && (
        <div
          role="status"
          className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-600/70 text-emerald-200 text-xs flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="font-medium">{lastActionBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setLastActionBanner(null)}
            className="text-[11px] font-mono text-emerald-300 hover:underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 4 Interactive Missing-Information Category Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => {
            setSelectedGapFilter(
              selectedGapFilter === 'NULL_HISTORICAL_RESULTS'
                ? 'ALL'
                : 'NULL_HISTORICAL_RESULTS'
            );
            setCurrentPage(1);
          }}
          className={`p-4 rounded-xl border text-left transition-all ${
            selectedGapFilter === 'NULL_HISTORICAL_RESULTS'
              ? 'bg-rose-950/50 border-rose-400 shadow-lg'
              : 'bg-[#0F1932] border-slate-800 hover:border-rose-500/60'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-rose-300">
              1. Null Historical Results
            </span>
            <FileWarning className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-extrabold font-mono text-white mt-2">
            {auditSummary.nullHistoricalResultsCount.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Constituencies missing multi-cycle Form 20 historical result tables
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setSelectedGapFilter(
              selectedGapFilter === 'MISSING_MP_PROFILE'
                ? 'ALL'
                : 'MISSING_MP_PROFILE'
            );
            setCurrentPage(1);
          }}
          className={`p-4 rounded-xl border text-left transition-all ${
            selectedGapFilter === 'MISSING_MP_PROFILE'
              ? 'bg-amber-950/50 border-amber-400 shadow-lg'
              : 'bg-[#0F1932] border-slate-800 hover:border-amber-500/60'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-300">
              2. Missing Current MP Profiles
            </span>
            <UserX className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-extrabold font-mono text-white mt-2">
            {auditSummary.missingCurrentMpProfileCount.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Constituencies missing verified MP/MLA Form 26 &amp; legislative dossiers
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setSelectedGapFilter(
              selectedGapFilter === 'OUTDATED_BOUNDARY_DATA'
                ? 'ALL'
                : 'OUTDATED_BOUNDARY_DATA'
            );
            setCurrentPage(1);
          }}
          className={`p-4 rounded-xl border text-left transition-all ${
            selectedGapFilter === 'OUTDATED_BOUNDARY_DATA'
              ? 'bg-purple-950/50 border-purple-400 shadow-lg'
              : 'bg-[#0F1932] border-slate-800 hover:border-purple-500/60'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-purple-300">
              3. Outdated Boundary Data
            </span>
            <MapPin className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-extrabold font-mono text-white mt-2">
            {auditSummary.outdatedBoundaryDataCount.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Constituencies with outdated GIS polygons or delimitation crosswalks
          </p>
        </button>

        <div className="p-4 rounded-xl bg-[#0F1932] border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-300">
              Research Lead Task Queue
            </span>
            <ClipboardCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-3 mt-2">
            <div>
              <span className="text-2xl font-extrabold font-mono text-white">
                {auditSummary.assignedInProgressTasksCount}
              </span>
              <span className="text-[11px] text-amber-300 ml-1">Assigned</span>
            </div>
            <div>
              <span className="text-xl font-extrabold font-mono text-emerald-400">
                {auditSummary.enrichedVerifiedTasksCount}
              </span>
              <span className="text-[11px] text-emerald-300 ml-1">Verified</span>
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {auditSummary.totalFlaggedConstituenciesCount.toLocaleString('en-IN')} total seats
            with active flags
          </p>
        </div>
      </div>

      {/* Main Two-Column Workspace: Left = Flagged Constituencies Table, Right = Research Lead Assignment Desk */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 Columns: Flagged Constituencies Filter & Action Table */}
        <div className="lg:col-span-7 bg-[#0F1932] border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white">
                Flagged Constituencies Queue ({filteredFlaggedSeats.length} Matching)
              </h3>
              <p className="text-[11px] text-slate-400">
                Filter by specific missing data dimension or state and assign enrichment tasks.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedGapFilter('ALL');
                setSelectedStateFilter('ALL');
                setSelectedHouseFilter('ALL');
                setAssignmentFilter('ALL');
                setSearchQuery('');
                setCurrentPage(1);
              }}
              className="text-[11px] font-mono text-blue-400 hover:underline"
            >
              Reset Filters
            </button>
          </div>

          {/* Filter Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 text-xs">
            <select
              aria-label="Filter Flagged Seats by Missing Gap Type"
              value={selectedGapFilter}
              onChange={(e) => {
                setSelectedGapFilter(
                  e.target.value as 'ALL' | MissingInformationGapType
                );
                setCurrentPage(1);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-[#091022] border border-slate-700 text-white font-mono"
            >
              <option value="ALL">All 3 Missing Data Flags</option>
              <option value="NULL_HISTORICAL_RESULTS">Null Historical Results</option>
              <option value="MISSING_MP_PROFILE">Missing Current MP Profile</option>
              <option value="OUTDATED_BOUNDARY_DATA">Outdated Boundary Data</option>
            </select>

            <select
              aria-label="Filter Flagged Seats by State"
              value={selectedStateFilter}
              onChange={(e) => {
                setSelectedStateFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-[#091022] border border-slate-700 text-white font-mono"
            >
              <option value="ALL">All 36 States &amp; UTs</option>
              {NATIONAL_JURISDICTIONS.map((j) => (
                <option key={j.officialCode} value={j.officialCode}>
                  {j.name} ({j.officialCode})
                </option>
              ))}
            </select>

            <select
              aria-label="Filter Flagged Seats by House"
              value={selectedHouseFilter}
              onChange={(e) => {
                setSelectedHouseFilter(
                  e.target.value as 'ALL' | 'LOK_SABHA' | 'STATE_ASSEMBLY'
                );
                setCurrentPage(1);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-[#091022] border border-slate-700 text-white font-mono"
            >
              <option value="ALL">Lok Sabha + Assembly</option>
              <option value="LOK_SABHA">Lok Sabha (543)</option>
              <option value="STATE_ASSEMBLY">State Assembly (4,123)</option>
            </select>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search flagged seat..."
                className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-[#091022] border border-slate-700 text-white placeholder-slate-500"
              />
            </div>
          </div>

          {/* Flagged Seats List */}
          <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
            {paginatedFlaggedSeats.map((seat) => {
              const isSelectedForForm =
                selectedTargetSeatRecord?.constituencyId === seat.constituencyId;
              return (
                <div
                  key={seat.constituencyId}
                  className={`p-3.5 rounded-xl border transition-all space-y-2 text-xs ${
                    isSelectedForForm
                      ? 'bg-[#132247] border-blue-400'
                      : 'bg-[#091022] border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenConstituencyProfile(seat.constituencyId)}
                        className="font-bold text-sm text-white hover:text-blue-400 hover:underline text-left"
                      >
                        {seat.constituencyName} ({seat.constituencyId})
                      </button>
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[10px]">
                        {seat.stateName} ·{' '}
                        {seat.constituencyType === 'LOK_SABHA' ? 'Lok Sabha' : 'Assembly'}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-amber-400">
                      Completeness: {seat.completenessScorePct}% ({seat.completenessStatus})
                    </span>
                  </div>

                  {/* Specific Missing Information Flags & Reasons */}
                  <div className="space-y-1.5">
                    {seat.hasNullHistoricalResults && (
                      <div className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-lg bg-rose-950/30 border border-rose-800/50">
                        <div className="space-y-0.5">
                          <span className="inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-950 text-rose-300 border border-rose-700/70 mr-2">
                            NULL HISTORICAL RESULTS
                          </span>
                          <span className="text-slate-300 text-[11px]">
                            {seat.nullHistoricalReason}
                          </span>
                        </div>
                        {activeUserRole === 'RESEARCH_LEAD' && (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                handlePrepareAssignment(seat, 'NULL_HISTORICAL_RESULTS')
                              }
                              className="px-2 py-1 rounded bg-slate-800 hover:bg-blue-600 text-white text-[10px] font-semibold"
                            >
                              Configure Task
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleQuickAssignSeatGap(seat, 'NULL_HISTORICAL_RESULTS')
                              }
                              className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-bold"
                            >
                              Quick Assign P0
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {seat.hasMissingMpProfile && (
                      <div className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-lg bg-amber-950/30 border border-amber-800/50">
                        <div className="space-y-0.5">
                          <span className="inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-950 text-amber-300 border border-amber-700/70 mr-2">
                            MISSING CURRENT MP PROFILE
                          </span>
                          <span className="text-slate-300 text-[11px]">
                            {seat.missingMpProfileReason}
                          </span>
                        </div>
                        {activeUserRole === 'RESEARCH_LEAD' && (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                handlePrepareAssignment(seat, 'MISSING_MP_PROFILE')
                              }
                              className="px-2 py-1 rounded bg-slate-800 hover:bg-blue-600 text-white text-[10px] font-semibold"
                            >
                              Configure Task
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleQuickAssignSeatGap(seat, 'MISSING_MP_PROFILE')
                              }
                              className="px-2 py-1 rounded bg-amber-600 hover:bg-amber-500 text-white text-[10px] font-bold"
                            >
                              Quick Assign P0
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {seat.hasOutdatedBoundaryData && (
                      <div className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-lg bg-purple-950/30 border border-purple-800/50">
                        <div className="space-y-0.5">
                          <span className="inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-purple-950 text-purple-300 border border-purple-700/70 mr-2">
                            OUTDATED BOUNDARY DATA
                          </span>
                          <span className="text-slate-300 text-[11px]">
                            {seat.outdatedBoundaryReason}
                          </span>
                        </div>
                        {activeUserRole === 'RESEARCH_LEAD' && (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                handlePrepareAssignment(seat, 'OUTDATED_BOUNDARY_DATA')
                              }
                              className="px-2 py-1 rounded bg-slate-800 hover:bg-blue-600 text-white text-[10px] font-semibold"
                            >
                              Configure Task
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleQuickAssignSeatGap(seat, 'OUTDATED_BOUNDARY_DATA')
                              }
                              className="px-2 py-1 rounded bg-purple-600 hover:bg-purple-500 text-white text-[10px] font-bold"
                            >
                              Quick Assign P0
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Assigned Task Chips on this Seat */}
                  {seat.assignedTasks.length > 0 && (
                    <div className="pt-1.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {seat.assignedTasks.map((t) => (
                          <span
                            key={t.id}
                            className="px-2 py-0.5 rounded bg-blue-950/90 border border-blue-600/60 text-blue-200 font-mono text-[10px]"
                          >
                            {t.id}: {t.assignedToAgentOrAnalyst} ({t.status})
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
            <span className="text-slate-400 font-mono">
              Page {currentPage} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white"
              >
                Next
              </button>
            </div>
          </div>
        </div>

        {/* Right 5 Columns: Research Lead Task Assignment Desk & Active Task Queue */}
        <div className="lg:col-span-5 space-y-5">
          {/* Task Assignment Form Card */}
          <form
            onSubmit={handleAssignTaskSubmit}
            className="bg-[#0F1932] border border-blue-500/50 rounded-2xl p-5 space-y-3.5 text-xs shadow-lg"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-bold text-white">
                  Research Lead — Assign Data Enrichment Task
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700/60 font-mono text-[10px]">
                ROLE: {activeUserRole}
              </span>
            </div>

            {selectedTargetSeatRecord && (
              <div className="p-3 rounded-xl bg-[#091022] border border-slate-800 space-y-1">
                <div className="text-[10px] font-mono text-slate-400">
                  TARGET FLAGGED CONSTITUENCY
                </div>
                <div className="font-bold text-white text-sm">
                  {selectedTargetSeatRecord.constituencyName} (
                  {selectedTargetSeatRecord.constituencyId})
                </div>
                <div className="text-slate-400 text-[11px]">
                  {selectedTargetSeatRecord.stateName} · Current Rep:{' '}
                  {selectedTargetSeatRecord.currentRepresentativeName} · Delimitation:{' '}
                  {selectedTargetSeatRecord.delimitationBaseline}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1 block">
                <span className="text-slate-300 font-semibold">Missing Information Flag</span>
                <select
                  aria-label="Missing Information Flag Category"
                  value={formGapType}
                  onChange={(e) => {
                    const nextGap = e.target.value as MissingInformationGapType;
                    setFormGapType(nextGap);
                    setFormAssignee(GAP_TYPE_METADATA[nextGap].defaultAssignee);
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-[#091022] border border-slate-700 text-white font-mono"
                >
                  <option value="NULL_HISTORICAL_RESULTS">
                    Null Historical Election Results
                  </option>
                  <option value="MISSING_MP_PROFILE">
                    Missing Current MP / MLA Profile
                  </option>
                  <option value="OUTDATED_BOUNDARY_DATA">
                    Outdated Boundary / GIS Data
                  </option>
                </select>
              </label>

              <label className="space-y-1 block">
                <span className="text-slate-300 font-semibold">Priority &amp; SLA</span>
                <select
                  aria-label="Task Priority Level"
                  value={formPriority}
                  onChange={(e) =>
                    setFormPriority(e.target.value as EnrichmentTaskPriority)
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#091022] border border-slate-700 text-white font-mono"
                >
                  <option value="P0_IMMEDIATE">P0 — Immediate (24h SLA)</option>
                  <option value="P1_HIGH">P1 — High (72h SLA)</option>
                  <option value="P2_SCHEDULED">P2 — Scheduled Audit</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1 block">
                <span className="text-slate-300 font-semibold">
                  Assign to Specialist Agent / Analyst
                </span>
                <select
                  aria-label="Assign to Specialist Agent or Analyst"
                  value={formAssignee}
                  onChange={(e) => setFormAssignee(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#091022] border border-slate-700 text-white"
                >
                  {RESEARCH_LEAD_SPECIALIST_ASSIGNEES.map((agent) => (
                    <option key={agent} value={agent}>
                      {agent}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 block">
                <span className="text-slate-300 font-semibold">Target Due Date</span>
                <input
                  type="date"
                  value={formDueDate}
                  onChange={(e) => setFormDueDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#091022] border border-slate-700 text-white font-mono"
                />
              </label>
            </div>

            <label className="space-y-1 block">
              <span className="text-slate-300 font-semibold">
                Enrichment Directive &amp; Source Instructions
              </span>
              <textarea
                rows={2}
                value={formInstructions}
                onChange={(e) => setFormInstructions(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#091022] border border-slate-700 text-white"
              />
            </label>

            <button
              type="submit"
              disabled={activeUserRole !== 'RESEARCH_LEAD'}
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold inline-flex items-center justify-center gap-2 shadow-md"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Assign Enrichment Task as Research Lead</span>
            </button>
          </form>

          {/* Active Research Lead Assigned Tasks Ledger */}
          <div className="bg-[#0F1932] border border-slate-800 rounded-2xl p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <h3 className="text-sm font-bold text-white">
                Assigned Enrichment Tasks ({tasks.length})
              </h3>
              <span className="font-mono text-[11px] text-emerald-400">
                {auditSummary.assignedInProgressTasksCount} Active ·{' '}
                {auditSummary.enrichedVerifiedTasksCount} Verified
              </span>
            </div>

            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {tasks.map((task) => {
                const meta = GAP_TYPE_METADATA[task.missingGapType];
                const isVerified = task.status === 'ENRICHED_VERIFIED';
                return (
                  <div
                    key={task.id}
                    className="p-3 rounded-xl bg-[#091022] border border-slate-800 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[10px] text-slate-400">
                          {task.id}
                        </span>
                        <button
                          type="button"
                          onClick={() => onOpenConstituencyProfile(task.constituencyId)}
                          className="font-bold text-white hover:text-blue-400 hover:underline"
                        >
                          {task.constituencyName} ({task.constituencyId})
                        </button>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded border font-mono text-[10px] font-bold ${meta.badgeClass}`}
                      >
                        {meta.shortBadge}
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-300">
                      {task.gapDescription}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800/80 text-[11px]">
                      <div className="text-slate-400">
                        Assignee:{' '}
                        <strong className="text-slate-200">
                          {task.assignedToAgentOrAnalyst}
                        </strong>{' '}
                        · Priority:{' '}
                        <span className="font-mono text-amber-400">{task.priority}</span>
                      </div>

                      {isVerified ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-mono font-bold text-[10px]">
                          <CheckCircle2 className="w-3.5 h-3.5" /> ENRICHED &amp; VERIFIED
                        </span>
                      ) : (
                        activeUserRole === 'RESEARCH_LEAD' && (
                          <button
                            type="button"
                            onClick={() => handleResolveTaskAndEnrich(task)}
                            className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px]"
                          >
                            Verify &amp; Complete
                          </button>
                        )
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
