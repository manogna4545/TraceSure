import React, { useState } from 'react';
import {
  ShieldCheck,
  Building2,
  Boxes,
  Factory,
  PackageCheck,
  ClipboardList,
  ShieldAlert,
  ArrowRight,
  QrCode,
  Thermometer,
  AlertOctagon,
  Clock,
} from 'lucide-react';
import { useTraceSure } from '../context/TraceSureContext';

export const DashboardScreen: React.FC = () => {
  const {
    currentUser,
    suppliers,
    rawMaterialLots,
    productionOrders,
    inspections,
    inventory,
    shipments,
    recalls,
    alerts,
    globalSearch,
    navigateTo,
    dateRange,
  } = useTraceSure();

  const [quickBatch, setQuickBatch] = useState('FB-2026-001');

  const firstName = currentUser?.fullName.split(' ')[0] ?? 'Ananya';
  const orgName = currentUser?.companyName ?? 'FreshHarvest Foods Pvt. Ltd.';
  const activeRecallsCount = recalls.filter((r) => r.status === 'Active').length;
  const pendingInspectionsCount = inspections.filter((i) => i.result === 'Pending').length;
  const totalSuppliersCount = suppliers.length;
  const verifiedSuppliersCount = suppliers.filter((s) => s.status === 'Verified').length;
  const totalMaterialLotsCount = rawMaterialLots.length;
  const totalProductionCount = productionOrders.length;
  const activeProductionCount = productionOrders.filter(
    (p) => p.status === 'In Progress' || p.status === 'Planned'
  ).length;
  const totalInventoryUnits = inventory.reduce((sum, item) => sum + item.quantityNum, 0);
  const finishedStockDisplay =
    totalInventoryUnits >= 1000
      ? `${(totalInventoryUnits / 1000).toFixed(1)}k`
      : totalInventoryUnits.toLocaleString();

  const q = globalSearch.trim().toLowerCase();

  const recentOrders = productionOrders
    .filter(
      (o) =>
        !q ||
        o.batchId.toLowerCase().includes(q) ||
        o.product.toLowerCase().includes(q) ||
        o.inputs.some((i) => i.lot.toLowerCase().includes(q))
    )
    .slice(0, 4);

  const recentShipments = shipments
    .filter(
      (s) =>
        !q ||
        s.id.toLowerCase().includes(q) ||
        s.batchId.toLowerCase().includes(q) ||
        s.distributor.toLowerCase().includes(q)
    )
    .slice(0, 3);

  const handleQuickTrace = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = quickBatch.trim().toUpperCase();
    if (cleaned) {
      navigateTo('traceability', { batchId: cleaned });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Completed':
      case 'Delivered':
        return 'bg-success-container text-on-success-container';
      case 'In Progress':
      case 'In Transit':
        return 'bg-light-secondary-container text-light-on-secondary-container';
      case 'On Hold':
      case 'Delayed':
        return 'bg-light-error-container text-light-on-error-container';
      default:
        return 'bg-navy text-on-navy';
    }
  };

  const rangeMultiplierLabel =
    dateRange === '7d'
      ? 'Last 7 Days'
      : dateRange === '90d'
      ? 'Last Quarter'
      : dateRange === 'ytd'
      ? 'Year to Date'
      : 'Last 30 Days';

  return (
    <div className="flex flex-col gap-6">
      {/* Welcome Banner */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Welcome back, {firstName}
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {orgName} — real-time batch genealogy, cold-chain compliance, and recall readiness across
            Hyderabad, Vijayawada, Bengaluru, and Chennai ({rangeMultiplierLabel}).
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-success-container text-on-success-container font-label text-label-md whitespace-nowrap">
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>FSSAI &amp; ISO 22005 Compliant</span>
          </span>
        </div>
      </section>

      {/* 6 KPI Cards */}
      <section
        aria-label="Key Performance Indicators"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 items-stretch"
      >
        <button
          type="button"
          onClick={() => navigateTo('suppliers')}
          className="text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col justify-between gap-3 h-full hover:border-light-secondary transition-colors"
        >
          <header className="flex items-center justify-between gap-2 w-full">
            <h3 className="font-label text-label-md text-light-on-surface-variant">
              Total Suppliers
            </h3>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-DEFAULT bg-light-surface-container-low text-light-primary shrink-0">
              <Building2 className="w-4 h-4" />
            </span>
          </header>
          <div className="flex items-baseline justify-between gap-2 w-full">
            <p className="font-display text-headline-lg text-light-on-surface tabular-nums">
              {totalSuppliersCount}
            </p>
            <span className="font-label text-label-sm text-success whitespace-nowrap">
              {verifiedSuppliersCount} verified
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigateTo('suppliers')}
          className="text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col justify-between gap-3 h-full hover:border-light-secondary transition-colors"
        >
          <header className="flex items-center justify-between gap-2 w-full">
            <h3 className="font-label text-label-md text-light-on-surface-variant">
              Active Material Lots
            </h3>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-DEFAULT bg-light-surface-container-low text-light-primary shrink-0">
              <Boxes className="w-4 h-4" />
            </span>
          </header>
          <div className="flex items-baseline justify-between gap-2 w-full">
            <p className="font-display text-headline-lg text-light-on-surface tabular-nums">
              {totalMaterialLotsCount}
            </p>
            <span className="font-label text-label-sm text-success whitespace-nowrap">
              10 materials
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigateTo('production')}
          className="text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col justify-between gap-3 h-full hover:border-light-secondary transition-colors"
        >
          <header className="flex items-center justify-between gap-2 w-full">
            <h3 className="font-label text-label-md text-light-on-surface-variant">
              Production Batches
            </h3>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-DEFAULT bg-light-surface-container-low text-light-secondary shrink-0">
              <Factory className="w-4 h-4" />
            </span>
          </header>
          <div className="flex items-baseline justify-between gap-2 w-full">
            <p className="font-display text-headline-lg text-light-on-surface tabular-nums">
              {totalProductionCount}
            </p>
            <span className="font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
              {activeProductionCount} active
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigateTo('inventory')}
          className="text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col justify-between gap-3 h-full hover:border-light-secondary transition-colors"
        >
          <header className="flex items-center justify-between gap-2 w-full">
            <h3 className="font-label text-label-md text-light-on-surface-variant">
              Warehouse Stock
            </h3>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-DEFAULT bg-light-surface-container-low text-light-secondary shrink-0">
              <PackageCheck className="w-4 h-4" />
            </span>
          </header>
          <div className="flex items-baseline justify-between gap-2 w-full">
            <p className="font-display text-headline-lg text-light-on-surface tabular-nums">
              {finishedStockDisplay}
            </p>
            <span className="font-label text-label-sm text-success whitespace-nowrap">
              5 core SKUs
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigateTo('quality')}
          className="text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col justify-between gap-3 h-full hover:border-warning transition-colors"
        >
          <header className="flex items-center justify-between gap-2 w-full">
            <h3 className="font-label text-label-md text-light-on-surface-variant">
              Pending Inspections
            </h3>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-DEFAULT bg-warning-container text-on-warning-container shrink-0">
              <ClipboardList className="w-4 h-4" />
            </span>
          </header>
          <div className="flex items-baseline justify-between gap-2 w-full">
            <p className="font-display text-headline-lg text-light-on-surface tabular-nums">
              {pendingInspectionsCount}
            </p>
            <span className="font-label text-label-sm text-warning whitespace-nowrap">
              QA queue
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigateTo('recalls')}
          className="text-left bg-light-surface-container-lowest border border-light-error/40 rounded-md p-4 shadow-sm flex flex-col justify-between gap-3 h-full hover:border-light-error transition-colors"
        >
          <header className="flex items-center justify-between gap-2 w-full">
            <h3 className="font-label text-label-md text-light-error">Active Alerts</h3>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-DEFAULT bg-light-error-container text-light-on-error-container shrink-0">
              <ShieldAlert className="w-4 h-4" />
            </span>
          </header>
          <div className="flex items-baseline justify-between gap-2 w-full">
            <p className="font-display text-headline-lg text-light-error tabular-nums">
              {alerts.length}
            </p>
            <span className="font-label text-label-sm text-light-error whitespace-nowrap">
              {activeRecallsCount} recall open
            </span>
          </div>
        </button>
      </section>

      {/* Row 2: Batch Traceability Overview (8 cols) + Critical Alerts Panel (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* Batch Traceability Overview */}
        <section className="xl:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-headline text-title-lg text-light-on-surface">
                Batch Traceability Overview
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Instant forward &amp; backward genealogy check across active production lots
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('traceability', { batchId: 'RM-2026-002' })}
              className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary hover:underline whitespace-nowrap shrink-0"
            >
              <span>Open Full Genealogy</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Interactive Quick Trace Bar */}
          <form
            onSubmit={handleQuickTrace}
            className="flex flex-col sm:flex-row gap-2.5 p-3 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant"
          >
            <div className="relative flex-1">
              <QrCode
                className="w-4 h-4 text-light-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="quick-trace-input"
                type="text"
                value={quickBatch}
                onChange={(e) => setQuickBatch(e.target.value)}
                aria-label="Enter Batch ID"
                className="w-full pl-9 pr-3 py-2 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-sm text-light-on-surface focus:border-light-secondary focus:outline-none focus:ring-1 focus:ring-light-secondary"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors duration-120 whitespace-nowrap shrink-0"
            >
              Run Quick Trace
            </button>
          </form>

          {/* Mini Visual Genealogy Preview */}
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-center">
            <button
              type="button"
              onClick={() => navigateTo('traceability', { batchId: 'FB-2026-001' })}
              className="text-left p-3 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-secondary flex flex-col gap-1 transition-colors"
            >
              <span className="font-label text-label-sm text-light-outline">1. Supplier</span>
              <span className="font-title text-title-md text-light-on-surface truncate">
                FreshFarm Foods
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">Hyderabad</span>
            </button>
            <button
              type="button"
              onClick={() => navigateTo('traceability', { batchId: 'RM-2026-001' })}
              className="text-left p-3 rounded-DEFAULT border border-light-secondary bg-success-container/40 hover:opacity-90 flex flex-col gap-1 transition-opacity"
            >
              <span className="font-label text-label-sm text-light-secondary">2. Raw Material</span>
              <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                RM-2026-001
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Raw Milk · 4,200 L
              </span>
            </button>
            <button
              type="button"
              onClick={() => navigateTo('production')}
              className="text-left p-3 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-secondary flex flex-col gap-1 transition-colors"
            >
              <span className="font-label text-label-sm text-light-outline">3. Production</span>
              <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                PO-2026-041
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Pasteurization Line 2
              </span>
            </button>
            <button
              type="button"
              onClick={() => navigateTo('traceability', { batchId: 'FB-2026-001' })}
              className="text-left p-3 rounded-DEFAULT border border-light-primary bg-light-surface-container-low hover:border-light-secondary flex flex-col gap-1 transition-colors"
            >
              <span className="font-label text-label-sm text-light-primary">
                4. Finished Batch
              </span>
              <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                FB-2026-001
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Whole Milk · 8,100 u
              </span>
            </button>
            <button
              type="button"
              onClick={() => navigateTo('inventory')}
              className="text-left p-3 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-secondary flex flex-col gap-1 transition-colors"
            >
              <span className="font-label text-label-sm text-light-outline">5. Distributor</span>
              <span className="font-title text-title-md text-light-on-surface truncate">
                Deccan Fresh
              </span>
              <span className="font-body text-body-sm text-success">Delivered · Bengaluru</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-light-outline-variant">
            <div className="flex flex-wrap items-center gap-6">
              <div>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Avg. Trace Speed
                </span>
                <p className="font-title text-title-md text-light-primary tabular-nums">
                  1.1 seconds
                </p>
              </div>
              <div>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Chain Completeness
                </span>
                <p className="font-title text-title-md text-success tabular-nums">99.6%</p>
              </div>
              <div>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Mock Recall Readiness
                </span>
                <p className="font-title text-title-md text-light-on-surface tabular-nums">
                  Grade A+
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Critical Alerts Panel */}
        <section className="xl:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="font-headline text-title-lg text-light-on-surface">Critical Alerts</h3>
            <span className="px-2.5 py-0.5 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-sm">
              2 Critical
            </span>
          </div>

          <div className="flex flex-col gap-3 flex-1">
            <article className="p-3.5 rounded-DEFAULT border border-light-error/40 bg-light-error-container/35 flex flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-label text-label-md text-light-error">
                  <Thermometer className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Cold-Chain Excursion</span>
                </span>
                <span className="font-mono text-mono-sm text-light-error tabular-nums">
                  RM-2026-002
                </span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface">
                Tomato Sauce concentrate exceeded 8.4°C for 22m at Hyderabad Hub. 2 downstream
                batches flagged.
              </p>
              <div className="flex items-center justify-between pt-1">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  GreenField Agro
                </span>
                <button
                  type="button"
                  onClick={() => navigateTo('traceability', { batchId: 'RM-2026-002' })}
                  className="font-label text-label-sm text-light-error hover:underline"
                >
                  Trace Impact →
                </button>
              </div>
            </article>

            <article className="p-3.5 rounded-DEFAULT border border-light-error/40 bg-light-error-container/35 flex flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-label text-label-md text-light-error">
                  <AlertOctagon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Active Recall Case #RC-09</span>
                </span>
                <span className="font-mono text-mono-sm text-light-error tabular-nums">
                  FB-2026-004
                </span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface">
                Seal integrity failure on Packaged Juice 1L (Chennai). 64% distributor recovery
                completed.
              </p>
              <div className="flex items-center justify-between pt-1">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  3 Distributors
                </span>
                <button
                  type="button"
                  onClick={() => navigateTo('recalls', { recallId: 'RC-2026-09' })}
                  className="font-label text-label-sm text-light-error hover:underline"
                >
                  Open Case →
                </button>
              </div>
            </article>

            <article className="p-3.5 rounded-DEFAULT border border-warning/40 bg-warning-container/40 flex flex-col gap-1.5">
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-label text-label-md text-warning">
                  <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Near-Expiry Warning</span>
                </span>
                <span className="font-mono text-mono-sm text-warning tabular-nums">
                  RM-2026-005
                </span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface">
                1,450 L Raw Milk expires in 72 hours at Vijayawada Cold Room B.
              </p>
            </article>
          </div>
        </section>
      </div>

      {/* Row 3: Inventory Status Chart (5 cols) + Recent Production Activity (7 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* Inventory Status by Hub */}
        <section className="xl:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-headline text-title-lg text-light-on-surface">
                Inventory Status by Hub
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Stock health across 4 regional warehouses
              </p>
            </div>
            <span className="font-label text-label-md text-light-on-surface tabular-nums">
              114,800 kg/L
            </span>
          </div>

          <div className="flex flex-col gap-4 py-2">
            {[
              { name: 'Hyderabad Hub', units: '42,400 units', w: [72, 18, 7, 3] },
              { name: 'Bengaluru Cold Storage', units: '31,200 units', w: [68, 24, 6, 2] },
              { name: 'Vijayawada Depot', units: '23,600 units', w: [60, 22, 14, 4] },
              { name: 'Chennai Distribution', units: '17,600 units', w: [76, 16, 5, 3] },
            ].map((hub) => (
              <div key={hub.name} className="flex flex-col gap-1.5">
                <div className="flex justify-between font-body text-body-sm">
                  <span className="font-label text-label-md text-light-on-surface">{hub.name}</span>
                  <span className="text-light-on-surface-variant tabular-nums">{hub.units}</span>
                </div>
                <div className="h-3 w-full rounded-full bg-light-surface-container-low overflow-hidden flex">
                  <div
                    className="bg-light-primary h-full"
                    style={{ width: `${hub.w[0]}%` }}
                    title={`Available ${hub.w[0]}%`}
                  />
                  <div
                    className="bg-light-secondary h-full"
                    style={{ width: `${hub.w[1]}%` }}
                    title={`Reserved ${hub.w[1]}%`}
                  />
                  <div
                    className="bg-warning h-full"
                    style={{ width: `${hub.w[2]}%` }}
                    title={`Near-Expiry ${hub.w[2]}%`}
                  />
                  <div
                    className="bg-light-error h-full"
                    style={{ width: `${hub.w[3]}%` }}
                    title={`Quarantined ${hub.w[3]}%`}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-light-outline-variant font-label text-label-sm text-light-on-surface-variant">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-light-primary" />
              Available (70%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-light-secondary" />
              Reserved (20%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-warning" />
              Near-Expiry (7%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-light-error" />
              Quarantined (3%)
            </span>
          </div>
        </section>

        {/* Recent Production Activity */}
        <section className="xl:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between">
            <div>
              <h3 className="font-headline text-title-lg text-light-on-surface">
                Recent Production Activity
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Latest finished batches linked to raw material lots
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('production')}
              className="font-label text-label-md text-light-primary hover:underline whitespace-nowrap shrink-0"
            >
              View All Orders
            </button>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Batch ID
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Product
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Input Lot
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Output Qty
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {recentOrders.map((ord) => (
                  <tr
                    key={ord.id}
                    onClick={() => navigateTo('traceability', { batchId: ord.batchId })}
                    className="cursor-pointer hover:bg-light-surface-container-low transition-colors duration-120"
                  >
                    <td className="px-4 py-3 font-mono text-mono-sm text-light-primary tabular-nums">
                      {ord.batchId}
                    </td>
                    <td className="px-4 py-3 font-body text-body-md text-light-on-surface">
                      {ord.product}
                    </td>
                    <td className="px-4 py-3 font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {ord.inputs[0]?.lot ?? '—'}
                    </td>
                    <td className="px-4 py-3 font-body text-body-md text-light-on-surface tabular-nums">
                      {ord.actualQty !== '—' ? ord.actualQty : ord.plannedQty}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${getStatusBadge(
                          ord.status
                        )}`}
                      >
                        {ord.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {recentOrders.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center font-body text-body-sm text-light-on-surface-variant">
                      No matching production batches found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Row 4: Expiring Materials & Products (5 cols) + Recent Shipments (7 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <section className="xl:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="font-headline text-title-lg text-light-on-surface">
              Expiring Materials &amp; Products
            </h3>
            <span className="px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm whitespace-nowrap">
              Next 7 Days
            </span>
          </div>
          <div className="divide-y divide-light-outline-variant">
            <div className="py-3 flex items-center justify-between gap-3">
              <div>
                <p className="font-title text-title-md text-light-on-surface">
                  Raw Milk · <span className="font-mono text-mono-sm text-light-primary">RM-2026-005</span>
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  FreshFarm Foods · Vijayawada Depot
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm tabular-nums whitespace-nowrap">
                3 days left
              </span>
            </div>
            <div className="py-3 flex items-center justify-between gap-3">
              <div>
                <p className="font-title text-title-md text-light-on-surface">
                  Packaged Juice · <span className="font-mono text-mono-sm text-light-primary">FB-2026-008</span>
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  2,400 cartons · Chennai Hub
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm tabular-nums whitespace-nowrap">
                5 days left
              </span>
            </div>
            <div className="py-3 flex items-center justify-between gap-3">
              <div>
                <p className="font-title text-title-md text-light-on-surface">
                  Organic Turmeric · <span className="font-mono text-mono-sm text-light-primary">RM-2026-009</span>
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  PureHarvest Suppliers · Hyderabad
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm tabular-nums whitespace-nowrap">
                6 days left
              </span>
            </div>
          </div>
        </section>

        <section className="xl:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between">
            <div>
              <h3 className="font-headline text-title-lg text-light-on-surface">Recent Shipments</h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Active distributor dispatches with cold-chain telemetry
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('inventory')}
              className="font-label text-label-md text-light-primary hover:underline whitespace-nowrap shrink-0"
            >
              Track All
            </button>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Shipment ID
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Batch
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Route
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Distributor
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Delivery
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {recentShipments.map((shp) => (
                  <tr
                    key={shp.id}
                    onClick={() => navigateTo('inventory')}
                    className="cursor-pointer hover:bg-light-surface-container-low transition-colors duration-120"
                  >
                    <td className="px-4 py-3 font-mono text-mono-sm text-light-on-surface tabular-nums">
                      {shp.id}
                    </td>
                    <td
                      className={`px-4 py-3 font-mono text-mono-sm tabular-nums ${
                        shp.status === 'Delayed' ? 'text-light-error' : 'text-light-primary'
                      }`}
                    >
                      {shp.batchId}
                    </td>
                    <td className="px-4 py-3 font-body text-body-sm text-light-on-surface">
                      {shp.route}
                    </td>
                    <td className="px-4 py-3 font-body text-body-md text-light-on-surface">
                      {shp.distributor.split('·')[0].trim()}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${getStatusBadge(
                          shp.status
                        )}`}
                      >
                        {shp.status === 'Delayed' ? 'Recall Hold' : shp.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
