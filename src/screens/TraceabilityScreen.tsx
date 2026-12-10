import React, { useState, useEffect } from 'react';
import {
  Search,
  QrCode,
  ArrowRightCircle,
  ArrowLeftCircle,
  Building2,
  Boxes,
  Factory,
  Package,
  Warehouse,
  Truck,
  CornerDownRight,
  ShieldAlert,
  FileCheck2,
  X,
} from 'lucide-react';
import type {
  GenealogyNodeKey,
  GenealogyRecord,
  Supplier,
  RawMaterialLot,
  ProductionOrder,
  InventoryItem,
  Shipment,
  QualityInspection,
  RecallCase,
} from '../types/tracesure';
import { GENEALOGY_RECORDS } from '../data/initialData';
import { useTraceSure } from '../context/TraceSureContext';

const NODE_KEYS: GenealogyNodeKey[] = [
  'supplier',
  'raw',
  'production',
  'finished',
  'warehouse',
  'distributor',
];

function resolveLiveRecord(
  batchId: string,
  data: {
    suppliers: Supplier[];
    rawMaterialLots: RawMaterialLot[];
    productionOrders: ProductionOrder[];
    inventory: InventoryItem[];
    shipments: Shipment[];
    inspections: QualityInspection[];
    recalls: RecallCase[];
  }
): {
  record: GenealogyRecord;
  linkedRawLots: RawMaterialLot[];
  linkedOrders: ProductionOrder[];
  linkedShipments: Shipment[];
} {
  const clean = batchId.trim().toUpperCase();
  const { suppliers, rawMaterialLots, productionOrders, inventory, shipments, inspections, recalls } =
    data;

  // Locate related shipment, order, and raw lot
  const matchedShipment = shipments.find(
    (s) => s.id.toUpperCase() === clean || s.batchId.toUpperCase() === clean
  );
  const matchedOrder =
    productionOrders.find(
      (o) =>
        o.batchId.toUpperCase() === clean ||
        o.id.toUpperCase() === clean ||
        (matchedShipment && o.batchId.toUpperCase() === matchedShipment.batchId.toUpperCase())
    ) ??
    productionOrders.find((o) => o.inputs.some((inp) => inp.lot.toUpperCase() === clean));

  const directRawLot = rawMaterialLots.find((l) => l.id.toUpperCase() === clean);
  const primaryRawLot =
    directRawLot ??
    (matchedOrder
      ? rawMaterialLots.find((l) =>
          matchedOrder.inputs.some((inp) => inp.lot.toUpperCase() === l.id.toUpperCase())
        )
      : undefined);

  const linkedOrders = directRawLot
    ? productionOrders.filter((o) =>
        o.inputs.some((inp) => inp.lot.toUpperCase() === directRawLot.id.toUpperCase())
      )
    : matchedOrder
    ? [matchedOrder]
    : [];

  const linkedRawLots = matchedOrder
    ? matchedOrder.inputs
        .map((inp) => rawMaterialLots.find((l) => l.id.toUpperCase() === inp.lot.toUpperCase()))
        .filter((x): x is RawMaterialLot => Boolean(x))
    : directRawLot
    ? [directRawLot]
    : [];

  const targetBatchIds = new Set<string>([
    clean,
    ...linkedOrders.map((o) => o.batchId.toUpperCase()),
  ]);
  const linkedShipments = shipments.filter((s) => targetBatchIds.has(s.batchId.toUpperCase()));

  // Use rich curated baseline record when matching exact curated IDs
  const staticRecord =
    clean === 'RM-2026-001' || clean === 'FB-2026-001' || clean === 'PO-2026-041'
      ? GENEALOGY_RECORDS['RM-2026-001']
      : clean === 'FB-2026-004' || clean === 'RM-2026-010' || clean === 'PO-2026-043'
      ? GENEALOGY_RECORDS['FB-2026-004']
      : clean === 'RM-2026-002' || clean === 'FB-2026-003' || clean === 'PO-2026-044'
      ? GENEALOGY_RECORDS['RM-2026-002']
      : undefined;

  if (staticRecord) {
    return {
      record: staticRecord,
      linkedRawLots,
      linkedOrders,
      linkedShipments,
    };
  }

  // Dynamic synthesis for all other batches, lots, orders, and shipments
  const sup =
    suppliers.find((s) => s.name === primaryRawLot?.supplier) ??
    suppliers.find((s) => s.deliveries.some((d) => d.lot.toUpperCase() === clean)) ??
    suppliers[0];

  const inv = inventory.find(
    (i) =>
      i.batchId.toUpperCase() === (matchedOrder?.batchId.toUpperCase() ?? clean) ||
      i.batchId.toUpperCase() === clean
  );

  const recall = recalls.find(
    (r) =>
      r.batchId.toUpperCase() === clean ||
      r.batchId.toUpperCase() === (matchedOrder?.batchId.toUpperCase() ?? '') ||
      r.affectedChain.toUpperCase().includes(clean)
  );

  const qa = inspections.find(
    (ins) =>
      ins.batchId.toUpperCase() === (matchedOrder?.batchId.toUpperCase() ?? clean) ||
      ins.batchId.toUpperCase() === (primaryRawLot?.id.toUpperCase() ?? '')
  );

  const lotAlert: 'verified' | 'error' | 'warning' =
    primaryRawLot?.inspectionStatus === 'Quarantined'
      ? 'error'
      : primaryRawLot?.inspectionStatus === 'Pending QA'
      ? 'warning'
      : 'verified';

  const orderAlert: 'verified' | 'error' | 'warning' =
    matchedOrder?.status === 'On Hold' || recall?.status === 'Active'
      ? 'error'
      : matchedOrder?.status === 'Planned'
      ? 'warning'
      : 'verified';

  const finAlert: 'verified' | 'error' | 'warning' =
    recall && recall.status !== 'Resolved'
      ? 'error'
      : qa?.result === 'Quarantined' || qa?.result === 'Failed'
      ? 'error'
      : qa?.result === 'Pending' || inv?.statusType === 'warning'
      ? 'warning'
      : 'verified';

  const siblingInput =
    matchedOrder && matchedOrder.inputs.length > 1
      ? matchedOrder.inputs[1]
      : { lot: primaryRawLot?.id ?? 'RM-2026-006', desc: primaryRawLot?.material ?? 'Co-ingredient' };

  const dynamicRecord: GenealogyRecord = {
    id: clean,
    defaultDirection: clean.startsWith('FB-') || clean.startsWith('SHP-') ? 'backward' : 'forward',
    sourceSupplier: sup?.name ?? 'FreshHarvest Approved Supplier',
    affectedSummary: recall
      ? `${recall.status} Recall (${recall.id})`
      : `${Math.max(1, linkedOrders.length)} Batch · ${linkedShipments.length} Shipments`,
    affectedTone: finAlert === 'error' || lotAlert === 'error' ? 'error' : 'success',
    totalVolume:
      matchedOrder?.actualQty !== '—' && matchedOrder?.actualQty
        ? matchedOrder.actualQty
        : primaryRawLot?.quantity ?? inv?.quantityDisplay ?? '1 Batch',
    traceTime: '0.94 sec · Live Graph',
    nodes: {
      supplier: {
        stage: '1. Supplier',
        title: sup?.name ?? 'Approved Supplier',
        sub: sup?.regionLabel ?? 'Regional Partner',
        badge: sup?.status ?? 'Verified',
        badgeType: sup?.status === 'Verified' ? 'success' : 'warning',
        product: sup?.materials ?? primaryRawLot?.material ?? 'Raw Material',
        qty: `${sup?.deliveries.length ?? 1} Active Lots`,
        location: sup?.regionLabel ?? 'Hyderabad, TS',
        date: `Rating: ${sup?.rating ?? '4.8 / 5.0'}`,
        remarks: `Certifications: ${sup?.certifications.join(', ') || 'FSSAI Registered'}. Contact: ${sup?.contactName ?? 'QA Desk'}.`,
        alertState: sup?.status === 'Verified' ? 'verified' : 'warning',
      },
      raw: {
        stage: '2. Raw Material Batch',
        title: primaryRawLot?.id ?? matchedOrder?.inputs[0]?.lot ?? clean,
        sub: `${primaryRawLot?.material ?? 'Raw Ingredient'} · ${primaryRawLot?.quantity ?? 'Logged'}`,
        badge: primaryRawLot?.inspectionStatus ?? 'Passed',
        badgeType: lotAlert === 'error' ? 'error' : lotAlert === 'warning' ? 'warning' : 'success',
        product: primaryRawLot?.material ?? matchedOrder?.inputs[0]?.desc ?? 'Inbound Lot',
        qty: primaryRawLot?.quantity ?? 'Lot Assigned',
        location: sup?.regionLabel ?? 'Receiving Dock',
        date: primaryRawLot ? `Exp: ${primaryRawLot.expiryDate}` : 'Logged',
        remarks: primaryRawLot
          ? `Received ${primaryRawLot.receivedDate} from ${primaryRawLot.supplier}. Inspection: ${primaryRawLot.inspectionStatus}.`
          : 'Linked inbound raw material batch.',
        alertState: lotAlert,
      },
      production: {
        stage: '3. Production Batch',
        title: matchedOrder?.id ?? 'In-House Processing',
        sub: matchedOrder?.facility ?? 'Regional Plant',
        badge: matchedOrder?.status ?? 'Planned',
        badgeType: orderAlert === 'error' ? 'error' : orderAlert === 'warning' ? 'warning' : 'success',
        product: matchedOrder?.product ?? 'Processed Batch',
        qty: matchedOrder?.actualQty !== '—' && matchedOrder?.actualQty
          ? matchedOrder.actualQty
          : matchedOrder?.plannedQty ?? 'Scheduled',
        location: matchedOrder?.facility ?? 'FreshHarvest Facility',
        date: matchedOrder?.startDate ?? 'Current Cycle',
        remarks: matchedOrder
          ? `Operator: ${matchedOrder.operator} · Yield: ${matchedOrder.yieldPct}. Inputs: ${matchedOrder.inputs.map((i) => i.lot).join(', ')}.`
          : 'Pending production consumption.',
        alertState: orderAlert,
      },
      finished: {
        stage: '4. Finished Product Batch',
        title: matchedOrder?.batchId ?? (clean.startsWith('FB-') ? clean : 'Pending Output'),
        sub: matchedOrder?.product ?? inv?.product ?? 'Finished SKU',
        badge: recall ? `${recall.status} Recall` : qa?.result ?? 'Cleared',
        badgeType: finAlert === 'error' ? 'error' : finAlert === 'warning' ? 'warning' : 'success',
        product: matchedOrder?.product ?? inv?.product ?? 'Packaged Product',
        qty: inv?.quantityDisplay ?? matchedOrder?.actualQty ?? matchedOrder?.plannedQty ?? '—',
        location: matchedOrder?.facility ?? inv?.warehouseLabel ?? 'Packaging Line',
        date: matchedOrder?.expiryDate ? `Exp: ${matchedOrder.expiryDate}` : inv?.expiryStatus ?? 'Standard Shelf Life',
        remarks:
          qa?.remarks ??
          recall?.title ??
          'Batch genealogy verified across input raw lots and packaging line.',
        alertState: finAlert,
      },
      warehouse: {
        stage: '5. Warehouse Storage',
        title: inv?.warehouseLabel ?? `${matchedOrder?.facility.split(' ')[0] ?? 'Hyderabad'} Hub`,
        sub: inv?.expiryStatus ?? 'Temperature Monitored',
        badge: inv?.stockState ?? (finAlert === 'error' ? 'Held' : 'Available'),
        badgeType: inv?.statusType === 'error' ? 'error' : inv?.statusType === 'warning' ? 'warning' : 'success',
        product: inv?.product ?? matchedOrder?.product ?? 'Stored Inventory',
        qty: inv?.quantityDisplay ?? matchedOrder?.actualQty ?? 'In Staging',
        location: inv?.warehouseLabel ?? 'FreshHarvest Warehouse',
        date: inv?.expiryStatus ?? 'Active Cycle',
        remarks: inv
          ? `Stock State: ${inv.stockState}. Category: ${inv.category}.`
          : 'Allocated to regional warehouse storage.',
        alertState: inv?.statusType === 'error' ? 'error' : inv?.statusType === 'warning' ? 'warning' : 'verified',
      },
      distributor: {
        stage: '6. Distributor',
        title:
          linkedShipments[0]?.distributor.split('·')[0].trim() ?? 'Warehouse Hold / Pending Dispatch',
        sub: linkedShipments[0]
          ? `${linkedShipments[0].id} · ${linkedShipments[0].status}`
          : 'No outbound dispatch yet',
        badge: linkedShipments[0]?.status ?? 'Staged',
        badgeType:
          linkedShipments[0]?.status === 'Delayed'
            ? 'error'
            : linkedShipments[0]?.status === 'In Transit' || linkedShipments[0]?.status === 'Preparing'
            ? 'warning'
            : 'success',
        product:
          linkedShipments.length > 0
            ? linkedShipments.map((s) => s.id).join(', ')
            : 'Awaiting Dispatch Order',
        qty: linkedShipments[0]?.quantity ?? '0 dispatched',
        location: linkedShipments[0]?.route ?? 'Regional Corridor',
        date: linkedShipments[0]?.dispatchDate ?? 'Scheduled',
        remarks:
          linkedShipments.length > 0
            ? `${linkedShipments.length} connected outbound shipment(s): ${linkedShipments
                .map((s) => `${s.id} (${s.distributor})`)
                .join('; ')}.`
            : 'Inventory currently remains inside FreshHarvest regional warehouse.',
        alertState: linkedShipments[0]?.status === 'Delayed' ? 'error' : 'verified',
      },
    },
    siblingBranch: {
      rawLot: siblingInput.lot,
      rawDesc: siblingInput.desc,
      finishedBatch: matchedOrder?.batchId ?? 'FB-2026-005',
      finishedDesc: matchedOrder?.product ?? 'Linked Batch',
      warehouse: inv?.warehouseLabel ?? 'Bengaluru Cold Storage',
      warehouseDesc: inv?.stockState ?? 'Verified',
      distributor: linkedShipments[0]?.distributor.split('·')[0].trim() ?? 'Regional Distributor',
      distributorDesc: linkedShipments[0]?.status ?? 'Staged',
    },
  };

  return {
    record: dynamicRecord,
    linkedRawLots,
    linkedOrders,
    linkedShipments,
  };
}

