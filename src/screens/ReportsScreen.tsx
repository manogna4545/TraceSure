import React, { useState } from 'react';
import {
  Package,
  GitBranch,
  Award,
  ClipboardCheck,
  Warehouse,
  AlertOctagon,
  Download,
} from 'lucide-react';
import { useTraceSure } from '../context/TraceSureContext';
import type { ComplianceReport } from '../types/tracesure';

export function triggerTextDownload(filename: string, content: string, mime = 'text/csv') {
  const blob = new Blob([content], { type: `${mime};charset=utf-8;` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export const ReportsScreen: React.FC = () => {
  const {
    reports,
    recalls,
    incidents,
    shipments,
    suppliers,
    productionOrders,
    inspections,
    inventory,
    dateRange,
    globalSearch,
    showToast,
  } = useTraceSure();

  const [categoryFilter, setCategoryFilter] = useState('all');

  const q = globalSearch.trim().toLowerCase();
  const filteredReports = reports.filter((r) => {
    const matchCat = categoryFilter === 'all' || r.category === categoryFilter;
    const matchQ =
      !q ||
      r.name.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q) ||
      r.status.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const activeRecallCount = recalls.filter((r) => r.status === 'Active').length;
  const totalShipmentsCount = shipments.length;
  const deliveredShipmentsCount = shipments.filter((s) => s.status === 'Delivered').length;
  const transitShipmentsCount = shipments.filter(
    (s) => s.status === 'In Transit' || s.status === 'Preparing' || s.status === 'Dispatched'
  ).length;
  const delayedShipmentsCount = shipments.filter((s) => s.status === 'Delayed').length;

  const passedQcCount = inspections.filter((i) => i.result === 'Passed').length;
  const qcPassRate =
    inspections.length > 0 ? ((passedQcCount / inspections.length) * 100).toFixed(1) : '96.2';

  const verifiedSupplierCount = suppliers.filter((s) => s.status === 'Verified').length;
  const totalUnits = inventory.reduce((sum, item) => sum + item.quantityNum, 0);
  const availUnits = inventory
    .filter((i) => i.stockState === 'Available' || (!i.stockState && i.statusType === 'ok'))
    .reduce((sum, i) => sum + i.quantityNum, 0);
  const resUnits = inventory
    .filter((i) => i.stockState === 'Reserved')
    .reduce((sum, i) => sum + i.quantityNum, 0);
  const nearUnits = inventory
    .filter((i) => i.stockState === 'Near Expiry' || (!i.stockState && i.statusType === 'warning'))
    .reduce((sum, i) => sum + i.quantityNum, 0);
  const expUnits = inventory
    .filter((i) => i.stockState === 'Expired' || (!i.stockState && i.statusType === 'error'))
    .reduce((sum, i) => sum + i.quantityNum, 0);

  const availPct = totalUnits > 0 ? Math.round((availUnits / totalUnits) * 100) : 70;
  const resPct = totalUnits > 0 ? Math.round((resUnits / totalUnits) * 100) : 20;
  const nearPct = totalUnits > 0 ? Math.round((nearUnits / totalUnits) * 100) : 7;
  const expPct = Math.max(0, 100 - availPct - resPct - nearPct);

  const rangeBadgeText =
    dateRange === '7d'
      ? '7-Day Window'
      : dateRange === '90d'
      ? 'Quarter View'
      : dateRange === 'ytd'
      ? 'YTD Cumulative'
      : '30-Day Window';

  const trendBars =
    dateRange === '7d'
      ? [
          { wk: 'D1', h: 90, sec: false },
          { wk: 'D2', h: 94, sec: false },
          { wk: 'D3', h: 88, sec: true },
          { wk: 'D4', h: 96, sec: false },
          { wk: 'D5', h: 92, sec: false },
          { wk: 'D6', h: 95, sec: true },
        ]
      : dateRange === '90d'
      ? [
          { wk: 'Oct', h: 86, sec: false },
          { wk: 'Nov', h: 91, sec: false },
          { wk: 'Dec', h: 93, sec: true },
          { wk: 'Q1', h: 89, sec: false },
          { wk: 'Q2', h: 95, sec: false },
          { wk: 'Q3', h: 94, sec: true },
        ]
      : [
          { wk: 'W1', h: 85, sec: false },
          { wk: 'W2', h: 92, sec: false },
          { wk: 'W3', h: 80, sec: true },
          { wk: 'W4', h: 96, sec: false },
          { wk: 'W5', h: 88, sec: false },
          { wk: 'W6', h: 90, sec: true },
        ];

  const handleDownloadReport = (rep: ComplianceReport) => {
    const ext = rep.format === 'CSV' ? 'csv' : 'txt';
    const safeName = rep.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
    const body =
      rep.format === 'CSV'
        ? [
            'Report,Category,Generated Date,Status,Active Suppliers,Total Shipments,Active Recalls',
            `"${rep.name}",${rep.category},${rep.generatedDate},${rep.status},${suppliers.length},${totalShipmentsCount},${activeRecallCount}`,
          ].join('\n')
        : [
            `TRACESURE COMPLIANCE AUDIT EXPORT`,
            `Report Title: ${rep.name}`,
            `Category: ${rep.category}`,
            `Generated Date: ${rep.generatedDate}`,
            `Operational Status: ${rep.status}`,
            `QA Lead Sign-off: Ananya Sharma (ISO 22005 / FSSAI)`,
            `Tracked Units: 89,420 | Traceability Rate: 99.6% | Active Recalls: ${activeRecallCount}`,
          ].join('\n');

    triggerTextDownload(`${safeName}.${ext}`, body, rep.format === 'CSV' ? 'text/csv' : 'text/plain');
    showToast(`Downloaded ${rep.name} (${rep.format})`);
  };

  const getReportStatusBadge = (status: ComplianceReport['status']) => {
    if (status === 'Ready') return 'bg-success-container text-on-success-container';
    if (status === 'Action Needed') return 'bg-warning-container text-on-warning-container';
    return 'bg-light-error-container text-light-on-error-container';
  };

  return (
    <div className="flex flex-col gap-6">
      {/* 6 Analytics Overview KPI Cards */}
      <section
        aria-label="Analytics Overview KPIs"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 items-stretch"
      >
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-light-on-surface-variant">
              Products Tracked
            </h2>
            <Package className="w-4 h-4 text-light-primary" />
          </header>
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-headline-md text-light-on-surface tabular-nums">
              {totalUnits.toLocaleString()}
            </p>
            <span className="font-label text-label-sm text-success">{rangeBadgeText}</span>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-light-on-surface-variant">
              Traceability Rate
            </h2>
            <GitBranch className="w-4 h-4 text-light-secondary" />
          </header>
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-headline-md text-success tabular-nums">99.6%</p>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {productionOrders.length} orders
            </span>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-light-on-surface-variant">
              Supplier Score
            </h2>
            <Award className="w-4 h-4 text-light-primary" />
          </header>
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-headline-md text-light-on-surface tabular-nums">96.8%</p>
            <span className="font-label text-label-sm text-success">
              {verifiedSupplierCount}/{suppliers.length} pass
            </span>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-light-on-surface-variant">
              Quality Pass Rate
            </h2>
            <ClipboardCheck className="w-4 h-4 text-success" />
          </header>
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-headline-md text-success tabular-nums">
              {qcPassRate}%
            </p>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {inspections.length} tests
            </span>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-light-on-surface-variant">
              Inventory Util.
            </h2>
            <Warehouse className="w-4 h-4 text-light-secondary" />
          </header>
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-headline-md text-light-on-surface tabular-nums">74.5%</p>
            <span className="font-label text-label-sm text-light-on-surface-variant">4 hubs</span>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-error/40 rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-light-error">Active Recalls</h2>
            <AlertOctagon className="w-4 h-4 text-light-error" />
          </header>
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-headline-md text-light-error tabular-nums">
              {activeRecallCount}
            </p>
            <span className="font-label text-label-sm text-light-error">
              {recalls.length} total
            </span>
          </div>
        </article>
      </section>

      {/* 6 Analytical Charts Grid */}
      <section
        aria-label="Operational Analytics Charts"
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch"
      >
        {/* 1. Production Performance Chart */}
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-headline text-title-lg text-light-on-surface">
                Production Performance
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Output volume &amp; yield by SKU
              </p>
            </div>
            <span className="font-label text-label-sm text-success whitespace-nowrap">
              98.1% Yield
            </span>
          </div>
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <div className="flex justify-between font-body text-body-sm">
                <span>Milk (Pasteurized 1L)</span>
                <span className="font-mono text-mono-sm tabular-nums">98.8%</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-light-surface-container-low">
                <div className="h-full rounded-full bg-light-primary" style={{ width: '98%' }} />
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex justify-between font-body text-body-sm">
                <span>Spices Blend (200g)</span>
                <span className="font-mono text-mono-sm tabular-nums">99.4%</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-light-surface-container-low">
                <div className="h-full rounded-full bg-light-primary" style={{ width: '99%' }} />
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex justify-between font-body text-body-sm">
                <span>Wheat Flour (5kg)</span>
                <span className="font-mono text-mono-sm tabular-nums">97.2%</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-light-surface-container-low">
                <div className="h-full rounded-full bg-light-secondary" style={{ width: '94%' }} />
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex justify-between font-body text-body-sm">
                <span>Tomato Sauce (500g)</span>
                <span className="font-mono text-mono-sm text-warning tabular-nums">94.5%</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-light-surface-container-low">
                <div className="h-full rounded-full bg-warning" style={{ width: '86%' }} />
              </div>
            </div>
          </div>
        </article>

        {/* 2. Supplier Performance Comparison */}
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-headline text-title-lg text-light-on-surface">
                Supplier Performance
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                On-time QA pass comparison
              </p>
            </div>
            <span className="font-label text-label-sm text-light-primary whitespace-nowrap">
              Top 4 Partners
            </span>
          </div>
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <div className="flex justify-between font-body text-body-sm">
                <span>PureHarvest Suppliers</span>
                <span className="font-mono text-mono-sm text-success tabular-nums">99.1%</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-light-surface-container-low">
                <div className="h-full rounded-full bg-success" style={{ width: '99%' }} />
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex justify-between font-body text-body-sm">
                <span>FreshFarm Foods</span>
                <span className="font-mono text-mono-sm text-success tabular-nums">98.4%</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-light-surface-container-low">
                <div className="h-full rounded-full bg-light-primary" style={{ width: '98%' }} />
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex justify-between font-body text-body-sm">
                <span>Deccan Grain Mills</span>
                <span className="font-mono text-mono-sm tabular-nums">97.5%</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-light-surface-container-low">
                <div className="h-full rounded-full bg-light-secondary" style={{ width: '97%' }} />
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex justify-between font-body text-body-sm">
                <span>GreenField Agro</span>
                <span className="font-mono text-mono-sm text-warning tabular-nums">92.1%</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-light-surface-container-low">
                <div className="h-full rounded-full bg-warning" style={{ width: '92%' }} />
              </div>
            </div>
          </div>
        </article>

        {/* 3. Inventory & Expiry Analysis */}
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-headline text-title-lg text-light-on-surface">
                Inventory &amp; Expiry Analysis
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {totalUnits.toLocaleString()} total units across hubs
              </p>
            </div>
            <span className="font-label text-label-sm text-warning whitespace-nowrap">
              {nearPct}% Near-Expiry
            </span>
          </div>
          <div className="flex flex-col gap-3">
            <div className="h-4 w-full rounded-full bg-light-surface-container-low overflow-hidden flex">
              <div className="bg-light-primary h-full" style={{ width: `${availPct}%` }} />
              <div className="bg-light-secondary h-full" style={{ width: `${resPct}%` }} />
              <div className="bg-warning h-full" style={{ width: `${nearPct}%` }} />
              <div className="bg-light-error h-full" style={{ width: `${expPct}%` }} />
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1 font-body text-body-sm">
              <div className="flex items-center justify-between p-2 rounded-sm bg-light-surface-container-low">
                <span>Available</span>
                <span className="font-mono text-mono-sm tabular-nums">
                  {availUnits.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-sm bg-light-surface-container-low">
                <span>Reserved</span>
                <span className="font-mono text-mono-sm tabular-nums">
                  {resUnits.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-sm bg-warning-container/40">
                <span>Near Expiry</span>
                <span className="font-mono text-mono-sm text-warning tabular-nums">
                  {nearUnits.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-sm bg-light-error-container/40">
                <span>Expired / Held</span>
                <span className="font-mono text-mono-sm text-light-error tabular-nums">
                  {expUnits.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </article>

        {/* 4. Quality Inspection Trend */}
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-headline text-title-lg text-light-on-surface">
                Quality Inspection Trend
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Pass rate ({rangeBadgeText})
              </p>
            </div>
            <span className="font-label text-label-sm text-success whitespace-nowrap">
              {qcPassRate}% Avg
            </span>
          </div>
          <div>
            <div className="grid grid-cols-6 gap-2 items-end h-28 border-b border-light-outline-variant pb-1.5">
              {trendBars.map((b) => (
                <div key={b.wk} className="flex flex-col items-center h-full justify-end">
                  <div
                    className={`w-full max-w-[24px] rounded-t-sm ${
                      b.sec ? 'bg-light-secondary' : 'bg-light-primary'
                    }`}
                    style={{ height: `${b.h}%` }}
                  />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-6 gap-2 text-center pt-1.5 font-label text-label-sm text-light-on-surface-variant">
              {trendBars.map((b) => (
                <span key={b.wk}>{b.wk}</span>
              ))}
            </div>
          </div>
        </article>

        {/* 5. Shipment Delivery Performance */}
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-headline text-title-lg text-light-on-surface">
                Shipment Delivery
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {totalShipmentsCount} dispatches ({rangeBadgeText})
              </p>
            </div>
            <span className="font-label text-label-sm text-success whitespace-nowrap">
              {totalShipmentsCount > 0
                ? `${Math.round(((deliveredShipmentsCount + transitShipmentsCount) / totalShipmentsCount) * 100)}% On-Time`
                : '100% On-Time'}
            </span>
          </div>
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between p-3 rounded-DEFAULT bg-success-container/40">
              <span className="font-label text-label-md text-on-success-container">
                Delivered On-Time
              </span>
              <span className="font-headline text-title-lg text-success tabular-nums">
                {deliveredShipmentsCount} (
                {totalShipmentsCount > 0
                  ? Math.round((deliveredShipmentsCount / totalShipmentsCount) * 100)
                  : 0}
                %)
              </span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-DEFAULT bg-light-surface-container-low">
              <span className="font-label text-label-md text-light-on-surface">
                In Transit / Preparing
              </span>
              <span className="font-headline text-title-lg text-light-secondary tabular-nums">
                {transitShipmentsCount} (
                {totalShipmentsCount > 0
                  ? Math.round((transitShipmentsCount / totalShipmentsCount) * 100)
                  : 0}
                %)
              </span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-DEFAULT bg-light-error-container/40">
              <span className="font-label text-label-md text-light-error">
                Delayed / QA Hold
              </span>
              <span className="font-headline text-title-lg text-light-error tabular-nums">
                {delayedShipmentsCount} (
                {totalShipmentsCount > 0
                  ? Math.round((delayedShipmentsCount / totalShipmentsCount) * 100)
                  : 0}
                %)
              </span>
            </div>
          </div>
        </article>

        {/* 6. Recall & Incident Analysis */}
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-headline text-title-lg text-light-on-surface">
                Recall &amp; Incident Analysis
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Root cause breakdown ({rangeBadgeText})
              </p>
            </div>
            <span className="font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
              {recalls.length + incidents.length} Logged
            </span>
          </div>
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between font-body text-body-sm">
              <span>Seal / Packaging Defect</span>
              <span className="font-mono text-mono-sm text-light-error tabular-nums">
                {recalls.filter((r) => r.title.toLowerCase().includes('seal')).length +
                  incidents.filter((i) => i.type.toLowerCase().includes('packaging')).length}{' '}
                cases
              </span>
            </div>
            <div className="flex items-center justify-between font-body text-body-sm">
              <span>Cold-Chain Excursion</span>
              <span className="font-mono text-mono-sm text-warning tabular-nums">
                {recalls.filter((r) => r.title.toLowerCase().includes('cold')).length +
                  incidents.filter((i) => i.type.toLowerCase().includes('cold')).length}{' '}
                cases
              </span>
            </div>
            <div className="flex items-center justify-between font-body text-body-sm">
              <span>Labeling / Allergen</span>
              <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                {recalls.filter((r) => r.title.toLowerCase().includes('allergen')).length} cases
              </span>
            </div>
            <div className="flex items-center justify-between font-body text-body-sm">
              <span>Other Quality / Triage</span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {incidents.filter(
                  (i) =>
                    !i.type.toLowerCase().includes('cold') &&
                    !i.type.toLowerCase().includes('packaging')
                ).length}{' '}
                cases
              </span>
            </div>
          </div>
        </article>
      </section>

      {/* Detailed Reports Table */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden flex flex-col">
        <div className="p-5 border-b border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Generated Compliance &amp; Operational Reports
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Filter by report category and download audit-ready PDF or CSV exports.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by report category"
              className="py-2 pl-3 pr-8 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant font-label text-label-md text-light-on-surface focus:border-light-secondary focus:outline-none"
            >
              <option value="all">All Categories</option>
              <option value="Traceability">Traceability</option>
              <option value="Suppliers">Suppliers</option>
              <option value="Inventory">Inventory</option>
              <option value="Quality">Quality</option>
              <option value="Recalls">Recalls</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                  Report Name
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                  Category
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                  Generated Date
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                  Status
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant text-right">
                  Export
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filteredReports.map((rep) => (
                <tr key={rep.id} className="hover:bg-light-surface-container-low transition-colors">
                  <td className="px-4 py-3 font-title text-title-md text-light-on-surface">
                    {rep.name}
                  </td>
                  <td className="px-4 py-3 font-body text-body-sm text-light-on-surface-variant">
                    {rep.category}
                  </td>
                  <td className="px-4 py-3 font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    {rep.generatedDate}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${getReportStatusBadge(
                        rep.status
                      )}`}
                    >
                      {rep.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDownloadReport(rep)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-DEFAULT border border-light-outline-variant font-label text-label-sm text-light-primary hover:bg-light-surface-container-low whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{rep.format}</span>
                    </button>
                  </td>
                </tr>
              ))}
              {filteredReports.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center font-body text-body-sm text-light-on-surface-variant"
                  >
                    No compliance reports match your active category or search filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
