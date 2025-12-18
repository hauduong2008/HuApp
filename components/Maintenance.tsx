
import React, { useState } from 'react';
import { BaseID, MaintenanceTicket, MaintenanceStatus } from '../types';
import { useStorage } from '../hooks/useStorage';
import { Plus, CheckCircle2, DollarSign, Trash2 } from 'lucide-react';
import IconButton from './IconButton';
import ConfirmDialog from './ConfirmDialog';

interface MaintenanceProps {
  baseId: BaseID;
  storage: ReturnType<typeof useStorage>;
}

const Maintenance: React.FC<MaintenanceProps> = ({ baseId, storage }) => {
  const { data, setMaintenance } = storage;
  const [showAddModal, setShowAddModal] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<{ isOpen: boolean; ticketId: string } | null>(null);

  const baseTickets = data.maintenance
    .filter(m => m.baseId === baseId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const addTicket = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newTicket: MaintenanceTicket = {
      id: `m-${Date.now()}`,
      baseId,
      description: formData.get('description') as string,
      cost: Number(formData.get('cost')),
      status: MaintenanceStatus.NEW,
      createdAt: new Date().toISOString()
    };
    setMaintenance(prev => [...prev, newTicket]);
    setShowAddModal(false);
  };

  const updateStatus = (id: string, status: MaintenanceStatus) => {
    setMaintenance(prev => prev.map(m => m.id === id ? { ...m, status } : m));
  };

  const executeDeleteTicket = () => {
    if (!confirmDelete) return;
    setMaintenance(prev => prev.filter(m => m.id !== confirmDelete.ticketId));
    setConfirmDelete(null);
  };

  const handleDeleteClick = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    setConfirmDelete({ isOpen: true, ticketId: id });
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center">
        <h3 className="text-slate-500 font-bold uppercase tracking-widest text-xs">Yêu cầu bảo trì ({baseTickets.length})</h3>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-slate-900 text-white px-6 py-3 rounded-2xl hover:bg-slate-800 shadow-lg shadow-slate-900/10 font-bold flex items-center space-x-2"
        >
          <Plus size={20} />
          <span>Tạo yêu cầu</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {baseTickets.length === 0 ? (
          <div className="md:col-span-2 py-20 text-center text-slate-400 italic bg-white rounded-[32px] border border-slate-100">
            Mọi thứ đều đang hoạt động tốt!
          </div>
        ) : baseTickets.map(ticket => (
          <div key={ticket.id} className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between group">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${
                  ticket.status === MaintenanceStatus.DONE ? 'bg-emerald-50 text-emerald-600' :
                  ticket.status === MaintenanceStatus.PROCESSING ? 'bg-orange-50 text-orange-600' : 'bg-red-50 text-red-600'
                }`}>
                  {ticket.status === MaintenanceStatus.DONE ? 'Đã hoàn thành' : ticket.status === MaintenanceStatus.PROCESSING ? 'Đang xử lý' : 'Mới tiếp nhận'}
                </span>
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] text-slate-400 font-bold">{new Date(ticket.createdAt).toLocaleDateString('vi-VN')}</span>
                  <IconButton 
                    icon={Trash2}
                    onClick={(e) => handleDeleteClick(e, ticket.id)}
                    title="Xóa phiếu bảo trì"
                    danger
                    size={14}
                  />
                </div>
              </div>
              <p className="text-slate-800 font-medium text-lg leading-relaxed mb-4">{ticket.description}</p>
            </div>
            
            <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
              <div className="flex items-center text-slate-900 font-bold">
                <DollarSign size={16} className="text-slate-400 mr-1" />
                {ticket.cost.toLocaleString()}đ
              </div>
              <div className="flex items-center space-x-2">
                {ticket.status !== MaintenanceStatus.DONE && (
                  <>
                    {ticket.status === MaintenanceStatus.NEW && (
                      <button 
                        onClick={() => updateStatus(ticket.id, MaintenanceStatus.PROCESSING)}
                        className="px-4 py-2 bg-orange-50 text-orange-600 rounded-xl text-xs font-bold hover:bg-orange-100 transition-all"
                      >
                        Bắt đầu sửa
                      </button>
                    )}
                    <button 
                      onClick={() => updateStatus(ticket.id, MaintenanceStatus.DONE)}
                      className="px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl text-xs font-bold hover:bg-emerald-100 transition-all"
                    >
                      Xong
                    </button>
                  </>
                )}
                {ticket.status === MaintenanceStatus.DONE && (
                  <div className="text-emerald-500">
                    <CheckCircle2 size={24} />
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog 
        isOpen={!!confirmDelete?.isOpen}
        title="Xóa phiếu bảo trì"
        message="Hành động này không thể hoàn tác. Bạn chắc chắn?"
        onConfirm={executeDeleteTicket}
        onCancel={() => setConfirmDelete(null)}
      />

      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-[32px] p-8 animate-in zoom-in-95 duration-200 shadow-2xl">
            <h3 className="text-2xl font-bold text-slate-900 mb-6">Yêu cầu bảo trì mới</h3>
            <form onSubmit={addTicket} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">Nội dung hư hỏng</label>
                <textarea name="description" required rows={3} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500 resize-none" placeholder="VD: Hỏng vòi sen phòng 101..."></textarea>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">Chi phí dự kiến (VND)</label>
                <input name="cost" type="number" required defaultValue={0} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500" />
              </div>
              <div className="flex space-x-3 pt-6">
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-4 text-slate-500 font-bold hover:bg-slate-50 rounded-2xl transition-all">Hủy</button>
                <button type="submit" className="flex-1 py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition-all">Gửi yêu cầu</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Maintenance;
