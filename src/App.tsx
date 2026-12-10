import React, { useState, useRef } from 'react';
import { TraceSureProvider, useTraceSure } from './context/TraceSureContext';
import { LayoutShell } from './components/LayoutShell';
import { SystemModals } from './components/SystemModals';
import { DashboardScreen } from './screens/DashboardScreen';
import { SuppliersScreen } from './screens/SuppliersScreen';
import { ProductionScreen } from './screens/ProductionScreen';
import { TraceabilityScreen } from './screens/TraceabilityScreen';
import { QualityScreen } from './screens/QualityScreen';
import { InventoryScreen } from './screens/InventoryScreen';
import { RecallsScreen } from './screens/RecallsScreen';
import { ReportsScreen, triggerTextDownload } from './screens/ReportsScreen';
import { SignInScreen } from './screens/SignInScreen';
import { SignUpScreen } from './screens/SignUpScreen';
import { GENEALOGY_RECORDS } from './data/initialData';

const TraceSureWorkspace: React.FC = () => {
  const {
    currentUser,
    authView,
    activeScreen,
    navigateTo,
    selectedTraceBatch,
    dateRange,
    suppliers,
    productionOrders,
    recalls,
    showToast,
  } = useTraceSure();

  const [addSupplierOpen, setAddSupplierOpen] = useState(false);
  const [createOrderOpen, setCreateOrderOpen] = useState(false);
  const [adjustStockOpen, setAdjustStockOpen] = useState(false);
  const [createShipmentOpen, setCreateShipmentOpen] = useState(false);
  const [createRecallOpen, setCreateRecallOpen] = useState(false);
  const qcTempRef = useRef<HTMLInputElement | null>(null);

  const handlePrimaryAction = () => {
    switch (activeScreen) {
      case 'dashboard':
        navigateTo('traceability', { batchId: 'RM-2026-002' });
        break;
      case 'suppliers':
        setAddSupplierOpen(true);
        break;
      case 'production':
        setCreateOrderOpen(true);
        break;
      case 'traceability': {
        const record =
          GENEALOGY_RECORDS[selectedTraceBatch] ?? GENEALOGY_RECORDS['RM-2026-002'];
        const dossier = {
          exportedAt: '2026-12-09T22:15:00Z',
          standard: 'ISO 22005 / FSSAI Traceability Audit',
          batchId: record.id,
          sourceSupplier: record.sourceSupplier,
          affectedSummary: record.affectedSummary,
          totalVolume: record.totalVolume,
          chain: record.nodes,
          siblingBranch: record.siblingBranch,
        };
        triggerTextDownload(
          `TraceSure_Audit_${record.id}.json`,
          JSON.stringify(dossier, null, 2),
          'application/json'
        );
        showToast(`Exported ISO 22005 audit dossier for ${record.id}`);
        break;
      }
      case 'quality':
        qcTempRef.current?.focus();
        qcTempRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        showToast('Ready to log new QA inspection');
        break;
      case 'inventory':
        setCreateShipmentOpen(true);
        break;
      case 'recalls':
        setCreateRecallOpen(true);
        break;
      case 'reports': {
        const activeRecallCount = recalls.filter((r) => r.status === 'Active').length;
        const csv = [
          'Metric,Value,Window',
          `Products Tracked,89420,${dateRange}`,
          `Traceability Rate,99.6%,${dateRange}`,
          `Verified Suppliers,${suppliers.length},${dateRange}`,
          `Production Orders,${productionOrders.length},${dateRange}`,
          `Quality Pass Rate,96.2%,${dateRange}`,
          `Active Recalls,${activeRecallCount},${dateRange}`,
        ].join('\n');
        triggerTextDownload(`TraceSure_Executive_Compliance_${dateRange}.csv`, csv, 'text/csv');
        showToast('Downloaded Executive Compliance Report (CSV)');
        break;
      }
    }
  };

  const renderScreen = () => {
    switch (activeScreen) {
      case 'dashboard':
        return <DashboardScreen />;
      case 'suppliers':
        return (
          <SuppliersScreen modalOpen={addSupplierOpen} setModalOpen={setAddSupplierOpen} />
        );
      case 'production':
        return (
          <ProductionScreen modalOpen={createOrderOpen} setModalOpen={setCreateOrderOpen} />
        );
      case 'traceability':
        return <TraceabilityScreen />;
      case 'quality':
        return <QualityScreen tempInputRef={qcTempRef} />;
      case 'inventory':
        return (
          <InventoryScreen
            adjustModalOpen={adjustStockOpen}
            setAdjustModalOpen={setAdjustStockOpen}
            shipmentModalOpen={createShipmentOpen}
            setShipmentModalOpen={setCreateShipmentOpen}
          />
        );
      case 'recalls':
        return <RecallsScreen modalOpen={createRecallOpen} setModalOpen={setCreateRecallOpen} />;
      case 'reports':
        return <ReportsScreen />;
    }
  };

  if (!currentUser) {
    return authView === 'signup' ? <SignUpScreen /> : <SignInScreen />;
  }

  return (
    <LayoutShell onPrimaryAction={handlePrimaryAction}>
      {renderScreen()}
      <SystemModals />
    </LayoutShell>
  );
};

export default function App() {
  return (
    <TraceSureProvider>
      <TraceSureWorkspace />
    </TraceSureProvider>
  );
}
