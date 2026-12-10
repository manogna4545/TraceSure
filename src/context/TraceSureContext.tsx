import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type {
  ScreenId,
  DateRangeOption,
  AuthView,
  AuthUser,
  OrganizationType,
  RegisteredPrototypeAccount,
  Supplier,
  RawMaterialSpec,
  RawMaterialLot,
  ProductionOrder,
  QualityInspection,
  InspectionHistoryEntry,
  InventoryItem,
  StockMovement,
  Shipment,
  RecallCase,
  IncidentReport,
  CapaItem,
  ComplianceReport,
  AppAlert,
  TraceSureSettings,
} from '../types/tracesure';
import {
  DEMO_ACCOUNT,
  INITIAL_SUPPLIERS,
  INITIAL_RAW_MATERIAL_SPECS,
  INITIAL_RAW_MATERIAL_LOTS,
  INITIAL_PRODUCTION_ORDERS,
  INITIAL_INSPECTIONS,
  INITIAL_INSPECTION_HISTORY,
  INITIAL_INVENTORY,
  INITIAL_STOCK_MOVEMENTS,
  INITIAL_SHIPMENTS,
  INITIAL_RECALLS,
  INITIAL_INCIDENTS,
  INITIAL_CAPAS,
  INITIAL_REPORTS,
  INITIAL_ALERTS,
  DEFAULT_SETTINGS,
} from '../data/initialData';

interface PersistedState {
  suppliers: Supplier[];
  rawMaterialSpecs: RawMaterialSpec[];
  rawMaterialLots: RawMaterialLot[];
  productionOrders: ProductionOrder[];
  inspections: QualityInspection[];
  inspectionHistory: InspectionHistoryEntry[];
  inventory: InventoryItem[];
  stockMovements: StockMovement[];
  shipments: Shipment[];
  recalls: RecallCase[];
  incidents: IncidentReport[];
  capas: CapaItem[];
  reports: ComplianceReport[];
  settings: TraceSureSettings;
}

const WORKSPACE_STORAGE_KEY = 'tracesure_workspace_v2';
const AUTH_SESSION_KEY = 'tracesure_proto_session_v1';
const AUTH_ACCOUNTS_KEY = 'tracesure_proto_accounts_v1';

async function hashPassword(plain: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(`tracesure-proto:${plain}`);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let hash = 0;
  for (let i = 0; i < plain.length; i += 1) {
    hash = (hash << 5) - hash + plain.charCodeAt(i);
    hash |= 0;
  }
  return `fb-${Math.abs(hash).toString(16)}`;
}

function getDefaultWorkspace(): PersistedState {
  return {
    suppliers: INITIAL_SUPPLIERS,
    rawMaterialSpecs: INITIAL_RAW_MATERIAL_SPECS,
    rawMaterialLots: INITIAL_RAW_MATERIAL_LOTS,
    productionOrders: INITIAL_PRODUCTION_ORDERS,
    inspections: INITIAL_INSPECTIONS,
    inspectionHistory: INITIAL_INSPECTION_HISTORY,
    inventory: INITIAL_INVENTORY,
    stockMovements: INITIAL_STOCK_MOVEMENTS,
    shipments: INITIAL_SHIPMENTS,
    recalls: INITIAL_RECALLS,
    incidents: INITIAL_INCIDENTS,
    capas: INITIAL_CAPAS,
    reports: INITIAL_REPORTS,
    settings: DEFAULT_SETTINGS,
  };
}

function loadPersistedState(): PersistedState {
  try {
    const raw = localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const defaults = getDefaultWorkspace();
      return {
        suppliers: parsed.suppliers ?? defaults.suppliers,
        rawMaterialSpecs: parsed.rawMaterialSpecs ?? defaults.rawMaterialSpecs,
        rawMaterialLots: parsed.rawMaterialLots ?? defaults.rawMaterialLots,
        productionOrders: parsed.productionOrders ?? defaults.productionOrders,
        inspections: parsed.inspections ?? defaults.inspections,
        inspectionHistory: parsed.inspectionHistory ?? defaults.inspectionHistory,
        inventory: parsed.inventory ?? defaults.inventory,
        stockMovements: parsed.stockMovements ?? defaults.stockMovements,
        shipments: parsed.shipments ?? defaults.shipments,
        recalls: parsed.recalls ?? defaults.recalls,
        incidents: parsed.incidents ?? defaults.incidents,
        capas: parsed.capas ?? defaults.capas,
        reports: parsed.reports ?? defaults.reports,
        settings: parsed.settings ?? defaults.settings,
      };
    }
  } catch {
    // fallback to defaults
  }
  return getDefaultWorkspace();
}

