
import React, { useState } from 'react';
import { BaseID, RoomStatus, Contract, ContractStatus } from '../types';
import { useStorage } from '../hooks/useStorage';
import { Plus, Search, Calendar, LogOut, Trash2, History, FileCheck } from 'lucide-react';
import IconButton from './IconButton';

interface ContractsProps {
  baseId: BaseID;
  storage: ReturnType<typeof useStorage>;
}

const Contracts: React.FC<ContractsProps> = ({ baseId, storage }) => {
  const { data, setContracts, setRooms } = storage;
  const [showAddModal, setShowAddModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState<ContractStatus>(ContractStatus.ACTIVE);

  const baseContracts = data.contracts.filter(c => c.baseId === baseId);
  const filteredContracts = baseContracts.filter(c => c.status === statusFilter);
  const vacantRooms = data.rooms.filter(r => r.baseId === baseId && r.status === RoomStatus.VACANT);
  const allTenants = data.tenants.filter(t => t.baseId === baseId);

  const createContract = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const roomId = formData.get('roomId') as string;
    const tenantId = formData.get('tenantId') as string;
    
    const newContract: Contract = {
      id: `c-${Date.now()}`,
      baseId,
      roomId,
      tenantId,
      price: Number(formData.get('price')),
      deposit: Number(formData.get('deposit')),
      occupants: Number(formData.get('occupants')),
      startDate: formData.get('startDate') as string,
      status: ContractStatus.ACTIVE
    };

    setContracts(prev => [...prev, newContract]);
    setRooms(prev => prev.map(r => r.id === roomId ? { ...r, status: RoomStatus.OCCUPIED } : r));
    setShowAddModal(false);
  };

  const terminateContractInternal = (id: string) => {
    console.group(`[TERMINATE_CONTRACT_EXEC] ID: ${id}`);
    
    // Get latest data from state to find roomId
    const contract = data.contracts.find(c => c.id === id);
    if (!contract) {
      console.error("Contract not found in state");
      console.groupEnd();
      return;
    }

    if (confirm('XÁC NHẬN KẾT THÚC HỢP ĐỒNG: Khách sẽ dời đi và phòng sẽ được đưa về trạng thái TRỐNG. Bạn đồng ý?')) {
      console.log("User confirmed termination");
      const roomId = contract.roomId;
      const today = new Date().toISOString().slice(0, 10);

      // 1. Update contract status using functional update
      setContracts(prev => {
        const next = prev.map(c => c.id === id ? { ...c, status: ContractStatus.TERMINATED, endDate: today } : c);
        console.log("Contract status updated to TERMINATED");
        return next;
      });

      // 2. Free up the room using functional update
      setRooms(prev => {
        const next = prev.map(r => r.id === roomId ? { ...r, status: RoomStatus.VACANT } : r);
        console.log("Room status updated to VACANT");
        return next;
      });

      alert('Đã kết thúc hợp đồng và giải phóng phòng thành công!');
    } else {
      console.log("User cancelled termination");
    }
    console.groupEnd();
  };

  const deleteContractRecordInternal = (id: string) => {
    console.group(`[DELETE_CONTRACT_EXEC] ID: ${id}`);
    if (confirm('Bạn muốn xóa vĩnh viễn bản ghi hợp đồng này khỏi lịch sử?')) {
      setContracts(prev => {
        const next = prev.filter(c => c.id !== id);
        console.log("Contract record deleted", { before: prev.length, after: next.length });
        return next;
      });
    }
    console.groupEnd();
  };

  const handleTerminateWrapper = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    console.log("[TERMINATE] click wrapper start", { id });
    try {
      terminateContractInternal(id);
    } catch (err) {
      console.error("[TERMINATE] wrapper error", err);
    }
    console.log("[TERMINATE] click wrapper end");
  };

  const handleDeleteWrapper = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    console.log("[DELETE_CONTRACT] click wrapper start", { id });
    try {
      deleteContractRecordInternal(id);
    } catch (err) {
      console.error("[DELETE_CONTRACT] wrapper error", err);
    }
    console.log("[DELETE_CONTRACT] click wrapper end");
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
          className="bg-blue-600 text-white px-6 py-3 rounded-2xl hover:bg-blue-700 shadow-lg shadow-blue-500/20 font-bold flex items-center justify-center space-x-2"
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
                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-wider">Phòng / Khách</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-wider">Thỏa thuận</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-wider">Số người</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-wider">Thời hạn</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Hành động</th>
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
                          <p className="text-xs text-slate-400">{tenant?.phone}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <p className="font-bold text-slate-700">{c.price.toLocaleString()}đ</p>
                      <p className="text-[10px] text-slate-400 uppercase font-black">Cọc: {c.deposit.toLocaleString()}đ</p>
                    </td>
                    <td className="px-8 py-6 font-bold text-slate-600">
                      {c.occupants} người
                    </td>
                    <td className="px-8 py-6">
                      <div className="space-y-1">
                        <div className="flex items-center text-slate-500 text-xs">
                          <Calendar size={12} className="mr-2" />
                          Bắt đầu: {c.startDate}
                        </div>
                        {c.endDate && (
                          <div className="flex items-center text-red-400 text-xs font-bold">
                            <Calendar size={12} className="mr-2" />
                            Kết thúc: {c.endDate}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        {c.status === ContractStatus.ACTIVE ? (
                          <button 
                            type="button"
                            onClick={(e) => handleTerminateWrapper(e, c.id)}
                            className="bg-red-50 text-red-600 px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-red-100 transition-all flex items-center space-x-2 relative z-50 pointer-events-auto"
                          >
                            <LogOut size={14} className="pointer-events-none" />
                            <span>Trả phòng</span>
                          </button>
                        ) : (
                          <IconButton 
                            icon={Trash2}
                            onClick={(e) => handleDeleteWrapper(e, c.id)}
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

      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-[32px] p-8 animate-in zoom-in-95 duration-200 shadow-2xl">
            <h3 className="text-2xl font-bold text-slate-900 mb-6">Ký hợp đồng mới</h3>
            <form onSubmit={createContract} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Phòng trống</label>
                  <select name="roomId" required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500">
                    <option value="">-- Chọn phòng --</option>
                    {vacantRooms.map(r => <option key={r.id} value={r.id}>Phòng {r.code} ({r.price.toLocaleString()}đ)</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Khách thuê</label>
                  <select name="tenantId" required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500">
                    <option value="">-- Chọn khách --</option>
                    {allTenants.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Giá thỏa thuận</label>
                  <input name="price" type="number" required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500" placeholder="0" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Tiền cọc</label>
                  <input name="deposit" type="number" required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500" placeholder="0" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Số người ở</label>
                  <input name="occupants" type="number" required defaultValue={1} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Ngày bắt đầu</label>
                  <input name="startDate" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500" />
                </div>
              </div>
              <div className="flex space-x-3 pt-6">
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-4 text-slate-500 font-bold hover:bg-slate-50 rounded-2xl transition-all">Hủy</button>
                <button type="submit" className="flex-1 py-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition-all">Lập hợp đồng</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Contracts;
