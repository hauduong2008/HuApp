
import { AppState, BaseID, RoomStatus, ContractStatus } from './types';

export const BASE_PASSWORDS: Record<BaseID, string> = {
  A: '123456',
  B: '654321',
  C: '999999'
};

export const BASE_NAMES: Record<BaseID, string> = {
  A: 'D-Apartment Nguyễn Hữu Thọ',
  B: 'D-Apartment K17',
  C: 'Mzone 107'
};

export const MOCK_DATA: AppState = {
  rooms: [
    { id: 'r1', baseId: 'A', code: '101', floor: 1, price: 3500000, status: RoomStatus.OCCUPIED, readings: [] },
    { id: 'r2', baseId: 'A', code: '102', floor: 1, price: 3500000, status: RoomStatus.VACANT, readings: [] },
    { id: 'r3', baseId: 'B', code: 'B201', floor: 2, price: 4000000, status: RoomStatus.VACANT, readings: [] },
  ],
  tenants: [
    { id: 't1', baseId: 'A', name: 'Nguyễn Văn A', phone: '0901234567', idCard: '0123456789', plateNumber: '29A-123.45', notes: 'Khách hiền lành', isReported: true },
  ],
  contracts: [
    { id: 'c1', baseId: 'A', roomId: 'r1', tenantId: 't1', price: 3500000, deposit: 3500000, occupants: 2, startDate: '2024-01-01', durationMonths: 12, status: ContractStatus.ACTIVE },
  ],
  invoices: [],
  maintenance: [],
  settings: {
    A: { electricityPrice: 4000, waterPricePerPerson: 100000, servicePricePerPerson: 50000, bankName: 'Vietcombank', bankAccount: '123456789', bankOwner: 'CHỦ NHÀ A' },
    B: { electricityPrice: 3800, waterPricePerPerson: 80000, servicePricePerPerson: 40000, bankName: 'Techcombank', bankAccount: '987654321', bankOwner: 'CHỦ NHÀ B' },
    C: { electricityPrice: 3500, waterPricePerPerson: 70000, servicePricePerPerson: 30000, bankName: 'MBBank', bankAccount: '000111222', bankOwner: 'CHỦ NHÀ C' },
  }
};
