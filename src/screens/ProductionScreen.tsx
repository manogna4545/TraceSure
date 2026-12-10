import React, { useState } from 'react';
import {
  Factory,
  Loader,
  CheckCircle2,
  PauseCircle,
  Plus,
  GitBranch,
  X,
} from 'lucide-react';
import { useTraceSure } from '../context/TraceSureContext';

interface ProductionScreenProps {
  modalOpen: boolean;
  setModalOpen: (open: boolean) => void;
}

export const ProductionScreen: React.FC<ProductionScreenProps> = ({
  modalOpen,
  setModalOpen,
}) => {
  const { productionOrders, rawMaterialLots, globalSearch, addProductionOrder, navigateTo } =
    useTraceSure();

  const [selectedOrderId, setSelectedOrderId] = useState('PO-2026-041');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const lotOptions = rawMaterialLots.slice(0, 6).map((l) => ({
    lot: l.id,
    label: l.material,
    defaultQty: l.quantity,
  }));

  // Create Production Order modal state
  const [ordProduct, setOrdProduct] = useState('Packaged Milk (1L)');
  const [ordFacility, setOrdFacility] = useState('Hyderabad Dairy Plant');
  const [ordQty, setOrdQty] = useState('4,000 u');
  const [ordDate, setOrdDate] = useState('2026-12-10');
  const [ordExp, setOrdExp] = useState('2026-12-17');
  const [ordOperator, setOrdOperator] = useState('Suresh Kumar');
  const [ordBatchId, setOrdBatchId] = useState('FB-2026-011');
  const [selectedLots, setSelectedLots] = useState<Record<string, boolean>>({
    'RM-2026-001': true,
  });
  const [lotQuantities, setLotQuantities] = useState<Record<string, string>>({
    'RM-2026-001': '2,000 L',
    'RM-2026-003': '1,500 kg',
    'RM-2026-007': '250 kg',
    'RM-2026-002': '1,200 kg',
  });

  const q = globalSearch.trim().toLowerCase();

  const filteredOrders = productionOrders.filter((o) => {
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    const matchQ =
      !q ||
      o.id.toLowerCase().includes(q) ||
      o.product.toLowerCase().includes(q) ||
      o.batchId.toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  const selectedOrder =
    productionOrders.find((o) => o.id === selectedOrderId) ?? productionOrders[0];

  const totalOrdersCount = productionOrders.length;
  const inProgressCount = productionOrders.filter((o) => o.status === 'In Progress').length;
  const completedCount = productionOrders.filter((o) => o.status === 'Completed').length;
  const onHoldCount = productionOrders.filter((o) => o.status === 'On Hold').length;

  const regenBatchId = () => {
    const n = Math.floor(11 + Math.random() * 88);
    setOrdBatchId(`FB-2026-0${n}`);
  };

  const handleSaveOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const chosenInputs = lotOptions
      .filter((opt) => selectedLots[opt.lot])
      .map((opt) => ({
        lot: opt.lot,
        desc: `${opt.label} · ${lotQuantities[opt.lot] || opt.defaultQty}`,
      }));
    const created = addProductionOrder({
      product: ordProduct,
      facility: ordFacility,
      plannedQty: ordQty,
      operator: ordOperator,
      batchId: ordBatchId,
      startDate: ordDate || '10 Dec 2026',
      completionDate: 'Scheduled',
      expiryDate: ordExp || '17 Dec 2026',
      inputs:
        chosenInputs.length > 0
          ? chosenInputs
          : [{ lot: 'RM-2026-001', desc: 'Raw Milk · 2,000 L' }],
    });
    setSelectedOrderId(created.id);
    setModalOpen(false);
    regenBatchId();
  };

  const getBadgeStyle = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'bg-success-container text-on-success-container';
      case 'In Progress':
        return 'bg-light-secondary-container text-light-on-secondary-container';
      case 'On Hold':
        return 'bg-light-error-container text-light-on-error-container';
      default:
        return 'bg-navy text-on-navy';
    }
  };

  const getProgressBarColor = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'bg-light-primary';
      case 'In Progress':
        return 'bg-light-secondary';
      case 'On Hold':
        return 'bg-light-error';
      default:
        return 'bg-navy';
    }
  };

  const completedHistory = productionOrders.filter((o) => o.status !== 'Planned').slice(0, 4);

  return (
    <div className="flex flex-col gap-6">
      {/* 4 Production Overview KPI Cards */}
      <section
        aria-label="Production Overview"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch"
      >
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col justify-between gap-3 h-full">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-light-on-surface-variant">
              Total Production Orders
            </h2>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-DEFAULT bg-light-surface-container-low text-light-primary">
              <Factory className="w-4 h-4" />
            </span>
          </header>
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-headline-lg text-light-on-surface tabular-nums">
              {totalOrdersCount}
            </p>
            <span className="font-label text-label-sm text-success">+14 this week</span>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col justify-between gap-3 h-full">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-light-on-surface-variant">In Progress</h2>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-DEFAULT bg-light-secondary-container text-light-on-secondary-container">
              <Loader className="w-4 h-4" />
            </span>
          </header>
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-headline-lg text-light-on-surface tabular-nums">
              {inProgressCount}
            </p>
            <span className="font-label text-label-sm text-light-secondary">4 regional hubs</span>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col justify-between gap-3 h-full">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-light-on-surface-variant">Completed</h2>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-DEFAULT bg-success-container text-on-success-container">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </header>
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-headline-lg text-light-on-surface tabular-nums">
              {completedCount}
            </p>
            <span className="font-label text-label-sm text-success">98.1% avg yield</span>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col justify-between gap-3 h-full">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-light-on-surface-variant">On Hold</h2>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-DEFAULT bg-light-error-container text-light-on-error-container">
              <PauseCircle className="w-4 h-4" />
            </span>
          </header>
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-headline-lg text-light-error tabular-nums">
              {onHoldCount}
            </p>
            <span className="font-label text-label-sm text-light-error">QA review active</span>
          </div>
        </article>
      </section>

      {/* Row 2: Production Orders Table (8 cols) + Production Progress Tracker (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden flex flex-col">
          <div className="p-5 border-b border-light-outline-variant flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  Production Orders
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Click any order to inspect raw material consumption, progress, and generated batch
                  ID.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-2 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-primary font-label text-label-md hover:bg-light-surface-container-low transition-colors duration-120 whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Create Production Order</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: 'all', label: `All (${productionOrders.length})` },
                { key: 'Planned', label: 'Planned' },
                { key: 'In Progress', label: 'In Progress' },
                { key: 'Completed', label: 'Completed' },
                { key: 'On Hold', label: 'On Hold' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`px-3 py-1.5 rounded-full font-label text-label-sm transition-colors whitespace-nowrap ${
                    statusFilter === tab.key
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Order ID
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Product
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Planned Qty
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Actual Qty
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Start Date
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Completion
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filteredOrders.map((ord) => {
                  const isSelected = selectedOrder?.id === ord.id;
                  return (
                    <tr
                      key={ord.id}
                      onClick={() => setSelectedOrderId(ord.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-light-surface-container-low'
                          : 'hover:bg-light-surface-container-low'
                      }`}
                    >
                      <td
                        className={`px-4 py-3 font-mono text-mono-sm tabular-nums ${
                          ord.status === 'On Hold' ? 'text-light-error' : 'text-light-primary'
                        }`}
                      >
                        {ord.id}
                      </td>
                      <td className="px-4 py-3 font-body text-body-sm text-light-on-surface">
                        {ord.product}
                      </td>
                      <td className="px-4 py-3 font-body text-body-sm text-light-on-surface tabular-nums">
                        {ord.plannedQty}
                      </td>
                      <td className="px-4 py-3 font-body text-body-sm text-light-on-surface tabular-nums">
                        {ord.actualQty}
                      </td>
                      <td className="px-4 py-3 font-body text-body-sm text-light-on-surface-variant tabular-nums">
                        {ord.startDate}
                      </td>
                      <td
                        className={`px-4 py-3 font-body text-body-sm tabular-nums ${
                          ord.status === 'On Hold' ? 'text-light-error' : 'text-light-on-surface-variant'
                        }`}
                      >
                        {ord.completionDate}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${getBadgeStyle(
                            ord.status
                          )}`}
                        >
                          {ord.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {filteredOrders.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-8 text-center font-body text-body-sm text-light-on-surface-variant"
                    >
                      No production orders match the selected filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Production Progress Tracker & Batch Details */}
        {selectedOrder && (
          <aside
            aria-label="Production Progress Tracker"
            className="xl:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-4"
          >
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-light-outline-variant">
              <div>
                <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                  {selectedOrder.id}
                </span>
                <h3 className="font-headline text-headline-md text-light-on-surface mt-0.5">
                  {selectedOrder.product}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {selectedOrder.facility} · Operator: {selectedOrder.operator}
                </p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full font-label text-label-sm whitespace-nowrap shrink-0 ${getBadgeStyle(
                  selectedOrder.status
                )}`}
              >
                {selectedOrder.status}
              </span>
            </div>

            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-light-on-surface">
                  Production Progress
                </span>
                <span className="font-mono text-mono-sm text-success tabular-nums">
                  {selectedOrder.progressPct}%
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-light-surface-container-low overflow-hidden">
                <div
                  className={`h-full rounded-full ${getProgressBarColor(selectedOrder.status)}`}
                  style={{ width: `${selectedOrder.progressPct}%` }}
                />
              </div>
              <div className="grid grid-cols-4 gap-1.5 pt-1 text-center">
                {[
                  { step: '1. Staged', min: 10 },
                  { step: '2. Process', min: 40 },
                  { step: '3. QA Lab', min: 70 },
                  { step: '4. Sealed', min: 100 },
                ].map((st) => {
                  const done = selectedOrder.progressPct >= st.min;
                  return (
                    <span
                      key={st.step}
                      className={`py-1 px-1.5 rounded-sm font-label text-label-sm ${
                        done
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-light-surface-container-low text-light-on-surface-variant'
                      }`}
                    >
                      {st.step}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-DEFAULT bg-light-surface-container-low">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Finished Batch ID
                </span>
                <p className="font-mono text-mono-md text-light-primary tabular-nums mt-0.5">
                  {selectedOrder.batchId}
                </p>
              </div>
              <div className="p-3 rounded-DEFAULT bg-light-surface-container-low">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Production Yield
                </span>
                <p className="font-headline text-title-lg text-success tabular-nums mt-0.5">
                  {selectedOrder.yieldPct}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant">
              <span className="font-label text-label-md text-light-on-surface">
                Consumed Raw Material Batches
              </span>
              <div className="divide-y divide-light-outline-variant">
                {selectedOrder.inputs.map((inp) => (
                  <div key={inp.lot} className="py-2 flex items-center justify-between">
                    <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                      {inp.lot}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface">{inp.desc}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigateTo('traceability', { batchId: selectedOrder.batchId })}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-primary font-label text-label-md hover:bg-light-surface-container-low transition-colors"
            >
              <GitBranch className="w-4 h-4" aria-hidden="true" />
              <span>Inspect Batch Genealogy</span>
            </button>
          </aside>
        )}
      </div>

      {/* Row 3: Production History & Completed Batches */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden flex flex-col">
        <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between">
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Production History &amp; Completed Batches
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Audit-ready log of finished batches, consumed lots, and responsible operators
            </p>
          </div>
          <span className="font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
            Showing recent {completedHistory.length} runs
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                  Finished Batch ID
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                  Product
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                  Input Raw Lots
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                  Output Qty
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                  Operator
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                  Expiry Date
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {completedHistory.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => navigateTo('traceability', { batchId: item.batchId })}
                  className="cursor-pointer hover:bg-light-surface-container-low transition-colors"
                >
                  <td
                    className={`px-4 py-3 font-mono text-mono-sm tabular-nums ${
                      item.status === 'On Hold' ? 'text-light-error' : 'text-light-primary'
                    }`}
                  >
                    {item.batchId}
                  </td>
                  <td className="px-4 py-3 font-body text-body-sm text-light-on-surface">
                    {item.product}
                  </td>
                  <td
                    className={`px-4 py-3 font-mono text-mono-sm tabular-nums ${
                      item.status === 'On Hold' ? 'text-light-error' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {item.inputs.map((i) => i.lot).join(', ')}
                  </td>
                  <td className="px-4 py-3 font-body text-body-sm text-light-on-surface tabular-nums">
                    {item.actualQty !== '—' ? item.actualQty : item.plannedQty}
                  </td>
                  <td className="px-4 py-3 font-body text-body-sm text-light-on-surface">
                    {item.operator}
                  </td>
                  <td className="px-4 py-3 font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    {item.expiryDate ?? '16 Dec 2026'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Create Production Order Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/50 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-modal-title"
        >
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-xl w-full max-w-2xl overflow-hidden my-8">
            <div className="px-6 py-4 border-b border-light-outline-variant flex items-center justify-between">
              <div>
                <h2 id="order-modal-title" className="font-headline text-title-lg text-light-on-surface">
                  Create Production Order
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Link raw material lots and generate a traceable Finished Product Batch ID.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-DEFAULT text-light-on-surface-variant hover:bg-light-surface-container-low"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveOrder} className="p-6 flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ord-product" className="block font-label text-label-md text-light-on-surface mb-1">
                    Finished Product
                  </label>
                  <select
                    id="ord-product"
                    value={ordProduct}
                    onChange={(e) => setOrdProduct(e.target.value)}
                    className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-body text-body-sm focus:border-light-secondary focus:outline-none"
                  >
                    <option value="Packaged Milk (1L)">Packaged Milk (1L)</option>
                    <option value="Wheat Flour (5kg)">Wheat Flour (5kg)</option>
                    <option value="Tomato Sauce (500g)">Tomato Sauce (500g)</option>
                    <option value="Mixed Spices (200g)">Mixed Spices (200g)</option>
                    <option value="Mango Juice (1L)">Mango Juice (1L)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="ord-facility" className="block font-label text-label-md text-light-on-surface mb-1">
                    Production Facility
                  </label>
                  <select
                    id="ord-facility"
                    value={ordFacility}
                    onChange={(e) => setOrdFacility(e.target.value)}
                    className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-body text-body-sm focus:border-light-secondary focus:outline-none"
                  >
                    <option value="Hyderabad Dairy Plant">Hyderabad Dairy Plant</option>
                    <option value="Vijayawada Mill">Vijayawada Mill</option>
                    <option value="Bengaluru Processing Hub">Bengaluru Processing Hub</option>
                    <option value="Chennai Bottling Line">Chennai Bottling Line</option>
                  </select>
                </div>
              </div>

              <div className="p-4 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-3">
                <span className="font-label text-label-md text-light-on-surface">
                  Select Raw Material Batches &amp; Consumed Quantity
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {lotOptions.map((opt) => (
                    <label
                      key={opt.lot}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <input
                          type="checkbox"
                          checked={!!selectedLots[opt.lot]}
                          onChange={(e) =>
                            setSelectedLots((prev) => ({ ...prev, [opt.lot]: e.target.checked }))
                          }
                          className="rounded-sm border-light-outline-variant text-light-primary focus:ring-light-secondary shrink-0"
                        />
                        <span className="font-mono text-mono-sm text-light-primary shrink-0">
                          {opt.lot}
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface truncate">
                          {opt.label}
                        </span>
                      </span>
                      <input
                        type="text"
                        value={lotQuantities[opt.lot] ?? opt.defaultQty}
                        onChange={(e) =>
                          setLotQuantities((prev) => ({ ...prev, [opt.lot]: e.target.value }))
                        }
                        aria-label={`Consumed quantity for ${opt.lot}`}
                        className="w-24 px-2 py-1 rounded-sm border border-light-outline-variant font-mono text-mono-sm text-right shrink-0"
                      />
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="ord-qty" className="block font-label text-label-md text-light-on-surface mb-1">
                    Output Quantity
                  </label>
                  <input
                    id="ord-qty"
                    type="text"
                    required
                    value={ordQty}
                    onChange={(e) => setOrdQty(e.target.value)}
                    className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-body text-body-sm focus:border-light-secondary focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="ord-date" className="block font-label text-label-md text-light-on-surface mb-1">
                    Production Date
                  </label>
                  <input
                    id="ord-date"
                    type="date"
                    required
                    value={ordDate}
                    onChange={(e) => setOrdDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-body text-body-sm focus:border-light-secondary focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="ord-exp" className="block font-label text-label-md text-light-on-surface mb-1">
                    Expiry Date
                  </label>
                  <input
                    id="ord-exp"
                    type="date"
                    required
                    value={ordExp}
                    onChange={(e) => setOrdExp(e.target.value)}
                    className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-body text-body-sm focus:border-light-secondary focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <div>
                  <label htmlFor="ord-operator" className="block font-label text-label-md text-light-on-surface mb-1">
                    Responsible Operator
                  </label>
                  <input
                    id="ord-operator"
                    type="text"
                    required
                    value={ordOperator}
                    onChange={(e) => setOrdOperator(e.target.value)}
                    className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-body text-body-sm focus:border-light-secondary focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="ord-batch-id" className="block font-label text-label-md text-light-on-surface mb-1">
                    Generated Batch ID
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="ord-batch-id"
                      type="text"
                      readOnly
                      value={ordBatchId}
                      className="flex-1 px-3 py-2 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-primary"
                    />
                    <button
                      type="button"
                      onClick={regenBatchId}
                      className="px-3 py-2 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface hover:bg-light-surface-container-low"
                    >
                      Regenerate
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                >
                  Create Production Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
