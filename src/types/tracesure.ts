export type ScreenId =
  | 'dashboard'
  | 'suppliers'
  | 'production'
  | 'traceability'
  | 'quality'
  | 'inventory'
  | 'recalls'
  | 'reports';

export type AuthView = 'signin' | 'signup';

export type OrganizationType =
  | 'Food Manufacturer'
  | 'Food Processor'
  | 'Supplier'
  | 'Distributor'
  | 'Food Retailer'
  | 'Other';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  companyName: string;
  phone: string;
  orgType: OrganizationType;
  roleTitle: string;
  mode: 'demo' | 'prototype';
}

export interface RegisteredPrototypeAccount {
  id: string;
  fullName: string;
  email: string;
  companyName: string;
  phone: string;
  orgType: OrganizationType;
  passwordHash: string;
  createdAt: string;
}

export type DateRangeOption = '30d' | '7d' | '90d' | 'ytd';

export interface SupplierDelivery {
  lot: string;
  item: string;
  status: 'Passed' | 'Expiring' | 'Quarantined' | 'Hold';
}

export interface Supplier {
  id: string;
  name: string;
  city: string;
  regionLabel: string;
  contactName: string;
  phone: string;
  materials: string;
  status: 'Verified' | 'Under Review' | 'Probation';
  rating: string;
  qaRate: string;
  fssaiReg?: string;
  certifications: string[];
  deliveries: SupplierDelivery[];
}

export interface RawMaterialSpec {
  id: string;
  name: string;
  supplierName: string;
  category: string;
  unit: string;
  status: 'Active' | 'QA Review' | 'Restricted';
}

export interface RawMaterialLot {
  id: string;
  material: string;
  supplier: string;
  receivedDate: string;
  quantity: string;
  expiryDate: string;
  inspectionStatus: 'Passed' | 'Quarantined' | 'Pending QA';
}

export interface ProductionInputLot {
  lot: string;
  desc: string;
}

export interface ProductionOrder {
  id: string;
  product: string;
  facility: string;
  operator: string;
  plannedQty: string;
  actualQty: string;
  startDate: string;
  completionDate: string;
  expiryDate: string;
  status: 'Completed' | 'In Progress' | 'On Hold' | 'Planned';
  progressPct: number;
  batchId: string;
  yieldPct: string;
  inputs: ProductionInputLot[];
}

export interface QualityInspection {
  id: string;
  batchId: string;
  product: string;
  type: 'Final Release' | 'Inbound QA';
  date: string;
  inspector: string;
  result: 'Passed' | 'Quarantined' | 'Pending' | 'Failed';
  temp: string;
  ph: string;
  appearance: string;
  contamination: string;
  remarks: string;
  coaFilename: string;
  coaSize: string;
}

export interface InspectionHistoryEntry {
  id: string;
  title: string;
  meta: string;
  status: 'Passed' | 'Quarantined' | 'Pending' | 'Failed';
}

export interface InventoryItem {
  id: string;
  product: string;
  batchId: string;
  category: string;
  quantityDisplay: string;
  quantityNum: number;
  unit: string;
  warehouse: 'Hyderabad' | 'Bengaluru' | 'Vijayawada' | 'Chennai';
  warehouseLabel: string;
  expiryStatus: string;
  statusType: 'ok' | 'warning' | 'error';
  stockState: 'Available' | 'Reserved' | 'Near Expiry' | 'Expired';
}

export interface StockMovement {
  id: string;
  title: string;
  meta: string;
  badge: string;
  badgeType: 'neutral' | 'success' | 'warning' | 'error';
}

export interface Shipment {
  id: string;
  batchId: string;
  distributor: string;
  quantity: string;
  route: string;
  dispatchDate: string;
  status: 'Delivered' | 'In Transit' | 'Preparing' | 'Delayed' | 'Dispatched';
}

export interface RecallDistributor {
  name: string;
  details: string;
  status: string;
  statusType: 'warning' | 'success';
}

export interface RecallCase {
  id: string;
  batchId: string;
  title: string;
  product: string;
  facility: string;
  severity: 'Critical' | 'High' | 'Moderate';
  createdDate: string;
  status: 'Active' | 'Investigating' | 'Resolved';
  recoveryText: string;
  currentStage: number; // 1 to 5
  affectedChain: string;
  distributors: RecallDistributor[];
}

export interface IncidentReport {
  id: string;
  batchId: string;
  type: string;
  description: string;
  reportedAt: string;
  status: 'Open Triage' | 'Escalated';
}

export interface CapaItem {
  id: string;
  action: string;
  owner: string;
  dueDate: string;
  status: 'In Progress' | 'Verified' | 'Completed';
}

export interface ComplianceReport {
  id: string;
  name: string;
  category: 'Traceability' | 'Suppliers' | 'Inventory' | 'Quality' | 'Recalls';
  generatedDate: string;
  status: 'Ready' | 'Action Needed' | 'Live Update';
  format: 'PDF' | 'CSV';
}

export type GenealogyNodeKey =
  | 'supplier'
  | 'raw'
  | 'production'
  | 'finished'
  | 'warehouse'
  | 'distributor';

export interface GenealogyNodeDetail {
  stage: string;
  title: string;
  sub: string;
  badge: string;
  badgeType: 'success' | 'error' | 'warning';
  product: string;
  qty: string;
  location: string;
  date: string;
  remarks: string;
  alertState: 'verified' | 'error' | 'warning';
}

export interface GenealogyRecord {
  id: string;
  defaultDirection: 'forward' | 'backward';
  sourceSupplier: string;
  affectedSummary: string;
  affectedTone: 'error' | 'success' | 'warning';
  totalVolume: string;
  traceTime: string;
  nodes: Record<GenealogyNodeKey, GenealogyNodeDetail>;
  siblingBranch: {
    rawLot: string;
    rawDesc: string;
    finishedBatch: string;
    finishedDesc: string;
    warehouse: string;
    warehouseDesc: string;
    distributor: string;
    distributorDesc: string;
  };
}

export interface AppAlert {
  id: string;
  title: string;
  subtitle: string;
  severity: 'error' | 'warning';
  targetScreen: ScreenId;
  targetId?: string;
}

export interface TraceSureSettings {
  coldChainThresholdC: number;
  mockRecallSlaMin: number;
  defaultHub: string;
  autoHoldOnExcursion: boolean;
}