function loadSessionUser(): AuthUser | null {
  try {
    const localRaw = localStorage.getItem(AUTH_SESSION_KEY);
    if (localRaw) return JSON.parse(localRaw) as AuthUser;
    const sessRaw = sessionStorage.getItem(AUTH_SESSION_KEY);
    if (sessRaw) return JSON.parse(sessRaw) as AuthUser;
  } catch {
    // ignore storage errors
  }
  return null;
}

function loadPrototypeAccounts(): RegisteredPrototypeAccount[] {
  try {
    const raw = localStorage.getItem(AUTH_ACCOUNTS_KEY);
    if (raw) return JSON.parse(raw) as RegisteredPrototypeAccount[];
  } catch {
    // ignore storage errors
  }
  return [];
}

interface SignUpInput {
  fullName: string;
  email: string;
  companyName: string;
  phone: string;
  orgType: OrganizationType;
  password: string;
}

interface TraceSureContextValue extends PersistedState {
  currentUser: AuthUser | null;
  authView: AuthView;
  setAuthView: (view: AuthView) => void;
  signIn: (email: string, password: string, rememberMe: boolean) => Promise<{ ok: boolean; error?: string }>;
  signUp: (input: SignUpInput) => Promise<{ ok: boolean; error?: string }>;
  enterDemoMode: () => void;
  signOut: () => void;
  activeScreen: ScreenId;
  dateRange: DateRangeOption;
  setDateRange: (range: DateRangeOption) => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  selectedTraceBatch: string;
  setSelectedTraceBatch: (batchId: string) => void;
  selectedInspectionId: string;
  setSelectedInspectionId: (id: string) => void;
  selectedRecallId: string;
  setSelectedRecallId: (id: string) => void;
  alerts: AppAlert[];
  toastMessage: string | null;
  showToast: (msg: string) => void;
  dismissToast: () => void;
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
  helpOpen: boolean;
  setHelpOpen: (open: boolean) => void;
  navigateTo: (
    screen: ScreenId,
    options?: { batchId?: string; inspectionId?: string; recallId?: string }
  ) => void;
  addSupplier: (supplier: Omit<Supplier, 'id' | 'rating' | 'qaRate' | 'deliveries'>) => Supplier;
  addProductionOrder: (order: {
    product: string;
    facility: string;
    plannedQty: string;
    operator: string;
    batchId: string;
    startDate: string;
    completionDate: string;
    expiryDate?: string;
    inputs: { lot: string; desc: string }[];
  }) => ProductionOrder;
  saveInspectionTest: (id: string, patch: Partial<QualityInspection>) => void;
  updateInspectionResult: (id: string, result: 'Passed' | 'Quarantined') => void;
  adjustInventoryStock: (batchId: string, action: 'Add' | 'Deduct' | 'Quarantine', qty: number) => void;
  createShipment: (input: { batchId: string; distributor: string; quantity?: string; eta: string }) => Shipment;
  createRecall: (input: { title: string; batchId: string; severity: 'Critical' | 'High' | 'Moderate'; reason: string }) => RecallCase;
  advanceRecallStage: (recallId: string) => void;
  submitIncident: (input: { batchId: string; type: string; description: string }) => IncidentReport;
  toggleCapaStatus: (capaId: string) => void;
  updateSettings: (settings: TraceSureSettings) => void;
  resetDemoData: () => void;
}

const TraceSureContext = createContext<TraceSureContextValue | null>(null);

