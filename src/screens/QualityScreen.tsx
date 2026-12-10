import React, { useState, useEffect, useRef } from 'react';
import {
  ClipboardCheck,
  Clock,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  FileUp,
} from 'lucide-react';
import { useTraceSure } from '../context/TraceSureContext';

interface QualityScreenProps {
  tempInputRef: React.RefObject<HTMLInputElement | null>;
}

export const QualityScreen: React.FC<QualityScreenProps> = ({ tempInputRef }) => {
  const {
    inspections,
    inspectionHistory,
    selectedInspectionId,
    setSelectedInspectionId,
    globalSearch,
    saveInspectionTest,
    updateInspectionResult,
    showToast,
  } = useTraceSure();

  const [resultFilter, setResultFilter] = useState<'all' | 'Passed' | 'Pending' | 'Failed'>('all');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedInspection =
    inspections.find((i) => i.id === selectedInspectionId) ?? inspections[0];

  const [temp, setTemp] = useState(selectedInspection?.temp ?? '');
  const [ph, setPh] = useState(selectedInspection?.ph ?? '');
  const [appearance, setAppearance] = useState(selectedInspection?.appearance ?? 'Normal / Uniform');
  const [contamination, setContamination] = useState(
    selectedInspection?.contamination ?? 'Negative (Clear)'
  );
  const [remarks, setRemarks] = useState(selectedInspection?.remarks ?? '');

  useEffect(() => {
    if (!selectedInspection) return;
    setTemp(selectedInspection.temp);
    setPh(selectedInspection.ph);
    setAppearance(selectedInspection.appearance);
    setContamination(selectedInspection.contamination);
    setRemarks(selectedInspection.remarks);
  }, [selectedInspection]);

  const q = globalSearch.trim().toLowerCase();

  const filteredInspections = inspections.filter((ins) => {
    const matchFilter =
      resultFilter === 'all' ||
      ins.result === resultFilter ||
      (resultFilter === 'Failed' && ins.result === 'Quarantined');
    const matchQ =
      !q ||
      ins.batchId.toLowerCase().includes(q) ||
      ins.product.toLowerCase().includes(q) ||
      ins.inspector.toLowerCase().includes(q);
    return matchFilter && matchQ;
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInspection) return;
    saveInspectionTest(selectedInspection.id, {
      temp,
      ph,
      appearance,
      contamination,
      remarks,
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedInspection) return;
    const kb = Math.max(12, Math.round(file.size / 1024));
    saveInspectionTest(selectedInspection.id, {
      coaFilename: file.name,
      coaSize: `${kb} KB`,
    });
    showToast(`Attached ${file.name} (${kb} KB) to ${selectedInspection.batchId}`);
  };

  const getBadgeStyle = (result: string) => {
    if (result === 'Passed') return 'bg-success-container text-on-success-container';
    if (result === 'Pending') return 'bg-warning-container text-on-warning-container';
    return 'bg-light-error-container text-light-on-error-container';
  };

  const totalInspectionsCount = inspections.length;
  const passedCount = inspections.filter((i) => i.result === 'Passed').length;
  const pendingCount = inspections.filter((i) => i.result === 'Pending').length;
  const failedCount = inspections.filter((i) => i.result === 'Failed').length;
  const quarantinedCount = inspections.filter((i) => i.result === 'Quarantined').length;
  const passRateDisplay =
    totalInspectionsCount > 0
      ? `${((passedCount / totalInspectionsCount) * 100).toFixed(1)}% pass`
      : '0% pass';

  return (
    <div className="flex flex-col gap-6">
      {/* 5 KPI Cards */}
      <section
        aria-label="Quality Control KPIs"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-stretch"
      >
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col justify-between gap-3 h-full">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-light-on-surface-variant">
              Total Inspections
            </h2>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-DEFAULT bg-light-surface-container-low text-light-primary">
              <ClipboardCheck className="w-4 h-4" />
            </span>
          </header>
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-headline-lg text-light-on-surface tabular-nums">
              {totalInspectionsCount}
            </p>
            <span className="font-label text-label-sm text-success">{passRateDisplay}</span>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col justify-between gap-3 h-full">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-light-on-surface-variant">Pending</h2>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-DEFAULT bg-warning-container text-on-warning-container">
              <Clock className="w-4 h-4" />
            </span>
          </header>
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-headline-lg text-warning tabular-nums">
              {pendingCount}
            </p>
            <span className="font-label text-label-sm text-warning">Lab queue</span>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col justify-between gap-3 h-full">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-light-on-surface-variant">Passed</h2>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-DEFAULT bg-success-container text-on-success-container">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </header>
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-headline-lg text-success tabular-nums">
              {passedCount}
            </p>
            <span className="font-label text-label-sm text-success">Cleared</span>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-error/40 rounded-md p-4 shadow-sm flex flex-col justify-between gap-3 h-full">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-light-error">Failed</h2>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-DEFAULT bg-light-error-container text-light-on-error-container">
              <XCircle className="w-4 h-4" />
            </span>
          </header>
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-headline-lg text-light-error tabular-nums">
              {failedCount}
            </p>
            <span className="font-label text-label-sm text-light-error">Action req.</span>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-error/40 rounded-md p-4 shadow-sm flex flex-col justify-between gap-3 h-full">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-light-error">Quarantined</h2>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-DEFAULT bg-light-error-container text-light-on-error-container">
              <ShieldAlert className="w-4 h-4" />
            </span>
          </header>
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-headline-lg text-light-error tabular-nums">
              {quarantinedCount}
            </p>
            <span className="font-label text-label-sm text-light-error">Locked lots</span>
          </div>
        </article>
      </section>

      {/* Alerts for Failed & Overdue Inspections */}
      <section aria-label="Failed and Overdue Inspection Alerts" className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-md border border-light-error/40 bg-light-error-container/35 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-DEFAULT bg-light-error text-light-on-error shrink-0">
              <ShieldAlert className="w-4 h-4" />
            </span>
            <div>
              <p className="font-title text-title-md text-light-error">
                Failed Inspection · RM-2026-002 (Tomato Paste)
              </p>
              <p className="font-body text-body-sm text-light-on-surface">
                Temperature excursion (8.4°C) &amp; elevated microbial count. Lot quarantined at
                Hyderabad Hub.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSelectedInspectionId('INS-402')}
            className="shrink-0 font-label text-label-sm text-light-error hover:underline whitespace-nowrap"
          >
            Inspect →
          </button>
        </div>

        <div className="p-4 rounded-md border border-warning/40 bg-warning-container/40 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-DEFAULT bg-warning text-on-warning shrink-0">
              <Clock className="w-4 h-4" />
            </span>
            <div>
              <p className="font-title text-title-md text-on-warning-container">
                Overdue QA Review · RM-2026-005 (Raw Milk)
              </p>
              <p className="font-body text-body-sm text-light-on-surface">
                Pending lab confirmation for 26 hours at Vijayawada Depot. Expires in 72 hours.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSelectedInspectionId('INS-404')}
            className="shrink-0 font-label text-label-sm text-on-warning-container hover:underline whitespace-nowrap"
          >
            Test Now →
          </button>
        </div>
      </section>

      {/* Row 2: Inspection Records Table (7 cols) + Inspection Details & Testing Form (5 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden flex flex-col">
          <div className="p-5 border-b border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Quality Inspection Records
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Select a record to review lab test parameters, certificates, and approval controls.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {(['all', 'Passed', 'Pending', 'Failed'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setResultFilter(tab)}
                  className={`px-2.5 py-1 rounded-full font-label text-label-sm transition-colors whitespace-nowrap ${
                    resultFilter === tab
                      ? 'bg-light-primary text-light-on-primary'
                      : tab === 'Passed'
                      ? 'bg-success-container text-on-success-container'
                      : tab === 'Pending'
                      ? 'bg-warning-container text-on-warning-container'
                      : tab === 'Failed'
                      ? 'bg-light-error-container text-light-on-error-container'
                      : 'bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container'
                  }`}
                >
                  {tab === 'all' ? 'All' : tab}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Batch ID
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Product / Material
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Type
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Date
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Inspector
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Result
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filteredInspections.map((ins) => {
                  const isSelected = selectedInspection?.id === ins.id;
                  return (
                    <tr
                      key={ins.id}
                      onClick={() => setSelectedInspectionId(ins.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-light-surface-container-low'
                          : 'hover:bg-light-surface-container-low'
                      }`}
                    >
                      <td
                        className={`px-4 py-3 font-mono text-mono-sm tabular-nums ${
                          ins.result === 'Failed' || ins.result === 'Quarantined'
                            ? 'text-light-error'
                            : ins.result === 'Pending'
                            ? 'text-warning'
                            : 'text-light-primary'
                        }`}
                      >
                        {ins.batchId}
                      </td>
                      <td className="px-4 py-3 font-body text-body-sm text-light-on-surface">
                        {ins.product}
                      </td>
                      <td className="px-4 py-3 font-body text-body-sm text-light-on-surface-variant">
                        {ins.type}
                      </td>
                      <td className="px-4 py-3 font-body text-body-sm text-light-on-surface-variant tabular-nums">
                        {ins.date}
                      </td>
                      <td className="px-4 py-3 font-body text-body-sm text-light-on-surface">
                        {ins.inspector}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${getBadgeStyle(
                            ins.result
                          )}`}
                        >
                          {ins.result}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Inspection Details + Testing Form */}
        {selectedInspection && (
          <aside
            aria-label="Inspection Details and Testing Form"
            className="xl:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-4"
          >
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-light-outline-variant">
              <div>
                <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                  {selectedInspection.id} · {selectedInspection.batchId}
                </span>
                <h3 className="font-headline text-headline-md text-light-on-surface mt-0.5">
                  {selectedInspection.product}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {selectedInspection.type} · Inspector: {selectedInspection.inspector}
                </p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full font-label text-label-sm whitespace-nowrap shrink-0 ${getBadgeStyle(
                  selectedInspection.result
                )}`}
              >
                {selectedInspection.result}
              </span>
            </div>

            <form onSubmit={handleSave} className="flex flex-col gap-3">
              <span className="font-label text-label-md text-light-on-surface">
                Quality Testing Parameters
              </span>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="qc-temp" className="block font-label text-label-sm text-light-on-surface-variant mb-1">
                    Temperature (°C)
                  </label>
                  <input
                    id="qc-temp"
                    ref={tempInputRef}
                    type="text"
                    value={temp}
                    onChange={(e) => setTemp(e.target.value)}
                    className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-mono text-mono-sm focus:border-light-secondary focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="qc-ph" className="block font-label text-label-sm text-light-on-surface-variant mb-1">
                    pH Level
                  </label>
                  <input
                    id="qc-ph"
                    type="text"
                    value={ph}
                    onChange={(e) => setPh(e.target.value)}
                    className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-mono text-mono-sm focus:border-light-secondary focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="qc-appear" className="block font-label text-label-sm text-light-on-surface-variant mb-1">
                    Appearance
                  </label>
                  <select
                    id="qc-appear"
                    value={appearance}
                    onChange={(e) => setAppearance(e.target.value)}
                    className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-body text-body-sm focus:border-light-secondary focus:outline-none"
                  >
                    <option value="Normal / Uniform">Normal / Uniform</option>
                    <option value="Discolored">Discolored</option>
                    <option value="Separated">Separated</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="qc-contam" className="block font-label text-label-sm text-light-on-surface-variant mb-1">
                    Contamination Test
                  </label>
                  <select
                    id="qc-contam"
                    value={contamination}
                    onChange={(e) => setContamination(e.target.value)}
                    className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-body text-body-sm focus:border-light-secondary focus:outline-none"
                  >
                    <option value="Negative (Clear)">Negative (Clear)</option>
                    <option value="Pending Lab">Pending Lab</option>
                    <option value="Positive (Alert)">Positive (Alert)</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="qc-remarks" className="block font-label text-label-sm text-light-on-surface-variant mb-1">
                  Inspector Remarks
                </label>
                <textarea
                  id="qc-remarks"
                  rows={2}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-body text-body-sm focus:border-light-secondary focus:outline-none"
                />
              </div>

              <div className="p-3 rounded-DEFAULT bg-light-surface-container-low border border-dashed border-light-outline-variant flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileUp className="w-5 h-5 text-light-primary shrink-0" />
                  <div className="min-w-0">
                    <p className="font-label text-label-sm text-light-on-surface truncate">
                      {selectedInspection.coaFilename}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Uploaded · {selectedInspection.coaSize}
                    </p>
                  </div>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.png,.jpg"
                  className="hidden"
                  onChange={handleFileUpload}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="shrink-0 px-3 py-1.5 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-primary hover:bg-light-surface-container whitespace-nowrap"
                >
                  Upload PDF
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2">
                <button
                  type="submit"
                  className="px-3 py-2 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container whitespace-nowrap"
                >
                  Save Results
                </button>
                <button
                  type="button"
                  onClick={() => updateInspectionResult(selectedInspection.id, 'Passed')}
                  className="px-3 py-2 rounded-DEFAULT bg-success text-on-success font-label text-label-sm hover:opacity-90 whitespace-nowrap"
                >
                  Approve Lot
                </button>
                <button
                  type="button"
                  onClick={() => updateInspectionResult(selectedInspection.id, 'Quarantined')}
                  className="px-3 py-2 rounded-DEFAULT bg-light-error text-light-on-error font-label text-label-sm hover:opacity-90 whitespace-nowrap"
                >
                  Quarantine
                </button>
              </div>
            </form>
          </aside>
        )}
      </div>

      {/* Row 3: Quality Trend Chart (6 cols) + Inspection History (6 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <section className="xl:col-span-6 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Quality Inspection Trend (6 Weeks)
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Weekly pass rate vs. failed &amp; quarantined lots
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums whitespace-nowrap">
              96.2% Avg
            </span>
          </div>

          <div className="w-full pt-2">
            <div className="grid grid-cols-6 gap-3 items-end h-40 border-b border-light-outline-variant pb-2">
              {[
                { wk: 'W1', label: '95%', h: 85, sec: false },
                { wk: 'W2', label: '97%', h: 92, sec: false },
                { wk: 'W3', label: '94%', h: 80, sec: true },
                { wk: 'W4', label: '98%', h: 96, sec: false },
                { wk: 'W5', label: '96%', h: 88, sec: false },
                { wk: 'W6', label: '96%', h: 90, sec: true },
              ].map((bar) => (
                <div key={bar.wk} className="flex flex-col items-center gap-1 h-full justify-end">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {bar.label}
                  </span>
                  <div
                    className={`w-full max-w-[36px] rounded-t-sm ${
                      bar.sec ? 'bg-light-secondary' : 'bg-light-primary'
                    }`}
                    style={{ height: `${bar.h}%` }}
                  />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-6 gap-3 text-center pt-2 font-label text-label-sm text-light-on-surface-variant">
              <span>W1</span>
              <span>W2</span>
              <span>W3</span>
              <span>W4</span>
              <span>W5</span>
              <span>W6</span>
            </div>
          </div>
        </section>

        <section className="xl:col-span-6 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Inspection History
            </h2>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Latest QA Sign-offs
            </span>
          </div>
          <div className="divide-y divide-light-outline-variant">
            {inspectionHistory.map((entry) => (
              <div key={entry.id} className="py-3 flex items-start justify-between gap-3">
                <div>
                  <p
                    className={`font-title text-title-md ${
                      entry.status === 'Quarantined' || entry.status === 'Failed'
                        ? 'text-light-error'
                        : 'text-light-on-surface'
                    }`}
                  >
                    {entry.title}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {entry.meta}
                  </p>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap shrink-0 ${getBadgeStyle(
                    entry.status
                  )}`}
                >
                  {entry.status}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
