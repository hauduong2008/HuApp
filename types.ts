
export type BaseID = 'A' | 'B' | 'C';

export interface BaseSettings {
  electricityPrice: number;
  waterPricePerPerson: number;
  servicePricePerPerson: number;
  bankName: string;
  bankAccount: string;
  bankOwner: string;
}

export enum RoomStatus {
  VACANT = 'VACANT',
  OCCUPIED = 'OCCUPIED',
  MAINTENANCE = 'MAINTENANCE'
}

export interface ElectricityReading {
  month: string; // YYYY-MM
  start: number;
  end: number;
}

export interface Room {
  id: string;
  baseId: BaseID;
  code: string;
  floor: number;
  price: number;
  status: RoomStatus;
  readings: ElectricityReading[];
  notes?: string;
}

export interface Tenant {
  id: string;
  baseId: BaseID;
  name: string;
  phone: string;
  idCard: string;
  plateNumber: string;
  notes: string;
  isReported: boolean;
}

export enum ContractStatus {
  ACTIVE = 'ACTIVE',
  TERMINATED = 'TERMINATED'
}

export interface Contract {
  id: string;
  baseId: BaseID;
  roomId: string;
  tenantId: string;
  price: number;
  deposit: number;
  occupants: number;
  startDate: string;
  durationMonths: number;
  endDate?: string;
  status: ContractStatus;
}

export enum InvoiceStatus {
  PENDING = 'PENDING',
  PARTIAL = 'PARTIAL',
  PAID = 'PAID'
}

export interface Invoice {
  id: string;
  baseId: BaseID;
  contractId: string;
  month: string; // YYYY-MM
  roomPrice: number;
  electricityPrice: number;
  waterPrice: number;
  servicePrice: number;
  total: number;
  amountPaid: number;
  status: InvoiceStatus;
}

export enum MaintenanceStatus {
  NEW = 'NEW',
  PROCESSING = 'PROCESSING',
  DONE = 'DONE'
}

export interface MaintenanceTicket {
  id: string;
  baseId: BaseID;
  description: string;
  cost: number;
  status: MaintenanceStatus;
  createdAt: string;
}

export interface AppState {
  rooms: Room[];
  tenants: Tenant[];
  contracts: Contract[];
  invoices: Invoice[];
  maintenance: MaintenanceTicket[];
  settings: Record<BaseID, BaseSettings>;
}
