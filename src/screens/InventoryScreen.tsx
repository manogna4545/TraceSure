import React, { useState } from 'react';
import {
  Boxes,
  CheckCircle2,
  BookmarkCheck,
  Clock,
  AlertOctagon,
  SlidersHorizontal,
  Truck,
  Navigation,
  PackageCheck,
  AlertTriangle,
  Plus,
  QrCode,
  ShieldCheck,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useTraceSure } from '../context/TraceSureContext';

interface InventoryScreenProps {
  adjustModalOpen: boolean;
  setAdjustModalOpen: (open: boolean) => void;
  shipmentModalOpen: boolean;
  setShipmentModalOpen: (open: boolean) => void;
}

export const InventoryScreen: React.FC<InventoryScreenProps> = ({
  adjustModalOpen,
  setAdjustModalOpen,
  shipmentModalOpen,
  setShipmentModalOpen,
}) => {
  const {
    inventory,
    stockMovements,
    shipments,
    recalls,
    inspections,
    globalSearch,
    adjustInventoryStock,
    createShipment,
    navigateTo,
  } = useTraceSure();

  const [hubFilter, setHubFilter] = useState('all');
  const [qrInput, setQrInput] = useState('FB-2026-001');
  const [verifiedId, setVerifiedId] = useState('FB-2026-001');

  // Stock adjustment modal state
  const [adjBatch, setAdjBatch] = useState('FB-2026-001');
  const [adjType, setAdjType] = useState<'Add' | 'Deduct' | 'Quarantine'>('Add');
  const [adjQty, setAdjQty] = useState('100');

  // Shipment modal state
  const [shpBatch, setShpBatch] = useState('FB-2026-001');
  const [shpQty, setShpQty] = useState('1,200 units');
  const [shpDist, setShpDist] = useState('Deccan Fresh Retail · Bengaluru');
  const [shpEta, setShpEta] = useState('2026-12-11');

  const q = globalSearch.trim().toLowerCase();

  const filteredInventory = inventory.filter((item) => {
    const matchHub = hubFilter === 'all' || item.warehouse === hubFilter;
    const matchQ =
      !q ||
      item.product.toLowerCase().includes(q) ||
      item.batchId.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.warehouseLabel.toLowerCase().includes(q);
    return matchHub && matchQ;
  });

  const filteredShipments = shipments.filter((s) => {
    return (
      !q ||
      s.id.toLowerCase().includes(q) ||
      s.batchId.toLowerCase().includes(q) ||
      s.distributor.toLowerCase().includes(q) ||
      s.status.toLowerCase().includes(q)
    );
  });

  const totalStockSum = inventory.reduce((acc, i) => acc + i.quantityNum, 0);
  const availableStockSum = inventory
    .filter((i) => i.stockState === 'Available' || (!i.stockState && i.statusType === 'ok'))
    .reduce((acc, i) => acc + i.quantityNum, 0);
  const reservedStockSum = inventory
    .filter((i) => i.stockState === 'Reserved')
    .reduce((acc, i) => acc + i.quantityNum, 0);
  const nearExpiryStockSum = inventory
    .filter((i) => i.stockState === 'Near Expiry' || (!i.stockState && i.statusType === 'warning'))
    .reduce((acc, i) => acc + i.quantityNum, 0);
  const expiredStockSum = inventory
    .filter((i) => i.stockState === 'Expired' || (!i.stockState && i.statusType === 'error'))
    .reduce((acc, i) => acc + i.quantityNum, 0);

  const totalStockDisplay = totalStockSum.toLocaleString();
  const availableStockDisplay = availableStockSum.toLocaleString();
  const reservedStockDisplay = reservedStockSum.toLocaleString();
  const nearExpiryStockDisplay = nearExpiryStockSum.toLocaleString();
  const expiredStockDisplay = expiredStockSum.toLocaleString();

  const totalShipmentsCount = shipments.length;
  const inTransitCount = shipments.filter(
    (s) => s.status === 'In Transit' || s.status === 'Preparing' || s.status === 'Dispatched'
  ).length;
  const deliveredCount = shipments.filter((s) => s.status === 'Delivered').length;
  const delayedCount = shipments.filter((s) => s.status === 'Delayed').length;

  const checkQrStatus = (code: string) => {
    const upper = code.trim().toUpperCase() || 'FB-2026-001';
    const isHardBlocked =
      upper === 'FB-2026-003' ||
      upper === 'FB-2026-004' ||
      upper === 'RM-2026-002' ||
      upper === 'SHP-8843';
    const isQuarantinedInv = inventory.some(
      (item) => item.batchId.toUpperCase() === upper && item.statusType === 'error'
    );
    const isRecalled = recalls.some(
      (rc) => rc.batchId.toUpperCase() === upper && rc.status !== 'Resolved'
    );
    const isFailedQa = inspections.some(
      (ins) =>
        ins.batchId.toUpperCase() === upper &&
        (ins.result === 'Quarantined' || ins.result === 'Failed')
    );

    const blocked = isHardBlocked || isQuarantinedInv || isRecalled || isFailedQa;
    const matchedShipment = shipments.find(
      (s) => s.batchId.toUpperCase() === upper || s.id.toUpperCase() === upper
    );

    return {
      code: upper,
      blocked,
      detail: blocked
        ? 'Do not load onto outbound truck. Automated QA lock enforced.'
        : matchedShipment
        ? `QA Passed · ${matchedShipment.route.replace('→', '->')} (${matchedShipment.distributor})`
        : 'QA Passed · Ready for distributor loading.',
    };
  };

  const qrResult = checkQrStatus(verifiedId);

  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qtyNum = Math.max(0, parseInt(adjQty, 10) || 0);
    adjustInventoryStock(adjBatch, adjType, qtyNum);
    setAdjustModalOpen(false);
  };

  const handleShipmentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shpBatch || !shpDist || !shpEta) return;
    createShipment({
      batchId: shpBatch,
      distributor: shpDist,
      quantity: shpQty,
      eta: shpEta,
    });
    setShipmentModalOpen(false);
  };

  const getInventoryStatusPill = (statusType: 'ok' | 'warning' | 'error') => {
    if (statusType === 'ok') return 'bg-success-container text-on-success-container';
    if (statusType === 'warning') return 'bg-warning-container text-on-warning-container';
    return 'bg-light-error-container text-light-on-error-container';
  };

  const getMovementBadgeStyle = (badgeType: 'neutral' | 'success' | 'warning' | 'error') => {
    if (badgeType === 'success') return 'bg-success-container text-on-success-container';
    if (badgeType === 'warning') return 'bg-warning-container text-on-warning-container';
    if (badgeType === 'error') return 'bg-light-error-container text-light-on-error-container';
    return 'bg-light-surface-container-low text-light-on-surface';
  };

  const getShipmentStatusBadge = (status: string) => {
    switch (status) {
      case 'Delivered':
        return 'bg-success-container text-on-success-container';
      case 'In Transit':
        return 'bg-light-secondary-container text-light-on-secondary-container';
      case 'Delayed':
        return 'bg-light-error-container text-light-on-error-container';
      default:
        return 'bg-navy text-on-navy';
    }
  };

  return (
    <div className="flex flex-col gap-8">
      {/* ==================== SECTION 1: INVENTORY ==================== */}
      <section aria-label="Warehouse Inventory" className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Warehouse Inventory
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Real-time stock levels, expiry monitoring, and warehouse transfers across 4 hubs.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAdjustModalOpen(true)}
            className="self-start sm:self-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low transition-colors whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="w-4 h-4 text-light-primary" aria-hidden="true" />
            <span>Adjust Stock</span>
          </button>
        </div>

        {/* 5 Inventory KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-stretch">
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
            <header className="flex items-center justify-between">
              <h3 className="font-label text-label-md text-light-on-surface-variant">Total Stock</h3>
              <Boxes className="w-4 h-4 text-light-primary" />
            </header>
            <p className="font-display text-headline-lg text-light-on-surface tabular-nums">
              {totalStockDisplay}
            </p>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
            <header className="flex items-center justify-between">
              <h3 className="font-label text-label-md text-light-on-surface-variant">
                Available Stock
              </h3>
              <CheckCircle2 className="w-4 h-4 text-success" />
            </header>
            <p className="font-display text-headline-lg text-success tabular-nums">
              {availableStockDisplay}
            </p>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
            <header className="flex items-center justify-between">
              <h3 className="font-label text-label-md text-light-on-surface-variant">
                Reserved Stock
              </h3>
              <BookmarkCheck className="w-4 h-4 text-light-secondary" />
            </header>
            <p className="font-display text-headline-lg text-light-on-surface tabular-nums">
              {reservedStockDisplay}
            </p>
          </article>

          <article className="bg-light-surface-container-lowest border border-warning/40 rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
            <header className="flex items-center justify-between">
              <h3 className="font-label text-label-md text-warning">Near Expiry</h3>
              <Clock className="w-4 h-4 text-warning" />
            </header>
            <p className="font-display text-headline-lg text-warning tabular-nums">
              {nearExpiryStockDisplay}
            </p>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-error/40 rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
            <header className="flex items-center justify-between">
              <h3 className="font-label text-label-md text-light-error">Expired / Held</h3>
              <AlertOctagon className="w-4 h-4 text-light-error" />
            </header>
            <p className="font-display text-headline-lg text-light-error tabular-nums">
              {expiredStockDisplay}
            </p>
          </article>
        </div>

        {/* Inventory Table (8 cols) + Warehouse Locations & Stock Movements (4 cols) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden flex flex-col">
            <div className="p-4 border-b border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="font-headline text-title-lg text-light-on-surface">Batch Inventory</h3>
              <div className="flex flex-wrap gap-2">
                <select
                  value={hubFilter}
                  onChange={(e) => setHubFilter(e.target.value)}
                  aria-label="Filter by warehouse"
                  className="py-1.5 pl-3 pr-8 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface focus:border-light-secondary focus:outline-none"
                >
                  <option value="all">All Warehouses</option>
                  <option value="Hyderabad">Hyderabad Hub</option>
                  <option value="Bengaluru">Bengaluru Cold Storage</option>
                  <option value="Vijayawada">Vijayawada Depot</option>
                  <option value="Chennai">Chennai Distribution</option>
                </select>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                      Product
                    </th>
                    <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                      Batch ID
                    </th>
                    <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                      Category
                    </th>
                    <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                      Quantity
                    </th>
                    <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                      Warehouse
                    </th>
                    <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                      Mfg / Expiry
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {filteredInventory.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => navigateTo('traceability', { batchId: item.batchId })}
                      className="cursor-pointer hover:bg-light-surface-container-low transition-colors"
                    >
                      <td className="px-4 py-3 font-body text-body-sm text-light-on-surface">
                        {item.product}
                      </td>
                      <td
                        className={`px-4 py-3 font-mono text-mono-sm tabular-nums ${
                          item.statusType === 'error'
                            ? 'text-light-error'
                            : item.statusType === 'warning'
                            ? 'text-warning'
                            : 'text-light-primary'
                        }`}
                      >
                        {item.batchId}
                      </td>
                      <td className="px-4 py-3 font-body text-body-sm text-light-on-surface-variant">
                        {item.category}
                      </td>
                      <td className="px-4 py-3 font-body text-body-sm text-light-on-surface tabular-nums">
                        {item.quantityDisplay}
                      </td>
                      <td className="px-4 py-3 font-body text-body-sm text-light-on-surface">
                        {item.warehouseLabel}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-label text-label-sm tabular-nums whitespace-nowrap ${getInventoryStatusPill(
                            item.statusType
                          )}`}
                        >
                          {item.expiryStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {filteredInventory.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-4 py-8 text-center font-body text-body-sm text-light-on-surface-variant"
                      >
                        No inventory batches match your active hub or search filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Warehouse Locations + Stock Movement History */}
          <div className="xl:col-span-4 flex flex-col gap-6">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-3">
              <h3 className="font-headline text-title-lg text-light-on-surface">
                Warehouse Locations
              </h3>
              <div className="divide-y divide-light-outline-variant">
                <div className="py-2.5 flex items-center justify-between">
                  <div>
                    <p className="font-title text-title-md text-light-on-surface">Hyderabad Hub</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Cold Room 3.2°C · 78% cap
                    </p>
                  </div>
                  <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                    42,400 u
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <div>
                    <p className="font-title text-title-md text-light-on-surface">
                      Bengaluru Cold Storage
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Ambient &amp; Cold · 65% cap
                    </p>
                  </div>
                  <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                    31,200 u
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <div>
                    <p className="font-title text-title-md text-light-on-surface">
                      Vijayawada Depot
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Receiving Dock · 54% cap
                    </p>
                  </div>
                  <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                    23,600 u
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-3">
              <h3 className="font-headline text-title-lg text-light-on-surface">
                Stock Movement History
              </h3>
              <div className="divide-y divide-light-outline-variant">
                {stockMovements.map((m) => (
                  <div key={m.id} className="py-2 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-body text-body-sm text-light-on-surface">{m.title}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {m.meta}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap shrink-0 ${getMovementBadgeStyle(
                        m.badgeType
                      )}`}
                    >
                      {m.badge}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SECTION 2: SHIPMENTS ==================== */}
      <section
        aria-label="Shipments and Distribution"
        className="flex flex-col gap-6 pt-4 border-t border-light-outline-variant"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Shipments &amp; Distributors
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Track outbound distributor dispatches, cold-chain delivery status, and QR/barcode
              verification.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShipmentModalOpen(true)}
            className="self-start sm:self-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Create Shipment</span>
          </button>
        </div>

        {/* 4 Shipment Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
            <header className="flex items-center justify-between">
              <h3 className="font-label text-label-md text-light-on-surface-variant">
                Total Shipments
              </h3>
              <Truck className="w-4 h-4 text-light-primary" />
            </header>
            <p className="font-display text-headline-lg text-light-on-surface tabular-nums">
              {totalShipmentsCount}
            </p>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
            <header className="flex items-center justify-between">
              <h3 className="font-label text-label-md text-light-on-surface-variant">In Transit</h3>
              <Navigation className="w-4 h-4 text-light-secondary" />
            </header>
            <p className="font-display text-headline-lg text-light-secondary tabular-nums">
              {inTransitCount}
            </p>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
            <header className="flex items-center justify-between">
              <h3 className="font-label text-label-md text-light-on-surface-variant">Delivered</h3>
              <PackageCheck className="w-4 h-4 text-success" />
            </header>
            <p className="font-display text-headline-lg text-success tabular-nums">
              {deliveredCount}
            </p>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-error/40 rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
            <header className="flex items-center justify-between">
              <h3 className="font-label text-label-md text-light-error">Delayed / Held</h3>
              <AlertTriangle className="w-4 h-4 text-light-error" />
            </header>
            <p className="font-display text-headline-lg text-light-error tabular-nums">
              {delayedCount}
            </p>
          </article>
        </div>

        {/* Shipment Tracking Table (8 cols) + QR/Barcode Scanner (4 cols) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between">
              <h3 className="font-headline text-title-lg text-light-on-surface">
                Shipment Tracking
              </h3>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Live GPS &amp; Cold-Chain Sync
              </span>
            </div>
            <div className="overflow-x-auto">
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
                      Distributor
                    </th>
                    <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                      Dispatch / ETA
                    </th>
                    <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {filteredShipments.map((s) => (
                    <tr
                      key={s.id}
                      onClick={() => navigateTo('traceability', { batchId: s.batchId })}
                      className="cursor-pointer hover:bg-light-surface-container-low transition-colors"
                    >
                      <td
                        className={`px-4 py-3 font-mono text-mono-sm tabular-nums ${
                          s.status === 'Delayed' ? 'text-light-error' : 'text-light-primary'
                        }`}
                      >
                        {s.id}
                      </td>
                      <td
                        className={`px-4 py-3 font-mono text-mono-sm tabular-nums ${
                          s.status === 'Delayed' ? 'text-light-error' : 'text-light-on-surface'
                        }`}
                      >
                        {s.batchId}
                      </td>
                      <td className="px-4 py-3 font-body text-body-sm text-light-on-surface">
                        {s.distributor}
                      </td>
                      <td
                        className={`px-4 py-3 font-body text-body-sm tabular-nums ${
                          s.status === 'Delayed'
                            ? 'text-light-error'
                            : 'text-light-on-surface-variant'
                        }`}
                      >
                        {s.dispatchDate}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${getShipmentStatusBadge(
                            s.status
                          )}`}
                        >
                          {s.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* QR / Barcode Scanning */}
          <aside className="xl:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-title-lg text-light-on-surface">
                QR / Barcode Scanner
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm whitespace-nowrap">
                Ready
              </span>
            </div>
            <div className="p-4 rounded-DEFAULT bg-light-surface-container-low border border-dashed border-light-secondary flex flex-col items-center text-center gap-2">
              <QrCode className="w-12 h-12 text-light-primary" />
              <p className="font-body text-body-sm text-light-on-surface">
                Scan pallet barcode or enter Batch/Shipment ID to verify dispatch clearance.
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setVerifiedId(qrInput);
                }}
                className="flex w-full gap-2 pt-1"
              >
                <input
                  type="text"
                  value={qrInput}
                  onChange={(e) => setQrInput(e.target.value)}
                  aria-label="QR or Barcode ID"
                  className="flex-1 min-w-0 px-3 py-1.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-sm focus:border-light-secondary focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container whitespace-nowrap shrink-0"
                >
                  Verify
                </button>
              </form>
              <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                {['FB-2026-001', 'FB-2026-003', 'FB-2026-004'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setQrInput(preset);
                      setVerifiedId(preset);
                    }}
                    className="px-2 py-0.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-sm text-light-on-surface-variant hover:border-light-secondary"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {qrResult.blocked ? (
              <div className="p-3 rounded-DEFAULT bg-light-error-container/50 border border-light-error/40 flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-light-error mt-0.5 shrink-0" />
                <div>
                  <p className="font-label text-label-sm text-light-error">
                    {qrResult.code} BLOCKED — QA Hold Active
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface">{qrResult.detail}</p>
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-DEFAULT bg-success-container/50 border border-success/30 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-success mt-0.5 shrink-0" />
                <div>
                  <p className="font-label text-label-sm text-on-success-container">
                    {qrResult.code} Cleared for Dispatch
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface">{qrResult.detail}</p>
                </div>
              </div>
            )}
          </aside>
        </div>
      </section>

      {/* Stock Adjustment Modal */}
      {adjustModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="adj-title"
        >
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-light-outline-variant flex items-center justify-between">
              <h2 id="adj-title" className="font-headline text-title-lg text-light-on-surface">
                Stock Adjustment
              </h2>
              <button
                type="button"
                onClick={() => setAdjustModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-DEFAULT text-light-on-surface-variant hover:bg-light-surface-container-low"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAdjustSubmit} className="p-6 flex flex-col gap-4">
              <div>
                <label htmlFor="adj-batch" className="block font-label text-label-md text-light-on-surface mb-1">
                  Batch ID
                </label>
                <select
                  id="adj-batch"
                  value={adjBatch}
                  onChange={(e) => setAdjBatch(e.target.value)}
                  className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-mono text-mono-sm focus:border-light-secondary focus:outline-none"
                >
                  {inventory.map((i) => (
                    <option key={i.id} value={i.batchId}>
                      {i.batchId} · {i.product}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="adj-type" className="block font-label text-label-md text-light-on-surface mb-1">
                    Action
                  </label>
                  <select
                    id="adj-type"
                    value={adjType}
                    onChange={(e) =>
                      setAdjType(e.target.value as 'Add' | 'Deduct' | 'Quarantine')
                    }
                    className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-body text-body-sm focus:border-light-secondary focus:outline-none"
                  >
                    <option value="Add">Add Stock</option>
                    <option value="Deduct">Deduct / Spoilage</option>
                    <option value="Quarantine">Move to Quarantine</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="adj-qty" className="block font-label text-label-md text-light-on-surface mb-1">
                    Quantity
                  </label>
                  <input
                    id="adj-qty"
                    type="number"
                    min={0}
                    required
                    value={adjQty}
                    onChange={(e) => setAdjQty(e.target.value)}
                    className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-mono text-mono-sm focus:border-light-secondary focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAdjustModalOpen(false)}
                  className="px-4 py-2 rounded-DEFAULT border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container-low"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                >
                  Apply Adjustment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Outbound Shipment Modal */}
      {shipmentModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="shp-title"
        >
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-light-outline-variant flex items-center justify-between">
              <h2 id="shp-title" className="font-headline text-title-lg text-light-on-surface">
                Create Outbound Shipment
              </h2>
              <button
                type="button"
                onClick={() => setShipmentModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-DEFAULT text-light-on-surface-variant hover:bg-light-surface-container-low"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleShipmentSubmit} className="p-6 flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="shp-batch" className="block font-label text-label-md text-light-on-surface mb-1">
                    Finished Batch
                  </label>
                  <select
                    id="shp-batch"
                    value={shpBatch}
                    onChange={(e) => setShpBatch(e.target.value)}
                    className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-mono text-mono-sm focus:border-light-secondary focus:outline-none"
                  >
                    <option value="FB-2026-001">FB-2026-001 · Milk (1L)</option>
                    <option value="FB-2026-002">FB-2026-002 · Wheat Flour</option>
                    <option value="FB-2026-005">FB-2026-005 · Spices Blend</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="shp-qty" className="block font-label text-label-md text-light-on-surface mb-1">
                    Dispatch Quantity
                  </label>
                  <input
                    id="shp-qty"
                    type="text"
                    required
                    value={shpQty}
                    onChange={(e) => setShpQty(e.target.value)}
                    className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-body text-body-sm focus:border-light-secondary focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="shp-dist" className="block font-label text-label-md text-light-on-surface mb-1">
                    Distributor
                  </label>
                  <select
                    id="shp-dist"
                    value={shpDist}
                    onChange={(e) => setShpDist(e.target.value)}
                    className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-body text-body-sm focus:border-light-secondary focus:outline-none"
                  >
                    <option value="Deccan Fresh Retail · Bengaluru">
                      Deccan Fresh Retail · Bengaluru
                    </option>
                    <option value="Southern Grocers Co. · Chennai">
                      Southern Grocers Co. · Chennai
                    </option>
                    <option value="Metro Mart Logistics · Hyderabad">
                      Metro Mart Logistics · Hyderabad
                    </option>
                  </select>
                </div>
                <div>
                  <label htmlFor="shp-eta" className="block font-label text-label-md text-light-on-surface mb-1">
                    Expected Delivery
                  </label>
                  <input
                    id="shp-eta"
                    type="date"
                    required
                    value={shpEta}
                    onChange={(e) => setShpEta(e.target.value)}
                    className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-body text-body-sm focus:border-light-secondary focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShipmentModalOpen(false)}
                  className="px-4 py-2 rounded-DEFAULT border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container-low"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                >
                  Dispatch Shipment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