export const TraceabilityScreen: React.FC = () => {
  const {
    selectedTraceBatch,
    setSelectedTraceBatch,
    suppliers,
    rawMaterialLots,
    productionOrders,
    inventory,
    shipments,
    inspections,
    recalls,
    showToast,
    navigateTo,
    createRecall,
  } = useTraceSure();

  const [inputVal, setInputVal] = useState(selectedTraceBatch);
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');
  const [selectedNode, setSelectedNode] = useState<GenealogyNodeKey>('raw');
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [coaModalOpen, setCoaModalOpen] = useState(false);

  const { record, linkedRawLots, linkedOrders, linkedShipments } = resolveLiveRecord(
    selectedTraceBatch,
    {
      suppliers,
      rawMaterialLots,
      productionOrders,
      inventory,
      shipments,
      inspections,
      recalls,
    }
  );

  useEffect(() => {
    setInputVal(selectedTraceBatch);
    const clean = selectedTraceBatch.trim().toUpperCase();
    if (clean.startsWith('FB-') || clean.startsWith('SHP-')) {
      setDirection('backward');
      setSelectedNode('finished');
    } else {
      setDirection('forward');
      setSelectedNode('raw');
    }
  }, [selectedTraceBatch]);

  const handleTrace = (batchId?: string) => {
    const target = (batchId ?? inputVal).trim().toUpperCase();
    if (!target) return;
    setSelectedTraceBatch(target);
    setInputVal(target);
    showToast(`Traced genealogy for ${target}`);
  };

  const activeNodeDetail = record.nodes[selectedNode];

  const getNodeIcon = (key: GenealogyNodeKey, alertState: 'verified' | 'error' | 'warning') => {
    const colorClass =
      alertState === 'error'
        ? 'text-light-error'
        : alertState === 'warning'
        ? 'text-warning'
        : 'text-light-primary';
    switch (key) {
      case 'supplier':
        return <Building2 className={`w-4 h-4 ${colorClass}`} />;
      case 'raw':
        return <Boxes className={`w-4 h-4 ${colorClass}`} />;
      case 'production':
        return <Factory className={`w-4 h-4 ${colorClass}`} />;
      case 'finished':
        return <Package className={`w-4 h-4 ${colorClass}`} />;
      case 'warehouse':
        return <Warehouse className={`w-4 h-4 ${colorClass}`} />;
      case 'distributor':
        return <Truck className={`w-4 h-4 ${colorClass}`} />;
    }
  };

  const getNodeCardStyle = (key: GenealogyNodeKey, alertState: 'verified' | 'error' | 'warning') => {
    const isSelected = selectedNode === key;
    if (alertState === 'error') {
      return `border-2 border-light-error bg-light-error-container/30 ${
        isSelected ? 'ring-2 ring-light-error/30' : ''
      }`;
    }
    if (alertState === 'warning') {
      return `border-2 border-warning/70 bg-warning-container/25 ${
        isSelected ? 'ring-2 ring-warning/30' : ''
      }`;
    }
    return `border-2 ${
      isSelected
        ? 'border-light-primary bg-success-container/25 ring-2 ring-light-secondary/25'
        : 'border-light-outline-variant bg-light-surface-container-lowest hover:border-light-secondary'
    }`;
  };

  const getBadgeStyle = (type: 'success' | 'error' | 'warning') => {
    if (type === 'error') return 'bg-light-error-container text-light-on-error-container';
    if (type === 'warning') return 'bg-warning-container text-on-warning-container';
    return 'bg-success-container text-on-success-container';
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Top Search + Direction Toggle Bar */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleTrace();
            }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1"
          >
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-light-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="trace-search-input"
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder="Enter Raw Material Lot, Finished Batch ID, or scan QR..."
                aria-label="Search batch ID or QR code"
                className="w-full pl-9 pr-3 py-2.5 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-md text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-secondary focus:outline-none focus:ring-1 focus:ring-light-secondary"
              />
            </div>
            <button
              type="button"
              onClick={() => setQrModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low transition-colors duration-120 whitespace-nowrap shrink-0"
            >
              <QrCode className="w-4 h-4 text-light-primary" aria-hidden="true" />
              <span>Scan QR</span>
            </button>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors duration-120 whitespace-nowrap shrink-0"
            >
              <span>Trace</span>
            </button>
          </form>

          {/* Forward / Backward Mode Toggle */}
          <div
            className="inline-flex p-1 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant self-start lg:self-auto"
            role="tablist"
            aria-label="Traceability direction"
          >
            <button
              type="button"
              role="tab"
              aria-selected={direction === 'forward'}
              onClick={() => setDirection('forward')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm font-label text-label-md transition-colors duration-120 whitespace-nowrap ${
                direction === 'forward'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <ArrowRightCircle className="w-4 h-4" aria-hidden="true" />
              <span>Forward Trace</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={direction === 'backward'}
              onClick={() => setDirection('backward')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm font-label text-label-md transition-colors duration-120 whitespace-nowrap ${
                direction === 'backward'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <ArrowLeftCircle className="w-4 h-4" aria-hidden="true" />
              <span>Backward Trace</span>
            </button>
          </div>
        </div>

        {/* Sample Batch Quick Buttons */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="font-label text-label-sm text-light-outline">Sample Lots:</span>
          <button
            type="button"
            onClick={() => handleTrace('RM-2026-002')}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-error-container text-light-on-error-container font-mono text-mono-sm hover:opacity-90 transition-opacity"
          >
            <span>RM-2026-002 (Tomato Paste · Alert)</span>
          </button>
          <button
            type="button"
            onClick={() => handleTrace('RM-2026-001')}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-container text-on-success-container font-mono text-mono-sm hover:opacity-90 transition-opacity"
          >
            <span>RM-2026-001 (Raw Milk · Verified)</span>
          </button>
          <button
            type="button"
            onClick={() => handleTrace('FB-2026-001')}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-mono text-mono-sm hover:border-light-secondary transition-colors"
          >
            <span>FB-2026-001 (Pasteurized Milk)</span>
          </button>
          <button
            type="button"
            onClick={() => handleTrace('FB-2026-004')}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-warning-container text-on-warning-container font-mono text-mono-sm hover:opacity-90 transition-opacity"
          >
            <span>FB-2026-004 (Mango Juice · Recall)</span>
          </button>
          <button
            type="button"
            onClick={() => handleTrace('FB-2026-005')}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-mono text-mono-sm hover:border-light-secondary transition-colors"
          >
            <span>FB-2026-005 (Mixed Spices)</span>
          </button>
          <button
            type="button"
            onClick={() => handleTrace('FB-2026-002')}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-mono text-mono-sm hover:border-light-secondary transition-colors"
          >
            <span>FB-2026-002 (Wheat Flour)</span>
          </button>
        </div>
      </section>

      {/* Traceability Summary Strip */}
      <section aria-label="Traceability Summary" className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4">
          <span className="font-label text-label-sm text-light-outline">Direction</span>
          <p className="font-title text-title-md text-light-primary mt-0.5">
            {direction === 'forward' ? 'Forward (Lot → Retail)' : 'Backward (Batch → Farm)'}
          </p>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4">
          <span className="font-label text-label-sm text-light-outline">Source Supplier</span>
          <p className="font-title text-title-md text-light-on-surface mt-0.5">
            {record.sourceSupplier}
          </p>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4">
          <span className="font-label text-label-sm text-light-outline">Affected Batches</span>
          <p
            className={`font-title text-title-md tabular-nums mt-0.5 ${
              record.affectedTone === 'error' ? 'text-light-error' : 'text-success'
            }`}
          >
            {record.affectedSummary}
          </p>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4">
          <span className="font-label text-label-sm text-light-outline">Total Volume</span>
          <p className="font-title text-title-md text-light-on-surface tabular-nums mt-0.5">
            {record.totalVolume}
          </p>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4">
          <span className="font-label text-label-sm text-light-outline">Trace Time</span>
          <p className="font-title text-title-md text-success tabular-nums mt-0.5">
            {record.traceTime}
          </p>
        </div>
      </section>

      {/* Main Split: Visual Genealogy Flow Diagram (8 cols) + Node Detail Inspector (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-light-outline-variant pb-4">
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                End-to-End Product Genealogy Flow
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Click any node to inspect batch records, QA certificates, and cold-chain telemetry.
                Affected lots are highlighted in red.
              </p>
            </div>
            <div className="flex items-center gap-3 font-label text-label-sm shrink-0">
              <span className="inline-flex items-center gap-1.5 text-success">
                <span className="w-2.5 h-2.5 rounded-full bg-success" />
                Verified
              </span>
              <span className="inline-flex items-center gap-1.5 text-light-error">
                <span className="w-2.5 h-2.5 rounded-full bg-light-error" />
                Affected / Hold
              </span>
            </div>
          </div>

          <div className="overflow-x-auto pb-2">
            <div className="min-w-[780px] flex flex-col gap-6 py-2">
              {/* Stage Labels */}
              <div className="grid grid-cols-6 gap-3 text-center">
                {NODE_KEYS.map((key, idx) => (
                  <span
                    key={key}
                    className="font-label text-label-sm text-light-outline tracking-wide"
                  >
                    {idx + 1}. {key === 'raw' ? 'Raw Material' : key.charAt(0).toUpperCase() + key.slice(1)}
                  </span>
                ))}
              </div>

              {/* Primary Flow Row */}
              <div className="grid grid-cols-6 gap-3 items-stretch relative">
                {NODE_KEYS.map((key) => {
                  const node = record.nodes[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedNode(key)}
                      className={`text-left p-3 rounded-md transition-all flex flex-col justify-between gap-1.5 ${getNodeCardStyle(
                        key,
                        node.alertState
                      )}`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        {getNodeIcon(key, node.alertState)}
                        {node.alertState === 'error' ? (
                          <span className="px-1.5 py-0.5 rounded-full bg-light-error text-light-on-error font-label text-label-sm">
                            Alert
                          </span>
                        ) : node.alertState === 'warning' ? (
                          <span className="px-1.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm">
                            Hold
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                            Clear
                          </span>
                        )}
                      </div>
                      <span
                        className={`font-title text-title-md leading-tight ${
                          node.alertState === 'error'
                            ? 'text-light-error font-mono text-mono-sm'
                            : 'text-light-on-surface'
                        }`}
                      >
                        {node.title}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        {node.sub}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Secondary Branch Row */}
              <div className="grid grid-cols-6 gap-3 items-center pt-3 border-t border-dashed border-light-outline-variant">
                <div className="col-span-2 flex items-center gap-2 font-label text-label-sm text-light-outline">
                  <CornerDownRight className="w-4 h-4 text-light-secondary shrink-0" />
                  <span>Co-ingredient &amp; Sibling Lot</span>
                </div>
                <div className="p-2.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low flex flex-col gap-0.5">
                  <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                    {record.siblingBranch.rawLot}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {record.siblingBranch.rawDesc}
                  </span>
                </div>
                <div className="p-2.5 rounded-DEFAULT border border-success/40 bg-success-container/30 flex flex-col gap-0.5">
                  <span className="font-mono text-mono-sm text-success tabular-nums">
                    {record.siblingBranch.finishedBatch}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface">
                    {record.siblingBranch.finishedDesc}
                  </span>
                </div>
                <div className="p-2.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low flex flex-col gap-0.5">
                  <span className="font-title text-label-md text-light-on-surface">
                    {record.siblingBranch.warehouse}
                  </span>
                  <span className="font-body text-body-sm text-success">
                    {record.siblingBranch.warehouseDesc}
                  </span>
                </div>
                <div className="p-2.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low flex flex-col gap-0.5">
                  <span className="font-title text-label-md text-light-on-surface">
                    {record.siblingBranch.distributor}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {record.siblingBranch.distributorDesc}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Connected Forward & Backward Link Strip */}
          <div className="pt-3 border-t border-light-outline-variant flex flex-wrap items-center gap-2">
            <span className="font-label text-label-sm text-light-outline">
              {direction === 'forward'
                ? 'Downstream Affected Batches & Shipments:'
                : 'Upstream Raw Material Lots & Suppliers:'}
            </span>
            {direction === 'forward' ? (
              <>
                {linkedOrders.map((ord) => (
                  <button
                    key={ord.id}
                    type="button"
                    onClick={() => handleTrace(ord.batchId)}
                    className="px-2.5 py-1 rounded-sm bg-light-surface-container-low border border-light-outline-variant hover:border-light-secondary font-mono text-mono-sm text-light-primary"
                  >
                    {ord.batchId} ({ord.product.split('(')[0].trim()})
                  </button>
                ))}
                {linkedShipments.map((shp) => (
                  <button
                    key={shp.id}
                    type="button"
                    onClick={() => navigateTo('inventory')}
                    className="px-2.5 py-1 rounded-sm bg-success-container/50 border border-success/30 font-mono text-mono-sm text-on-success-container"
                  >
                    {shp.id} · {shp.status}
                  </button>
                ))}
              </>
            ) : (
              <>
                {linkedRawLots.map((lot) => (
                  <button
                    key={lot.id}
                    type="button"
                    onClick={() => handleTrace(lot.id)}
                    className="px-2.5 py-1 rounded-sm bg-light-surface-container-low border border-light-outline-variant hover:border-light-secondary font-mono text-mono-sm text-light-primary"
                  >
                    {lot.id} · {lot.material} ({lot.supplier})
                  </button>
                ))}
              </>
            )}
          </div>
        </section>

        {/* Selected Node Detail Inspector */}
        <aside
          aria-label="Selected Batch Details"
          className="xl:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-4"
        >
          <div className="flex items-start justify-between gap-2 pb-3 border-b border-light-outline-variant">
            <div>
              <span
                className={`font-label text-label-sm tracking-wide ${
                  activeNodeDetail.badgeType === 'error'
                    ? 'text-light-error'
                    : activeNodeDetail.badgeType === 'warning'
                    ? 'text-warning'
                    : 'text-success'
                }`}
              >
                {activeNodeDetail.stage}
              </span>
              <h3 className="font-headline text-headline-md text-light-on-surface mt-0.5">
                {activeNodeDetail.title}
              </h3>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full font-label text-label-sm whitespace-nowrap shrink-0 ${getBadgeStyle(
                activeNodeDetail.badgeType
              )}`}
            >
              {activeNodeDetail.badge}
            </span>
          </div>

          <dl className="grid grid-cols-2 gap-3 text-left">
            <div className="p-3 rounded-DEFAULT bg-light-surface-container-low">
              <dt className="font-label text-label-sm text-light-on-surface-variant">
                Material / SKU
              </dt>
              <dd className="font-title text-title-md text-light-on-surface mt-0.5">
                {activeNodeDetail.product}
              </dd>
            </div>
            <div className="p-3 rounded-DEFAULT bg-light-surface-container-low">
              <dt className="font-label text-label-sm text-light-on-surface-variant">Quantity</dt>
              <dd className="font-title text-title-md text-light-on-surface tabular-nums mt-0.5">
                {activeNodeDetail.qty}
              </dd>
            </div>
            <div className="p-3 rounded-DEFAULT bg-light-surface-container-low">
              <dt className="font-label text-label-sm text-light-on-surface-variant">
                Facility / Origin
              </dt>
              <dd className="font-title text-title-md text-light-on-surface mt-0.5">
                {activeNodeDetail.location}
              </dd>
            </div>
            <div className="p-3 rounded-DEFAULT bg-light-surface-container-low">
              <dt className="font-label text-label-sm text-light-on-surface-variant">Timestamp</dt>
              <dd className="font-mono text-mono-sm text-light-on-surface tabular-nums mt-0.5">
                {activeNodeDetail.date}
              </dd>
            </div>
          </dl>

          <div className="p-3.5 rounded-DEFAULT border border-light-outline-variant flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">
              QA &amp; Telemetry Remarks
            </span>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {activeNodeDetail.remarks}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                createRecall({
                  title: `Genealogy Escalation: ${activeNodeDetail.product}`,
                  batchId: activeNodeDetail.title.includes('RM-') || activeNodeDetail.title.includes('FB-')
                    ? activeNodeDetail.title
                    : record.id,
                  severity: 'High',
                  reason: activeNodeDetail.remarks,
                });
                navigateTo('recalls');
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-DEFAULT bg-light-error text-light-on-error font-label text-label-md hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Quarantine &amp; Recall</span>
            </button>
            <button
              type="button"
              onClick={() => setCoaModalOpen(true)}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low transition-colors whitespace-nowrap"
            >
              <FileCheck2 className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
              <span>QA Certificate</span>
            </button>
          </div>
        </aside>
      </div>

      {/* QR Scan Simulation Modal */}
      {qrModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="qr-scan-title"
        >
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-light-outline-variant flex items-center justify-between">
              <h2 id="qr-scan-title" className="font-headline text-title-lg text-light-on-surface">
                Scan Pallet QR / Barcode
              </h2>
              <button
                type="button"
                onClick={() => setQrModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-DEFAULT text-light-on-surface-variant hover:bg-light-surface-container-low"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 flex flex-col gap-4">
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Select a scanned pallet label to load its complete 6-stage chain of custody:
              </p>
              <div className="flex flex-col gap-2">
                {[
                  { id: 'RM-2026-002', label: 'RM-2026-002 · Tomato Paste (Cold-Chain Alert)' },
                  { id: 'RM-2026-001', label: 'RM-2026-001 · Raw Milk Tanker (QA Cleared)' },
                  { id: 'FB-2026-001', label: 'FB-2026-001 · Packaged Milk 1L' },
                  { id: 'FB-2026-004', label: 'FB-2026-004 · Mango Juice 1L (Recall Active)' },
                  { id: 'FB-2026-005', label: 'FB-2026-005 · Mixed Spices 200g (3 Raw Lots)' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      handleTrace(opt.id);
                      setQrModalOpen(false);
                    }}
                    className="w-full text-left px-3.5 py-2.5 rounded-DEFAULT border border-light-outline-variant hover:border-light-secondary hover:bg-light-surface-container-low font-mono text-mono-sm text-light-on-surface transition-colors"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* QA Certificate Preview Modal */}
      {coaModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="coa-modal-title"
        >
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-light-outline-variant flex items-center justify-between">
              <h2 id="coa-modal-title" className="font-headline text-title-lg text-light-on-surface">
                Certificate of Analysis · {activeNodeDetail.title}
              </h2>
              <button
                type="button"
                onClick={() => setCoaModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-DEFAULT text-light-on-surface-variant hover:bg-light-surface-container-low"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 flex flex-col gap-3">
              <div className="p-3 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-outline">
                  Node Verification Status
                </span>
                <span className="font-title text-title-md text-light-on-surface">
                  {activeNodeDetail.badge}
                </span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {activeNodeDetail.remarks}
              </p>
              <div className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setCoaModalOpen(false)}
                  className="px-4 py-2 rounded-DEFAULT border border-light-outline-variant font-label text-label-md"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCoaModalOpen(false);
                    navigateTo('quality');
                  }}
                  className="px-4 py-2 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  Open in Quality Control
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
