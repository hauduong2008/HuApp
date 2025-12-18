
import React, { useState } from 'react';
import { BaseID, Tenant, ContractStatus } from '../types';
import { useStorage } from '../hooks/useStorage';
import { Plus, Search, User, Phone, IdCard, CarFront, CheckCircle2, XCircle, Trash2, StickyNote, Pencil } from 'lucide-react';
import IconButton from './IconButton';
import ConfirmDialog from './ConfirmDialog';

interface TenantsProps {
  baseId: BaseID;
  storage: ReturnType<typeof useStorage>;
}

const Tenants: React.FC<TenantsProps> = ({ baseId, storage }) => {
  const { data, setTenants, refreshData } = storage;
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{ isOpen: boolean; tenantId: string; tenantName: string } | null>(null);

  const baseTenants = data.tenants.filter(t => t.baseId === baseId);
  const filteredTenants = baseTenants.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    t.phone.includes(searchTerm)
  );

  const executeDeleteTenant = () => {
    if (!confirmDelete) return;
    const { tenantId } = confirmDelete;
    setTenants(prev => prev.filter(t => t.id !== tenantId));
    setConfirmDelete(null);
  };

  const handleDeleteClick = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    const tenant = data.tenants.find(t => t.id === id);
    if (!tenant) {
      refreshData();
      return;
    }

    const hasActiveContract = data.contracts.some(c => c.tenantId === id && c.status === ContractStatus.ACTIVE);
    if (hasActiveContract) {
      alert('Không thể xóa khách này vì họ đang có hợp đồng thuê nhà hoạt động! Hãy kết thúc hợp đồng trước.');
      return;
    }

    setConfirmDelete({ isOpen: true, tenantId: id, tenantName: tenant.name });
  };

  const handleEditClick = (tenant: Tenant) => {
    setEditingTenant(tenant);
  };

  const saveTenant = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const tenantData = {
      name: formData.get('name') as string,
      phone: formData.get('phone') as string,
      idCard: formData.get('idCard') as string,
      plateNumber: formData.get('plateNumber') as string,
      notes: formData.get('notes') as string,
    };

    if (editingTenant) {
      setTenants(prev => prev.map(t => t.id === editingTenant.id ? { ...t, ...tenantData } : t));
      setEditingTenant(null);
    } else {
      const newTenant: Tenant = {
        id: `t-${Date.now()}`,
        baseId,
        ...tenantData,
        isReported: false
      };
      setTenants(prev => [...prev, newTenant]);
      setShowAddModal(false);
    }
  };

  const toggleReported = (id: string) => {
    setTenants(prev => prev.map(t => t.id === id ? { ...t, isReported: !t.isReported } : t));
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Tìm theo tên, SĐT..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl w-full md:w-80 focus:border-blue-500 outline-none transition-all shadow-sm"
          />
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-blue-600 text-white px-6 py-3 rounded-2xl hover:bg-blue-700 shadow-lg shadow-blue-500/20 font-bold flex items-center space-x-2"
        >
          <Plus size={20} />
          <span>Khai báo khách</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTenants.map(tenant => (
          <div key={tenant.id} className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden group hover:border-blue-200 transition-all flex flex-col">
            <div className="p-6 space-y-4 flex-1">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-500 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                  <User size={24} />
                </div>
                <div className="flex items-center space-x-1">
                  <button 
                    type="button"
                    onClick={() => toggleReported(tenant.id)}
                    className={`px-3 py-1 mr-2 rounded-full text-[10px] font-black uppercase flex items-center space-x-1 transition-all ${
                      tenant.isReported ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100' : 'bg-red-50 text-red-600 hover:bg-red-100'
                    }`}
                  >
                    {tenant.isReported ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                    <span>{tenant.isReported ? 'Đã báo' : 'Chưa báo'}</span>
                  </button>
                  <IconButton 
                    icon={Pencil}
                    onClick={() => handleEditClick(tenant)}
                    title="Sửa thông tin"
                    size={14}
                  />
                  <IconButton 
                    icon={Trash2}
                    onClick={(e) => handleDeleteClick(e, tenant.id)}
                    title="Xoá khách"
                    danger
                    size={14}
                  />
                </div>
              </div>

              <div>
                <h3 className="text-xl font-bold text-slate-900">{tenant.name}</h3>
                <div className="flex items-center text-slate-500 text-sm mt-1 font-medium">
                  <Phone size={14} className="mr-2 text-slate-400" />
                  {tenant.phone}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 py-4 border-t border-slate-50">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">CCCD</p>
                  <p className="text-xs font-bold text-slate-700 flex items-center truncate">
                    <IdCard size={12} className="mr-1 flex-shrink-0 text-slate-400" />
                    {tenant.idCard}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Biển số</p>
                  <p className="text-xs font-bold text-slate-700 flex items-center truncate">
                    <CarFront size={12} className="mr-1 flex-shrink-0 text-slate-400" />
                    {tenant.plateNumber}
                  </p>
                </div>
              </div>

              {tenant.notes && (
                <div className="bg-slate-50/80 p-3 rounded-xl border border-slate-100 flex items-start space-x-2">
                  <StickyNote size={14} className="text-slate-400 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-slate-500 italic line-clamp-3 leading-relaxed">
                    {tenant.notes}
                  </p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog 
        isOpen={!!confirmDelete?.isOpen}
        title="Xác nhận xóa khách thuê"
        message={`Bạn đang chuẩn bị xóa thông tin của khách: ${confirmDelete?.tenantName}. Hành động này không thể hoàn tác. Bạn chắc chắn?`}
        onConfirm={executeDeleteTenant}
        onCancel={() => setConfirmDelete(null)}
      />

      {(showAddModal || editingTenant) && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-[32px] p-8 animate-in zoom-in-95 duration-200 shadow-2xl overflow-y-auto max-h-[90vh] custom-scrollbar">
            <h3 className="text-2xl font-bold text-slate-900 mb-6">{editingTenant ? 'Sửa thông tin khách' : 'Thêm khách thuê'}</h3>
            <form onSubmit={saveTenant} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">Họ và tên</label>
                <input name="name" required defaultValue={editingTenant?.name} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500" placeholder="Nguyễn Văn A" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Số điện thoại</label>
                  <input name="phone" required defaultValue={editingTenant?.phone} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500" placeholder="090..." />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">CCCD</label>
                  <input name="idCard" required defaultValue={editingTenant?.idCard} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500" placeholder="..." />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">Biển số xe</label>
                <input name="plateNumber" defaultValue={editingTenant?.plateNumber} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500" placeholder="29A-..." />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">Ghi chú</label>
                <textarea name="notes" rows={2} defaultValue={editingTenant?.notes} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500 resize-none" placeholder="VD: Khách thuê ở ghép, xe Lead..." />
              </div>
              <div className="flex space-x-3 pt-6">
                <button type="button" onClick={() => { setShowAddModal(false); setEditingTenant(null); }} className="flex-1 py-4 text-slate-500 font-bold hover:bg-slate-50 rounded-2xl transition-all">Hủy</button>
                <button type="submit" className="flex-1 py-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition-all">
                  {editingTenant ? 'Lưu thay đổi' : 'Khai báo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tenants;
