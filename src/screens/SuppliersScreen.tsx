import React, { useState } from 'react';
import {
  Building2,
  ShieldCheck,
  Boxes,
  Truck,
  Plus,
  Search,
  FileCheck2,
  Thermometer,
  GitBranch,
  X,
} from 'lucide-react';
import { useTraceSure } from '../context/TraceSureContext';

interface SuppliersScreenProps {
  modalOpen: boolean;
  setModalOpen: (open: boolean) => void;
}

export const SuppliersScreen: React.FC<SuppliersScreenProps> = ({
  modalOpen,
  setModalOpen,
}) => {
  const {
    suppliers,
    rawMaterialSpecs,
    rawMaterialLots,
    globalSearch,
    addSupplier,
    navigateTo,
  } = useTraceSure();

  const [selectedId, setSelectedId] = useState<string>('SUP-101');
  const [localSearch, setLocalSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Form state for Add Supplier modal
  const [supName, setSupName] = useState('');
  const [fssaiReg, setFssaiReg] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [cityRegion, setCityRegion] = useState('Hyderabad, TS');
  const [materials, setMaterials] = useState('');
  const [certIso, setCertIso] = useState(true);
  const [certFssai, setCertFssai] = useState(true);
  const [certHaccp, setCertHaccp] = useState(false);

  const selectedSupplier =
    suppliers.find((s) => s.id === selectedId) ?? suppliers[0];

  const query = (localSearch || globalSearch).trim().toLowerCase();

  const filteredSuppliers = suppliers.filter((s) => {
    const matchQ =
      !query ||
      s.name.toLowerCase().includes(query) ||
      s.id.toLowerCase().includes(query) ||
      s.materials.toLowerCase().includes(query) ||
      s.contactName.toLowerCase().includes(query);
    const matchLoc = locationFilter === 'all' || s.city === locationFilter;
    const matchStatus = statusFilter === 'all' || s.status === statusFilter;
    return matchQ && matchLoc && matchStatus;
  });

  const handleCreateSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supName.trim() || !contactName.trim() || !phone.trim() || !materials.trim()) return;
    const certs: string[] = [];
    if (certIso) certs.push('ISO 22000:2018');
    if (certFssai) certs.push('FSSAI Grade A');
    if (certHaccp) certs.push('HACCP');
    if (certs.length === 0) certs.push('FSSAI Registered');

    const created = addSupplier({
      name: supName.trim(),
      city: cityRegion.split(',')[0].trim(),
      regionLabel: cityRegion,
      contactName: contactName.trim(),
      phone: phone.trim(),
      materials: materials.trim(),
      status: 'Verified',
      fssaiReg: fssaiReg.trim(),
      certifications: certs,
    });

    setSelectedId(created.id);
    setSupName('');
    setFssaiReg('');
    setContactName('');
    setPhone('');
    setMaterials('');
    setModalOpen(false);
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'Verified':
      case 'Passed':
      case 'Active':
        return 'bg-success-container text-on-success-container';
      case 'Under Review':
      case 'Expiring':
      case 'Pending QA':
      case 'QA Review':
        return 'bg-warning-container text-on-warning-container';
      default:
        return 'bg-light-error-container text-light-on-error-container';
    }
  };

  const totalSuppliersCount = suppliers.length;
  const activeSuppliersCount = suppliers.filter((s) => s.status === 'Verified').length;
  const verifiedPct =
    totalSuppliersCount > 0
      ? ((activeSuppliersCount / totalSuppliersCount) * 100).toFixed(1)
      : '0.0';
  const pendingOrReviewLots = rawMaterialLots.filter(
    (l) => l.inspectionStatus === 'Pending QA' || l.inspectionStatus === 'Quarantined'
  ).length;

  return (
    <div className="flex flex-col gap-6">
      {/* 4 Summary KPI Cards */}
      <section
        aria-label="Supplier and Material Summary"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch"
      >
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col justify-between gap-3 h-full">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-light-on-surface-variant">
              Total Suppliers
            </h2>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-DEFAULT bg-light-surface-container-low text-light-primary">
              <Building2 className="w-4 h-4" />
            </span>
          </header>
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-headline-lg text-light-on-surface tabular-nums">
              {totalSuppliersCount}
            </p>
            <span className="font-label text-label-sm text-success">4 regional hubs</span>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col justify-between gap-3 h-full">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-light-on-surface-variant">
              Active Suppliers
            </h2>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-DEFAULT bg-success-container text-on-success-container">
              <ShieldCheck className="w-4 h-4" />
            </span>
          </header>
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-headline-lg text-light-on-surface tabular-nums">
              {activeSuppliersCount}
            </p>
            <span className="font-label text-label-sm text-success">{verifiedPct}% verified</span>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col justify-between gap-3 h-full">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-light-on-surface-variant">
              Raw Materials
            </h2>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-DEFAULT bg-light-surface-container-low text-light-secondary">
              <Boxes className="w-4 h-4" />
            </span>
          </header>
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-headline-lg text-light-on-surface tabular-nums">
              {rawMaterialSpecs.length}
            </p>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {rawMaterialLots.length} lots logged
            </span>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col justify-between gap-3 h-full">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-light-on-surface-variant">
              Pending / Review Lots
            </h2>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-DEFAULT bg-warning-container text-on-warning-container">
              <Truck className="w-4 h-4" />
            </span>
          </header>
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-headline-lg text-light-on-surface tabular-nums">
              {pendingOrReviewLots}
            </p>
            <span className="font-label text-label-sm text-warning">Dock QA queue</span>
          </div>
        </article>
      </section>

      {/* Row 2: Supplier Directory (8 cols) + Supplier Profile / Detail View (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden flex flex-col">
          <div className="p-5 border-b border-light-outline-variant flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  Supplier Directory
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Click any supplier row to inspect certifications, QA performance, and delivery
                  history.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-2 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-primary font-label text-label-md hover:bg-light-surface-container-low transition-colors duration-120 whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add Supplier</span>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-light-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  placeholder="Filter by name, ID, or supplied material..."
                  aria-label="Filter suppliers"
                  className="w-full pl-9 pr-3 py-2 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-light-on-surface placeholder:text-light-outline focus:bg-light-surface-container-lowest focus:border-light-secondary focus:outline-none focus:ring-1 focus:ring-light-secondary"
                />
              </div>
              <select
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                aria-label="Filter by location"
                className="py-2 pl-3 pr-8 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md text-light-on-surface focus:border-light-secondary focus:outline-none"
              >
                <option value="all">All Locations</option>
                <option value="Hyderabad">Hyderabad</option>
                <option value="Vijayawada">Vijayawada</option>
                <option value="Bengaluru">Bengaluru</option>
                <option value="Chennai">Chennai</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
                className="py-2 pl-3 pr-8 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md text-light-on-surface focus:border-light-secondary focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="Verified">Verified</option>
                <option value="Under Review">Under Review</option>
                <option value="Probation">Probation</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Supplier
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Location
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Contact
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Supplied Materials
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filteredSuppliers.map((s) => {
                  const isSelected = selectedSupplier?.id === s.id;
                  return (
                    <tr
                      key={s.id}
                      onClick={() => setSelectedId(s.id)}
                      className={`cursor-pointer transition-colors duration-120 ${
                        isSelected
                          ? 'bg-light-surface-container-low'
                          : 'hover:bg-light-surface-container-low'
                      }`}
                    >
                      <td className="px-4 py-3">
                        <p className="font-title text-title-md text-light-on-surface">{s.name}</p>
                        <p className="font-mono text-mono-sm text-light-primary tabular-nums">
                          {s.id}
                        </p>
                      </td>
                      <td className="px-4 py-3 font-body text-body-sm text-light-on-surface">
                        {s.regionLabel}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-body text-body-sm text-light-on-surface">
                          {s.contactName}
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                          {s.phone}
                        </p>
                      </td>
                      <td className="px-4 py-3 font-body text-body-sm text-light-on-surface">
                        {s.materials}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${getStatusBadgeClass(
                            s.status
                          )}`}
                        >
                          {s.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {filteredSuppliers.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center font-body text-body-sm text-light-on-surface-variant"
                    >
                      No suppliers match your active search or filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Supplier Profile / Detail View */}
        {selectedSupplier && (
          <aside
            aria-label="Supplier Profile Details"
            className="xl:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-4"
          >
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-light-outline-variant">
              <div>
                <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                  {selectedSupplier.id}
                </span>
                <h3 className="font-headline text-headline-md text-light-on-surface mt-0.5">
                  {selectedSupplier.name}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {selectedSupplier.regionLabel} · {selectedSupplier.materials.split(',')[0]} Partner
                </p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full font-label text-label-sm whitespace-nowrap shrink-0 ${getStatusBadgeClass(
                  selectedSupplier.status
                )}`}
              >
                {selectedSupplier.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-DEFAULT bg-light-surface-container-low">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Performance Rating
                </span>
                <p className="font-headline text-title-lg text-light-primary tabular-nums mt-0.5">
                  {selectedSupplier.rating}
                </p>
              </div>
              <div className="p-3 rounded-DEFAULT bg-light-surface-container-low">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  On-Time QA Rate
                </span>
                <p className="font-headline text-title-lg text-success tabular-nums mt-0.5">
                  {selectedSupplier.qaRate}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="font-label text-label-md text-light-on-surface">
                Active Certificates
              </span>
              <div className="flex flex-wrap gap-2">
                {selectedSupplier.certifications.map((cert) => (
                  <span
                    key={cert}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface"
                  >
                    {cert.includes('Cold') ? (
                      <Thermometer className="w-3.5 h-3.5 text-light-primary" />
                    ) : (
                      <FileCheck2 className="w-3.5 h-3.5 text-success" />
                    )}
                    {cert}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant">
              <span className="font-label text-label-md text-light-on-surface">
                Recent Deliveries &amp; Material History
              </span>
              <div className="divide-y divide-light-outline-variant">
                {selectedSupplier.deliveries.length > 0 ? (
                  selectedSupplier.deliveries.map((d) => (
                    <div key={d.lot} className="py-2.5 flex items-center justify-between gap-2">
                      <div>
                        <p className="font-mono text-mono-sm text-light-primary tabular-nums">
                          {d.lot}
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface">{d.item}</p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${getStatusBadgeClass(
                          d.status
                        )}`}
                      >
                        {d.status}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="py-3 font-body text-body-sm text-light-on-surface-variant">
                    Newly onboarded partner. No inbound lots logged yet.
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                navigateTo('traceability', {
                  batchId: selectedSupplier.deliveries[0]?.lot ?? 'RM-2026-001',
                })
              }
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-primary font-label text-label-md hover:bg-light-surface-container-low transition-colors"
            >
              <GitBranch className="w-4 h-4" aria-hidden="true" />
              <span>Trace Supplied Lots</span>
            </button>
          </aside>
        )}
      </div>

      {/* Row 3: Raw Material Catalog (5 cols) + Incoming Raw Material Batches (7 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between">
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Raw Material Catalog
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Approved ingredients and primary sourcing partners
              </p>
            </div>
            <span className="font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
              {rawMaterialSpecs.length} Core Specs
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Material
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Category
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Unit
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {rawMaterialSpecs.map((spec) => (
                  <tr
                    key={spec.id}
                    className="hover:bg-light-surface-container-low transition-colors duration-120"
                  >
                    <td className="px-4 py-3">
                      <p className="font-title text-title-md text-light-on-surface">{spec.name}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {spec.supplierName}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-body text-body-sm text-light-on-surface">
                      {spec.category}
                    </td>
                    <td className="px-4 py-3 font-mono text-mono-sm text-light-on-surface">
                      {spec.unit}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${getStatusBadgeClass(
                          spec.status
                        )}`}
                      >
                        {spec.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="xl:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between">
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Incoming Raw Material Batches
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Recent inbound lots logged at regional receiving docks
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('traceability', { batchId: 'RM-2026-002' })}
              className="font-label text-label-md text-light-primary hover:underline whitespace-nowrap shrink-0"
            >
              Trace Lots →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Batch ID
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Material
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Supplier
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Received
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Quantity
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Expiry
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Inspection
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {rawMaterialLots.map((lot) => (
                  <tr
                    key={lot.id}
                    onClick={() => navigateTo('traceability', { batchId: lot.id })}
                    className="cursor-pointer hover:bg-light-surface-container-low transition-colors duration-120"
                  >
                    <td
                      className={`px-4 py-3 font-mono text-mono-sm tabular-nums ${
                        lot.inspectionStatus === 'Quarantined'
                          ? 'text-light-error'
                          : 'text-light-primary'
                      }`}
                    >
                      {lot.id}
                    </td>
                    <td className="px-4 py-3 font-body text-body-sm text-light-on-surface">
                      {lot.material}
                    </td>
                    <td className="px-4 py-3 font-body text-body-sm text-light-on-surface">
                      {lot.supplier}
                    </td>
                    <td className="px-4 py-3 font-body text-body-sm text-light-on-surface-variant tabular-nums">
                      {lot.receivedDate}
                    </td>
                    <td className="px-4 py-3 font-body text-body-sm text-light-on-surface tabular-nums">
                      {lot.quantity}
                    </td>
                    <td
                      className={`px-4 py-3 font-body text-body-sm tabular-nums ${
                        lot.inspectionStatus === 'Pending QA'
                          ? 'text-warning'
                          : 'text-light-on-surface-variant'
                      }`}
                    >
                      {lot.expiryDate}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${getStatusBadgeClass(
                          lot.inspectionStatus
                        )}`}
                      >
                        {lot.inspectionStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Add Supplier Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-supplier-title"
        >
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-light-outline-variant flex items-center justify-between">
              <h2 id="add-supplier-title" className="font-headline text-title-lg text-light-on-surface">
                Add New Supplier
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
            <form onSubmit={handleCreateSupplier} className="p-6 flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="inp-sup-name" className="block font-label text-label-md text-light-on-surface mb-1">
                    Supplier Name
                  </label>
                  <input
                    id="inp-sup-name"
                    type="text"
                    required
                    value={supName}
                    onChange={(e) => setSupName(e.target.value)}
                    placeholder="e.g. Narmada Dairy Co."
                    className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-body text-body-sm focus:border-light-secondary focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="inp-fssai" className="block font-label text-label-md text-light-on-surface mb-1">
                    FSSAI / Company Reg.
                  </label>
                  <input
                    id="inp-fssai"
                    type="text"
                    required
                    value={fssaiReg}
                    onChange={(e) => setFssaiReg(e.target.value)}
                    placeholder="e.g. FSSAI-100220420"
                    className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-mono text-mono-sm focus:border-light-secondary focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="inp-contact" className="block font-label text-label-md text-light-on-surface mb-1">
                    Primary Contact
                  </label>
                  <input
                    id="inp-contact"
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Full name"
                    className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-body text-body-sm focus:border-light-secondary focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="inp-phone" className="block font-label text-label-md text-light-on-surface mb-1">
                    Phone / Email
                  </label>
                  <input
                    id="inp-phone"
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98490 00000"
                    className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-body text-body-sm focus:border-light-secondary focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="inp-city" className="block font-label text-label-md text-light-on-surface mb-1">
                    Hub / Address
                  </label>
                  <select
                    id="inp-city"
                    value={cityRegion}
                    onChange={(e) => setCityRegion(e.target.value)}
                    className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-body text-body-sm focus:border-light-secondary focus:outline-none"
                  >
                    <option value="Hyderabad, TS">Hyderabad, TS</option>
                    <option value="Vijayawada, AP">Vijayawada, AP</option>
                    <option value="Bengaluru, KA">Bengaluru, KA</option>
                    <option value="Chennai, TN">Chennai, TN</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="inp-materials" className="block font-label text-label-md text-light-on-surface mb-1">
                    Supplied Materials
                  </label>
                  <input
                    id="inp-materials"
                    type="text"
                    required
                    value={materials}
                    onChange={(e) => setMaterials(e.target.value)}
                    placeholder="e.g. Raw Milk, Spices"
                    className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-body text-body-sm focus:border-light-secondary focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <span className="block font-label text-label-md text-light-on-surface mb-2">
                  Certifications
                </span>
                <div className="flex flex-wrap gap-3">
                  <label className="inline-flex items-center gap-2 font-body text-body-sm text-light-on-surface">
                    <input
                      type="checkbox"
                      checked={certIso}
                      onChange={(e) => setCertIso(e.target.checked)}
                      className="rounded-sm border-light-outline-variant text-light-primary focus:ring-light-secondary"
                    />
                    <span>ISO 22000</span>
                  </label>
                  <label className="inline-flex items-center gap-2 font-body text-body-sm text-light-on-surface">
                    <input
                      type="checkbox"
                      checked={certFssai}
                      onChange={(e) => setCertFssai(e.target.checked)}
                      className="rounded-sm border-light-outline-variant text-light-primary focus:ring-light-secondary"
                    />
                    <span>FSSAI Grade A</span>
                  </label>
                  <label className="inline-flex items-center gap-2 font-body text-body-sm text-light-on-surface">
                    <input
                      type="checkbox"
                      checked={certHaccp}
                      onChange={(e) => setCertHaccp(e.target.checked)}
                      className="rounded-sm border-light-outline-variant text-light-primary focus:ring-light-secondary"
                    />
                    <span>HACCP</span>
                  </label>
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
                  Save Supplier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
