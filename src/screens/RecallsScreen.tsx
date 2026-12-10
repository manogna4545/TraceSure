import React, { useState } from 'react';
import {
  Siren,
  GitBranch,
  AlertOctagon,
  SearchCheck,
  Boxes,
  ShieldCheck,
  Plus,
  ArrowRight,
  X,
} from 'lucide-react';
import { useTraceSure } from '../context/TraceSureContext';

interface RecallsScreenProps {
  modalOpen: boolean;
  setModalOpen: (open: boolean) => void;
}

const RECALL_STAGES = [
  { num: 1, label: '1. Invest.' },
  { num: 2, label: '2. Batches' },
  { num: 3, label: '3. Notify' },
  { num: 4, label: '4. Recover' },
  { num: 5, label: '5. Resolve' },
];

export const RecallsScreen: React.FC<RecallsScreenProps> = ({ modalOpen, setModalOpen }) => {
  const {
    recalls,
    incidents,
    capas,
    selectedRecallId,
    setSelectedRecallId,
    globalSearch,
    createRecall,
    advanceRecallStage,
    submitIncident,
    toggleCapaStatus,
    navigateTo,
  } = useTraceSure();

  // Incident form state
  const [incBatch, setIncBatch] = useState('');
  const [incType, setIncType] = useState('Cold-Chain Excursion');
  const [incDesc, setIncDesc] = useState('');

  // Create Recall modal state
  const [recTitle, setRecTitle] = useState('');
  const [recBatch, setRecBatch] = useState('FB-2026-003');
  const [recSeverity, setRecSeverity] = useState<'Critical' | 'High' | 'Moderate'>('Critical');
  const [recReason, setRecReason] = useState('');

  const selectedRecall = recalls.find((r) => r.id === selectedRecallId) ?? recalls[0];
  const bannerRecall =
    recalls.find((r) => r.status === 'Active' && r.severity === 'Critical') ??
    recalls.find((r) => r.status === 'Active') ??
    recalls[0];

  const q = globalSearch.trim().toLowerCase();
  const filteredRecalls = recalls.filter(
    (rc) =>
      !q ||
      rc.id.toLowerCase().includes(q) ||
      rc.title.toLowerCase().includes(q) ||
      rc.batchId.toLowerCase().includes(q) ||
      rc.product.toLowerCase().includes(q) ||
      rc.distributors.some((d) => d.name.toLowerCase().includes(q))
  );

  const activeCount = recalls.filter((r) => r.status === 'Active').length;
  const investigatingCount = recalls.filter((r) => r.status === 'Investigating').length;
  const affectedBatchesCount = new Set(recalls.map((r) => r.batchId)).size;
  const resolvedCount = recalls.filter((r) => r.status === 'Resolved').length;

  const handleIncidentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!incBatch.trim() || !incDesc.trim()) return;
    submitIncident({
      batchId: incBatch.trim(),
      type: incType,
      description: incDesc.trim(),
    });
    setIncBatch('');
    setIncDesc('');
  };

  const handleCreateRecall = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recTitle.trim() || !recBatch.trim() || !recReason.trim()) return;
    createRecall({
      title: recTitle.trim(),
      batchId: recBatch.trim(),
      severity: recSeverity,
      reason: recReason.trim(),
    });
    setRecTitle('');
    setRecReason('');
    setModalOpen(false);
  };

  const getSeverityBadge = (severity: 'Critical' | 'High' | 'Moderate') => {
    if (severity === 'Critical') return 'bg-light-error text-light-on-error';
    if (severity === 'High') return 'bg-warning-container text-on-warning-container';
    return 'bg-light-surface-container-low text-light-on-surface';
  };

  const getRecallStatusBadge = (status: 'Active' | 'Investigating' | 'Resolved') => {
    if (status === 'Active') return 'bg-light-error-container text-light-on-error-container';
    if (status === 'Investigating') return 'bg-warning-container text-on-warning-container';
    return 'bg-success-container text-on-success-container';
  };

  const getCapaBadgeStyle = (status: 'In Progress' | 'Verified' | 'Completed') => {
    if (status === 'Completed') return 'bg-success-container text-on-success-container';
    if (status === 'Verified') return 'bg-light-secondary-container text-light-on-secondary-container';
    return 'bg-warning-container text-on-warning-container';
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Critical Warning Banner */}
      {bannerRecall && (
        <section
          aria-label="Critical Recall Warning"
          className="p-4 rounded-md border border-light-error/50 bg-light-error-container/45 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-DEFAULT bg-light-error text-light-on-error shrink-0">
              <Siren className="w-5 h-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-light-error text-light-on-error font-label text-label-sm whitespace-nowrap">
                  CLASS I CRITICAL RECALL
                </span>
                <span className="font-mono text-mono-sm text-light-error tabular-nums">
                  {bannerRecall.id} · {bannerRecall.batchId}
                </span>
              </div>
              <p className="font-title text-title-md text-light-on-surface mt-1">
                {bannerRecall.product} — {bannerRecall.title}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                3 distributors notified across Chennai &amp; Bengaluru. 2,304 of 3,600 cartons
                recovered (64%).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('traceability', { batchId: bannerRecall.batchId })}
            className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-DEFAULT bg-light-error text-light-on-error font-label text-label-sm hover:opacity-90 whitespace-nowrap"
          >
            <GitBranch className="w-4 h-4" />
            <span>Trace Affected Lots</span>
          </button>
        </section>
      )}

      {/* 4 KPI Cards */}
      <section aria-label="Recall KPIs" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <article className="bg-light-surface-container-lowest border border-light-error/40 rounded-md p-4 shadow-sm flex flex-col justify-between gap-3 h-full">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-light-error">Active Recalls</h2>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-DEFAULT bg-light-error-container text-light-on-error-container">
              <AlertOctagon className="w-4 h-4" />
            </span>
          </header>
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-headline-lg text-light-error tabular-nums">
              {activeCount}
            </p>
            <span className="font-label text-label-sm text-light-error">Class I Urgent</span>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-warning/40 rounded-md p-4 shadow-sm flex flex-col justify-between gap-3 h-full">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-warning">Under Investigation</h2>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-DEFAULT bg-warning-container text-on-warning-container">
              <SearchCheck className="w-4 h-4" />
            </span>
          </header>
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-headline-lg text-warning tabular-nums">
              {investigatingCount}
            </p>
            <span className="font-label text-label-sm text-warning">QA review open</span>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col justify-between gap-3 h-full">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-light-on-surface-variant">
              Affected Batches
            </h2>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-DEFAULT bg-light-error-container text-light-on-error-container">
              <Boxes className="w-4 h-4" />
            </span>
          </header>
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-headline-lg text-light-on-surface tabular-nums">
              {affectedBatchesCount}
            </p>
            <span className="font-label text-label-sm text-light-error">14,300 units</span>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col justify-between gap-3 h-full">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-light-on-surface-variant">
              Resolved Cases
            </h2>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-DEFAULT bg-success-container text-on-success-container">
              <ShieldCheck className="w-4 h-4" />
            </span>
          </header>
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-headline-lg text-success tabular-nums">
              {resolvedCount}
            </p>
            <span className="font-label text-label-sm text-success">99.4% recovery</span>
          </div>
        </article>
      </section>

      {/* Row 2: Active Recall Cases Table (7 cols) + Recall Case Detail & 5-Stage Progress Tracker (5 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden flex flex-col">
          <div className="p-5 border-b border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Recall &amp; Incident Cases
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Select a case to inspect affected batches, distributor notifications, and recovery
                progress.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-2 rounded-DEFAULT bg-light-error text-light-on-error font-label text-label-sm hover:opacity-90 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Create Recall</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Recall ID
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Incident &amp; Product
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Batch ID
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Severity
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Created
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filteredRecalls.map((rc) => {
                  const isSelected = selectedRecall?.id === rc.id;
                  return (
                    <tr
                      key={rc.id}
                      onClick={() => setSelectedRecallId(rc.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-light-error-container/20'
                          : 'hover:bg-light-surface-container-low'
                      }`}
                    >
                      <td
                        className={`px-4 py-3 font-mono text-mono-sm tabular-nums ${
                          rc.severity === 'Critical'
                            ? 'text-light-error'
                            : rc.severity === 'High'
                            ? 'text-warning'
                            : 'text-light-primary'
                        }`}
                      >
                        {rc.id}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-title text-title-md text-light-on-surface">{rc.title}</p>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {rc.product}
                        </p>
                      </td>
                      <td
                        className={`px-4 py-3 font-mono text-mono-sm tabular-nums ${
                          rc.severity === 'Critical'
                            ? 'text-light-error'
                            : rc.severity === 'High'
                            ? 'text-warning'
                            : 'text-light-primary'
                        }`}
                      >
                        {rc.batchId}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${getSeverityBadge(
                            rc.severity
                          )}`}
                        >
                          {rc.severity}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-body text-body-sm text-light-on-surface-variant tabular-nums">
                        {rc.createdDate}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${getRecallStatusBadge(
                            rc.status
                          )}`}
                        >
                          {rc.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {filteredRecalls.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center font-body text-body-sm text-light-on-surface-variant"
                    >
                      No recall cases match your search query.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Recall Case Detail + 5-Stage Progress Tracker */}
        {selectedRecall && (
          <aside
            aria-label="Recall Case Details"
            className="xl:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-4"
          >
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-light-outline-variant">
              <div>
                <span className="font-mono text-mono-sm text-light-error tabular-nums">
                  {selectedRecall.id} · {selectedRecall.batchId}
                </span>
                <h3 className="font-headline text-headline-md text-light-on-surface mt-0.5">
                  {selectedRecall.title}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {selectedRecall.product} · {selectedRecall.facility}
                </p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full font-label text-label-sm whitespace-nowrap shrink-0 ${getRecallStatusBadge(
                  selectedRecall.status
                )}`}
              >
                {selectedRecall.status}
              </span>
            </div>

            {/* 5-Stage Recall Progress Tracker */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-md text-light-on-surface">
                  Recall Progress Tracker
                </span>
                <span className="font-mono text-mono-sm text-light-error tabular-nums">
                  {selectedRecall.recoveryText}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5 text-center">
                {RECALL_STAGES.map((st) => {
                  const isDone =
                    selectedRecall.status === 'Resolved' || st.num < selectedRecall.currentStage;
                  const isCurrent =
                    selectedRecall.status !== 'Resolved' && st.num === selectedRecall.currentStage;
                  return (
                    <span
                      key={st.num}
                      className={`py-1.5 px-1 rounded-sm font-label text-label-sm ${
                        isDone
                          ? 'bg-success-container text-on-success-container'
                          : isCurrent
                          ? 'bg-warning-container text-on-warning-container'
                          : 'bg-light-surface-container-low text-light-on-surface-variant'
                      }`}
                    >
                      {st.label}
                    </span>
                  );
                })}
              </div>
              {selectedRecall.currentStage < 5 && (
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => advanceRecallStage(selectedRecall.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-primary hover:bg-light-surface-container-low whitespace-nowrap"
                  >
                    <span>Advance Stage</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Affected Chain */}
            <div className="p-3 rounded-DEFAULT bg-light-surface-container-low flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Affected Chain
                </span>
                <button
                  type="button"
                  onClick={() => navigateTo('traceability', { batchId: selectedRecall.batchId })}
                  className="font-label text-label-sm text-light-primary hover:underline whitespace-nowrap"
                >
                  Open Genealogy →
                </button>
              </div>
              <p className="font-mono text-mono-sm text-light-on-surface">
                {selectedRecall.affectedChain}
              </p>
            </div>

            {/* Distributor Notification & Recovery */}
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-md text-light-on-surface">
                Distributor Notification &amp; Recovery
              </span>
              <div className="divide-y divide-light-outline-variant">
                {selectedRecall.distributors.map((d) => (
                  <div key={d.name} className="py-2 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-title text-title-md text-light-on-surface">{d.name}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {d.details}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap shrink-0 ${
                        d.statusType === 'success'
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      {d.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* Row 3: Incident Reporting Form (5 cols) + CAPA Tracking (7 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-4">
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Report New Incident
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Log customer complaints, transit excursions, or lab anomalies for QA triage.
            </p>
          </div>
          <form onSubmit={handleIncidentSubmit} className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="inc-batch" className="block font-label text-label-sm text-light-on-surface-variant mb-1">
                  Batch / Lot ID
                </label>
                <input
                  id="inc-batch"
                  type="text"
                  required
                  value={incBatch}
                  onChange={(e) => setIncBatch(e.target.value)}
                  placeholder="e.g. FB-2026-003"
                  className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-mono text-mono-sm focus:border-light-secondary focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="inc-type" className="block font-label text-label-sm text-light-on-surface-variant mb-1">
                  Incident Type
                </label>
                <select
                  id="inc-type"
                  value={incType}
                  onChange={(e) => setIncType(e.target.value)}
                  className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-body text-body-sm focus:border-light-secondary focus:outline-none"
                >
                  <option value="Cold-Chain Excursion">Cold-Chain Excursion</option>
                  <option value="Packaging Defect">Packaging Defect</option>
                  <option value="Customer Complaint">Customer Complaint</option>
                  <option value="Contamination Alert">Contamination Alert</option>
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="inc-desc" className="block font-label text-label-sm text-light-on-surface-variant mb-1">
                Incident Description
              </label>
              <textarea
                id="inc-desc"
                rows={3}
                required
                value={incDesc}
                onChange={(e) => setIncDesc(e.target.value)}
                placeholder="Describe observed defect, affected hub, and immediate containment..."
                className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-body text-body-sm focus:border-light-secondary focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-DEFAULT bg-navy text-on-navy font-label text-label-md hover:opacity-95 transition-opacity"
            >
              Submit Incident Report
            </button>
          </form>

          {incidents.length > 0 && (
            <div className="pt-3 border-t border-light-outline-variant flex flex-col gap-2">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Recently Logged Triage Tickets ({incidents.length})
              </span>
              <div className="divide-y divide-light-outline-variant">
                {incidents.slice(0, 3).map((inc) => (
                  <div key={inc.id} className="py-2 flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-mono-sm text-light-primary tabular-nums">
                        {inc.id} · {inc.batchId}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface">{inc.type}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm whitespace-nowrap">
                      {inc.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* CAPA Tracking */}
        <section className="xl:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between">
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Corrective &amp; Preventive Actions (CAPA)
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Root-cause remediation tasks linked to recalls and QA failures (click status to
                update)
              </p>
            </div>
            <span className="font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
              {capas.length} Active CAPAs
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    CAPA ID
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Action Item
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Owner
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Due Date
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {capas.map((c) => (
                  <tr key={c.id} className="hover:bg-light-surface-container-low transition-colors">
                    <td className="px-4 py-3 font-mono text-mono-sm text-light-primary tabular-nums">
                      {c.id}
                    </td>
                    <td className="px-4 py-3 font-body text-body-sm text-light-on-surface">
                      {c.action}
                    </td>
                    <td className="px-4 py-3 font-body text-body-sm text-light-on-surface">
                      {c.owner}
                    </td>
                    <td className="px-4 py-3 font-body text-body-sm text-light-on-surface-variant tabular-nums">
                      {c.dueDate}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleCapaStatus(c.id)}
                        title="Click to cycle remediation status"
                        className={`px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap transition-opacity hover:opacity-85 ${getCapaBadgeStyle(
                          c.status
                        )}`}
                      >
                        {c.status}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Create Recall Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rec-modal-title"
        >
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-light-outline-variant flex items-center justify-between">
              <h2 id="rec-modal-title" className="font-headline text-title-lg text-light-error">
                Initiate Recall Case
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-DEFAULT text-light-on-surface-variant hover:bg-light-surface-container-low"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateRecall} className="p-6 flex flex-col gap-4">
              <div>
                <label htmlFor="rec-title" className="block font-label text-label-md text-light-on-surface mb-1">
                  Incident Title
                </label>
                <input
                  id="rec-title"
                  type="text"
                  required
                  value={recTitle}
                  onChange={(e) => setRecTitle(e.target.value)}
                  placeholder="e.g. Suspected Foreign Particle"
                  className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-body text-body-sm focus:border-light-secondary focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="rec-batch" className="block font-label text-label-md text-light-on-surface mb-1">
                    Affected Batch ID
                  </label>
                  <input
                    id="rec-batch"
                    type="text"
                    required
                    value={recBatch}
                    onChange={(e) => setRecBatch(e.target.value)}
                    className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-mono text-mono-sm focus:border-light-secondary focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="rec-sev" className="block font-label text-label-md text-light-on-surface mb-1">
                    Severity
                  </label>
                  <select
                    id="rec-sev"
                    value={recSeverity}
                    onChange={(e) =>
                      setRecSeverity(e.target.value as 'Critical' | 'High' | 'Moderate')
                    }
                    className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-body text-body-sm focus:border-light-secondary focus:outline-none"
                  >
                    <option value="Critical">Critical (Class I)</option>
                    <option value="High">High (Class II)</option>
                    <option value="Moderate">Moderate (Class III)</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="rec-reason" className="block font-label text-label-md text-light-on-surface mb-1">
                  Reason &amp; Description
                </label>
                <textarea
                  id="rec-reason"
                  rows={3}
                  required
                  value={recReason}
                  onChange={(e) => setRecReason(e.target.value)}
                  placeholder="Specify root cause and immediate containment instructions..."
                  className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-body text-body-sm focus:border-light-secondary focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-DEFAULT border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container-low"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-DEFAULT bg-light-error text-light-on-error font-label text-label-md hover:opacity-90"
                >
                  Initiate Recall
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
