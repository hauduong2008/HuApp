
import React, { useState } from 'react';
import { BaseID, RoomStatus, Contract, ContractStatus } from '../types';
import { useStorage } from '../hooks/useStorage';
import { Plus, Search, Calendar, LogOut, Trash2, History, FileCheck, Clock } from 'lucide-react';
import IconButton from './IconButton';
import ConfirmDialog from './ConfirmDialog';

interface ContractsProps {
  baseId: BaseID;
  storage: ReturnType<typeof useStorage>;
}

const Contracts: React.FC<ContractsProps> = ({ baseId, storage }) => {
  const { data, setContracts, setRooms } = storage;
  const [showAddModal, setShowAddModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState<ContractStatus>(ContractStatus.ACTIVE);
  const [confirmState, setConfirmState] = useState<{ 
    isOpen: boolean; 
    type: 'TERMINATE' | 'DELETE'; 
    id: string; 
    title: string;
    message: string;
  } | null>(null);

  const baseContracts = data.contracts.filter(c => c.baseId === baseId);
  const filteredContracts = baseContracts.filter(c => c.status === statusFilter);
  const vacantRooms = data.rooms.filter(r => r.baseId === baseId && (r.status === RoomStatus.VACANT || r.status === RoomStatus.MAINTENANCE));
  const allTenants = data.tenants.filter(t => t.baseId === baseId);

  const executeConfirmAction = () => {
    if (!confirmState) return;
    const { type, id } = confirmState;

    if (type === 'TERMINATE') {
      const contract = data.contracts.find(c => c.id === id);
      if (contract) {
        const roomId = contract.roomId;
        const today = new Date().toISOString().slice(0, 10);
        setContracts(prev => prev.map(c => c.id === id ? { ...c, status: ContractStatus.TERMINATED, endDate: today } : c));
        setRooms(prev => prev.map(r => r.id === roomId ? { ...r, status: RoomStatus.VACANT } : r));
      }
    } else {
      setContracts(prev => prev.filter(c => c.id !== id));
    }
    setConfirmState(null);
  };

  const handleTerminateClick = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    setConfirmState({
      isOpen: true,
      type: 'TERMINATE',
      id,
      title: 'Kết thúc hợp đồng',
      message: 'Khách sẽ dời đi và phòng sẽ được đưa về trạng thái TRỐNG. Bạn đồng ý?'
    });
  };

  const handleDeleteClick = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    setConfirmState({
      isOpen: true,
      type: 'DELETE',
      id,
      title: 'Xóa bản ghi hợp đồng',
      message: 'Hành động này sẽ xóa vĩnh viễn hợp đồng khỏi lịch sử. Bạn chắc chắn?'
    });
  };

  const calculateEndDate = (startDateStr: string, months: number) => {
    const date = new Date(startDateStr);
    date.setMonth(date.getMonth() + months);
    return date.toISOString().slice(0, 10);
  };

  const createContract = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const roomId = formData.get('roomId') as string;
    const tenantId = formData.get('tenantId') as string;
    const startDate = formData.get('startDate') as string;
    const durationMonths = Number(formData.get('durationMonths'));
    
    const newContract: Contract = {
      id: `c-${Date.now()}`,
      baseId,
      roomId,
      tenantId,
      price: Number(formData.get('price')),
      deposit: Number(formData.get('deposit')),
      occupants: Number(formData.get('occupants')),
      startDate,
      durationMonths,
      endDate: calculateEndDate(startDate, durationMonths),
      status: ContractStatus.ACTIVE
    };

    setContracts(prev => [...prev, newContract]);
    setRooms(prev => prev.map(r => r.id === roomId ? { ...r, status: RoomStatus.OCCUPIED } : r));
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-2 bg-white p-1 rounded-2xl border border-slate-200 shadow-sm w-fit">
          <button
            type="button"
            onClick={() => setStatusFilter(ContractStatus.ACTIVE)}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center space-x-2 ${
              statusFilter === ContractStatus.ACTIVE ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            <FileCheck size={16} />
            <span>Đang hiệu lực</span>
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter(ContractStatus.TERMINATED)}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center space-x-2 ${
              statusFilter === ContractStatus.TERMINATED ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            <History size={16} />
            <span>Đã kết thúc</span>
          </button>
        </div>

        <button 
          type="button"
          onClick={() => setShowAddModal(true)}
          className="bg-blue-600 text-white px-6 py-3 rounded-2xl hover:bg-blue-700 shadow-lg shadow-blue-500/20 font-bold flex items-center justify-center space-x-2 transition-all active:scale-95"
        >
          <Plus size={20} />
          <span>Ký hợp đồng mới</span>
        </button>
      </div>

      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Phòng / Khách</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Thỏa thuận</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Thời hạn</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Số người</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredContracts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-8 py-20 text-center text-slate-400 italic">Không tìm thấy hợp đồng nào</td>
                </tr>
              ) : filteredContracts.map(c => {
                const room = data.rooms.find(r => r.id === c.roomId);
                const tenant = data.tenants.find(t => t.id === c.tenantId);
                return (
                  <tr key={c.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-8 py-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 font-black text-sm">
                          {room?.code || '??'}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800">{tenant?.name || 'Ẩn danh'}</p>
                          <p className="text-xs text-slate-400 font-medium">{tenant?.phone}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <p className="font-bold text-slate-700">{c.price.toLocaleString()}đ</p>
                      <p className="text-[10px] text-slate-400 uppercase font-black">Cọc: {c.deposit.toLocaleString()}đ</p>
                    </td>
                    <td className="px-8 py-6">
                      <div className="space-y-1">
                        <div className="flex items-center text-slate-600 text-xs font-bold">
                          <Clock size={12} className="mr-2 text-slate-400" />
                          Hạn: {c.durationMonths} tháng
                        </div>
                        <div className="flex items-center text-slate-400 text-[10px] font-medium">
                          {c.startDate} → {c.endDate}
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6 font-bold text-slate-600">
                      {c.occupants} người
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        {c.status === ContractStatus.ACTIVE ? (
                          <button 
                            type="button"
                            onClick={(e) => handleTerminateClick(e, c.id)}
                            className="bg-red-50 text-red-600 px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-red-600 hover:text-white transition-all flex items-center space-x-2"
                          >
                            <LogOut size={14} />
                            <span>Trả phòng</span>
                          </button>
                        ) : (
                          <IconButton 
                            icon={Trash2}
                            onClick={(e) => handleDeleteClick(e, c.id)}
                            title="Xóa bản ghi"
                            danger
                          />
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog 
        isOpen={!!confirmState?.isOpen}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        onConfirm={executeConfirmAction}
        onCancel={() => setConfirmState(null)}
      />

      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-[32px] p-8 animate-in zoom-in-95 duration-200 shadow-2xl overflow-y-auto max-h-[90vh] custom-scrollbar">
            <h3 className="text-2xl font-bold text-slate-900 mb-6">Ký hợp đồng mới</h3>
            <form onSubmit={createContract} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Phòng trống</label>
                  <select name="roomId" required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500 font-bold">
                    <option value="">-- Chọn phòng --</option>
                    {vacantRooms.map(r => <option key={r.id} value={r.id}>Phòng {r.code} ({r.price.toLocaleString()}đ)</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Khách thuê</label>
                  <select name="tenantId" required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500 font-bold">
                    <option value="">-- Chọn khách --</option>
                    {allTenants.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Giá thỏa thuận (VND)</label>
                  <input name="price" type="number" required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500 font-bold" placeholder="0" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Tiền cọc (VND)</label>
                  <input name="deposit" type="number" required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500 font-bold" placeholder="0" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Số tháng hợp đồng</label>
                  <input name="durationMonths" type="number" required defaultValue={12} min={1} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500 font-bold" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Số người ở</label>
                  <input name="occupants" type="number" required defaultValue={1} min={1} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500 font-bold" />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">Ngày bắt đầu</label>
                <input name="startDate" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500 font-bold" />
              </div>
              
              <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 mt-4">
                <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">Gợi ý</p>
                <p className="text-xs text-blue-500 font-medium italic">Ngày kết thúc sẽ được hệ thống tự động tính toán dựa trên số tháng thuê.</p>
              </div>

              <div className="flex space-x-3 pt-6">
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-4 text-slate-500 font-bold hover:bg-slate-50 rounded-2xl transition-all">Hủy</button>
                <button type="submit" className="flex-1 py-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 shadow-xl shadow-blue-500/20 transition-all uppercase text-xs tracking-widest">Lập hợp đồng</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Contracts;