export const TraceSureProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(loadSessionUser);
  const [authView, setAuthView] = useState<AuthView>('signin');
  const [accounts, setAccounts] = useState<RegisteredPrototypeAccount[]>(loadPrototypeAccounts);

  const [state, setState] = useState<PersistedState>(loadPersistedState);
  const [activeScreen, setActiveScreen] = useState<ScreenId>('dashboard');
  const [dateRange, setDateRange] = useState<DateRangeOption>('30d');
  const [globalSearch, setGlobalSearch] = useState('');
  const [selectedTraceBatch, setSelectedTraceBatch] = useState('RM-2026-002');
  const [selectedInspectionId, setSelectedInspectionId] = useState('INS-401');
  const [selectedRecallId, setSelectedRecallId] = useState('RC-2026-09');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(AUTH_ACCOUNTS_KEY, JSON.stringify(accounts));
    } catch {
      // ignore storage quota errors
    }
  }, [accounts]);

  const persistSession = useCallback((user: AuthUser | null, remember: boolean) => {
    try {
      if (!user) {
        localStorage.removeItem(AUTH_SESSION_KEY);
        sessionStorage.removeItem(AUTH_SESSION_KEY);
        return;
      }
      if (remember) {
        localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(user));
        sessionStorage.removeItem(AUTH_SESSION_KEY);
      } else {
        sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(user));
        localStorage.removeItem(AUTH_SESSION_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3000);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const dismissToast = useCallback(() => setToastMessage(null), []);

  const signIn = useCallback(
    async (email: string, password: string, rememberMe: boolean) => {
      const normalized = email.trim().toLowerCase();
      if (!normalized || !password) {
        return { ok: false, error: 'Please enter both your email address and password.' };
      }

      if (normalized === 'demo@tracesure.com' && password === 'Demo@123') {
        setCurrentUser(DEMO_ACCOUNT);
        persistSession(DEMO_ACCOUNT, true);
        setActiveScreen('dashboard');
        showToast('Signed in to FreshHarvest Foods Demo Workspace');
        return { ok: true };
      }

      const existing = accounts.find((a) => a.email.toLowerCase() === normalized);
      if (!existing) {
        return {
          ok: false,
          error:
            'No prototype account found for that email. Use demo@tracesure.com / Demo@123, Create an Account, or click Explore Demo.',
        };
      }

      const candidateHash = await hashPassword(password);
      if (candidateHash !== existing.passwordHash) {
        return { ok: false, error: 'Incorrect password. Please try again.' };
      }

      const authUser: AuthUser = {
        id: existing.id,
        fullName: existing.fullName,
        email: existing.email,
        companyName: existing.companyName,
        phone: existing.phone,
        orgType: existing.orgType,
        roleTitle: `${existing.orgType} Admin`,
        mode: 'prototype',
      };
      setCurrentUser(authUser);
      persistSession(authUser, rememberMe);
      setActiveScreen('dashboard');
      showToast(`Welcome back, ${authUser.fullName.split(' ')[0]}`);
      return { ok: true };
    },
    [accounts, persistSession, showToast]
  );

  const signUp = useCallback(
    async (input: SignUpInput) => {
      const normalizedEmail = input.email.trim().toLowerCase();
      if (normalizedEmail === 'demo@tracesure.com') {
        return {
          ok: false,
          error: 'demo@tracesure.com is reserved for the shared Demo account.',
        };
      }
      if (accounts.some((a) => a.email.toLowerCase() === normalizedEmail)) {
        return {
          ok: false,
          error: 'A prototype account with this work email already exists. Please sign in.',
        };
      }

      const passwordHash = await hashPassword(input.password);
      const newAcc: RegisteredPrototypeAccount = {
        id: `USR-${100 + accounts.length + 1}`,
        fullName: input.fullName.trim(),
        email: normalizedEmail,
        companyName: input.companyName.trim(),
        phone: input.phone.trim(),
        orgType: input.orgType,
        passwordHash,
        createdAt: new Date().toISOString(),
      };

      setAccounts((prev) => [...prev, newAcc]);

      const authUser: AuthUser = {
        id: newAcc.id,
        fullName: newAcc.fullName,
        email: newAcc.email,
        companyName: newAcc.companyName,
        phone: newAcc.phone,
        orgType: newAcc.orgType,
        roleTitle: `${newAcc.orgType} Lead`,
        mode: 'prototype',
      };

      setCurrentUser(authUser);
      persistSession(authUser, true);
      setActiveScreen('dashboard');
      showToast(`Account created for ${newAcc.companyName}`);
      return { ok: true };
    },
    [accounts, persistSession, showToast]
  );

  const enterDemoMode = useCallback(() => {
    setCurrentUser(DEMO_ACCOUNT);
    persistSession(DEMO_ACCOUNT, true);
    setActiveScreen('dashboard');
    showToast('Entered Demo Mode · FreshHarvest Foods Pvt. Ltd.');
  }, [persistSession, showToast]);

  const signOut = useCallback(() => {
    setCurrentUser(null);
    persistSession(null, true);
    setAuthView('signin');
    setSettingsOpen(false);
    setHelpOpen(false);
  }, [persistSession]);

  const navigateTo = useCallback(
    (
      screen: ScreenId,
      options?: { batchId?: string; inspectionId?: string; recallId?: string }
    ) => {
      if (options?.batchId) setSelectedTraceBatch(options.batchId.toUpperCase());
      if (options?.inspectionId) setSelectedInspectionId(options.inspectionId);
      if (options?.recallId) setSelectedRecallId(options.recallId);
      setActiveScreen(screen);
      setGlobalSearch('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const addSupplier = useCallback(
    (input: Omit<Supplier, 'id' | 'rating' | 'qaRate' | 'deliveries'>) => {
      const nextNum = 101 + state.suppliers.length;
      const created: Supplier = {
        ...input,
        id: `SUP-${nextNum}`,
        rating: '5.0 / 5.0',
        qaRate: '100%',
        deliveries: [],
      };
      setState((prev) => ({
        ...prev,
        suppliers: [created, ...prev.suppliers],
      }));
      showToast(`Added supplier ${created.name} (${created.id})`);
      return created;
    },
    [state.suppliers.length, showToast]
  );

  const addProductionOrder = useCallback(
    (input: {
      product: string;
      facility: string;
      plannedQty: string;
      operator: string;
      batchId: string;
      startDate: string;
      completionDate: string;
      expiryDate?: string;
      inputs: { lot: string; desc: string }[];
    }) => {
      const nextNum = 41 + state.productionOrders.length + 1;
      const orderId = `PO-2026-0${nextNum}`;
      const created: ProductionOrder = {
        id: orderId,
        product: input.product,
        facility: input.facility,
        operator: input.operator,
        plannedQty: input.plannedQty,
        actualQty: '—',
        startDate: input.startDate,
        completionDate: input.completionDate,
        expiryDate: input.expiryDate || '17 Dec 2026',
        status: 'Planned',
        progressPct: 15,
        batchId: input.batchId,
        yieldPct: 'Pending',
        inputs: input.inputs,
      };
      setState((prev) => ({
        ...prev,
        productionOrders: [created, ...prev.productionOrders],
      }));
      showToast(`Created ${orderId} (${input.batchId})`);
      return created;
    },
    [state.productionOrders.length, showToast]
  );

  const saveInspectionTest = useCallback(
    (id: string, patch: Partial<QualityInspection>) => {
      setState((prev) => ({
        ...prev,
        inspections: prev.inspections.map((ins) =>
          ins.id === id ? { ...ins, ...patch } : ins
        ),
      }));
      const target = state.inspections.find((i) => i.id === id);
      showToast(`Saved lab test results for ${id}${target ? ` · ${target.batchId}` : ''}`);
    },
    [state.inspections, showToast]
  );

  const updateInspectionResult = useCallback(
    (id: string, result: 'Passed' | 'Quarantined') => {
      const target = state.inspections.find((i) => i.id === id);
      if (!target) return;
      const nowEntry: InspectionHistoryEntry = {
        id: `IH-${Date.now()}`,
        title: `${target.batchId} · ${result === 'Passed' ? 'Approved for Dispatch' : 'Placed in Quarantine Bay'}`,
        meta: `${currentUser?.fullName ?? 'Ananya Sharma'} · 09 Dec 2026, Live Sign-off`,
        status: result,
      };
      setState((prev) => ({
        ...prev,
        inspections: prev.inspections.map((ins) =>
          ins.id === id ? { ...ins, result } : ins
        ),
        inspectionHistory: [nowEntry, ...prev.inspectionHistory.slice(0, 5)],
      }));
      showToast(`Lot ${target.batchId} marked as ${result === 'Passed' ? 'Approved' : 'Quarantined'}`);
    },
    [state.inspections, currentUser, showToast]
  );

  const adjustInventoryStock = useCallback(
    (batchId: string, action: 'Add' | 'Deduct' | 'Quarantine', qty: number) => {
      setState((prev) => {
        const updatedInventory = prev.inventory.map((item) => {
          if (item.batchId !== batchId) return item;
          if (action === 'Quarantine') {
            return {
              ...item,
              expiryStatus: 'Quarantined',
              statusType: 'error' as const,
              stockState: 'Expired' as const,
            };
          }
          const delta = action === 'Add' ? qty : -qty;
          const nextNum = Math.max(0, item.quantityNum + delta);
          return {
            ...item,
            quantityNum: nextNum,
            quantityDisplay: `${nextNum.toLocaleString()} ${item.unit}`,
          };
        });
        const newMovement: StockMovement = {
          id: `MOV-${Date.now()}`,
          title:
            action === 'Quarantine'
              ? `${batchId} → Quarantine Bay`
              : `${batchId} → Manual ${action}`,
          meta: `09 Dec · ${action === 'Add' ? '+' : action === 'Deduct' ? '-' : ''}${qty.toLocaleString()} units`,
          badge: action === 'Add' ? 'Restock' : action === 'Deduct' ? 'Adjusted' : 'Hold',
          badgeType: action === 'Quarantine' ? 'error' : action === 'Add' ? 'success' : 'neutral',
        };
        return {
          ...prev,
          inventory: updatedInventory,
          stockMovements: [newMovement, ...prev.stockMovements.slice(0, 5)],
        };
      });
      showToast(`Stock adjustment (${action}) logged for ${batchId}`);
    },
    [showToast]
  );

  const createShipment = useCallback(
    (input: { batchId: string; distributor: string; quantity?: string; eta: string }) => {
      const nextNum = 8841 + state.shipments.length + 1;
      const shpId = `SHP-${nextNum}`;
      const formattedDate = input.eta.includes('-')
        ? new Date(input.eta + 'T00:00:00').toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })
        : input.eta;
      const qtyLabel = input.quantity?.trim() || '1,200 units';
      const created: Shipment = {
        id: shpId,
        batchId: input.batchId,
        distributor: `${input.distributor} (${qtyLabel})`,
        quantity: qtyLabel,
        route: `Hyderabad → ${input.distributor.split('·')[1]?.trim() || 'Regional Hub'}`,
        dispatchDate: formattedDate,
        status: 'Dispatched',
      };
      setState((prev) => ({
        ...prev,
        shipments: [created, ...prev.shipments],
      }));
      showToast(`Dispatched ${shpId} for batch ${input.batchId}`);
      return created;
    },
    [state.shipments.length, showToast]
  );

  const createRecall = useCallback(
    (input: {
      title: string;
      batchId: string;
      severity: 'Critical' | 'High' | 'Moderate';
      reason: string;
    }) => {
      const nextNum = 10 + state.recalls.length;
      const rcId = `RC-2026-${nextNum}`;
      const created: RecallCase = {
        id: rcId,
        batchId: input.batchId.toUpperCase(),
        title: input.title,
        product: 'Tracked Batch SKU',
        facility: 'Regional Hub · QA Escalation',
        severity: input.severity,
        createdDate: '09 Dec 2026',
        status: 'Active',
        recoveryText: '0% Recovered (Initiated)',
        currentStage: 1,
        affectedChain: `${input.batchId.toUpperCase()} → Pending Downstream Trace`,
        distributors: [
          {
            name: 'Regional Distribution Network',
            details: input.reason,
            status: 'Alert Dispatched',
            statusType: 'warning',
          },
        ],
      };
      setState((prev) => ({
        ...prev,
        recalls: [created, ...prev.recalls],
      }));
      setSelectedRecallId(rcId);
      showToast(`Initiated Recall Case ${rcId}`);
      return created;
    },
    [state.recalls.length, showToast]
  );

  const advanceRecallStage = useCallback(
    (recallId: string) => {
      setState((prev) => ({
        ...prev,
        recalls: prev.recalls.map((rc) => {
          if (rc.id !== recallId) return rc;
          const nextStage = Math.min(5, rc.currentStage + 1);
          const isResolved = nextStage === 5;
          return {
            ...rc,
            currentStage: nextStage,
            status: isResolved ? 'Resolved' : rc.status,
            recoveryText: isResolved
              ? '100% Recovered'
              : `${Math.min(95, nextStage * 22)}% Recovered`,
          };
        }),
      }));
      showToast(`Updated recall stage for ${recallId}`);
    },
    [showToast]
  );

  const submitIncident = useCallback(
    (input: { batchId: string; type: string; description: string }) => {
      const created: IncidentReport = {
        id: `INC-${100 + state.incidents.length + 1}`,
        batchId: input.batchId.toUpperCase(),
        type: input.type,
        description: input.description,
        reportedAt: '09 Dec 2026 · Just now',
        status: 'Open Triage',
      };
      setState((prev) => ({
        ...prev,
        incidents: [created, ...prev.incidents],
      }));
      showToast(`Incident report ${created.id} logged for ${created.batchId}`);
      return created;
    },
    [state.incidents.length, showToast]
  );

  const toggleCapaStatus = useCallback(
    (capaId: string) => {
      setState((prev) => ({
        ...prev,
        capas: prev.capas.map((c) => {
          if (c.id !== capaId) return c;
          const next: CapaItem['status'] =
            c.status === 'In Progress'
              ? 'Verified'
              : c.status === 'Verified'
              ? 'Completed'
              : 'In Progress';
          return { ...c, status: next };
        }),
      }));
      showToast(`Updated ${capaId} remediation status`);
    },
    [showToast]
  );

  const updateSettings = useCallback(
    (settings: TraceSureSettings) => {
      setState((prev) => ({ ...prev, settings }));
      showToast('Compliance & facility settings saved');
    },
    [showToast]
  );

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(WORKSPACE_STORAGE_KEY);
    setState(getDefaultWorkspace());
    setSelectedInspectionId('INS-401');
    setSelectedRecallId('RC-2026-09');
    setSelectedTraceBatch('RM-2026-002');
    showToast('Demo dataset restored to original FreshHarvest Foods records');
  }, [showToast]);

  return (
    <TraceSureContext.Provider
      value={{
        ...state,
        currentUser,
        authView,
        setAuthView,
        signIn,
        signUp,
        enterDemoMode,
        signOut,
        activeScreen,
        dateRange,
        setDateRange,
        globalSearch,
        setGlobalSearch,
        selectedTraceBatch,
        setSelectedTraceBatch,
        selectedInspectionId,
        setSelectedInspectionId,
        selectedRecallId,
        setSelectedRecallId,
        alerts: INITIAL_ALERTS,
        toastMessage,
        showToast,
        dismissToast,
        settingsOpen,
        setSettingsOpen,
        helpOpen,
        setHelpOpen,
        navigateTo,
        addSupplier,
        addProductionOrder,
        saveInspectionTest,
        updateInspectionResult,
        adjustInventoryStock,
        createShipment,
        createRecall,
        advanceRecallStage,
        submitIncident,
        toggleCapaStatus,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </TraceSureContext.Provider>
  );
};

export function useTraceSure(): TraceSureContextValue {
  const ctx = useContext(TraceSureContext);
  if (!ctx) {
    throw new Error('useTraceSure must be used inside TraceSureProvider');
  }
  return ctx;
}
