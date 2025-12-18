
import React, { useState } from 'react';
import { BaseID, Invoice, InvoiceStatus, ContractStatus } from '../types';
import { useStorage } from '../hooks/useStorage';
import { BASE_NAMES } from '../constants';
import { Receipt, Search, Zap, Check, CreditCard, Copy, Trash2, X } from 'lucide-react';
import IconButton from './IconButton';
import ConfirmDialog from './ConfirmDialog';

interface InvoicesProps {
  baseId: BaseID;
  storage: ReturnType<typeof useStorage>;
}

const Invoices: React.FC<InvoicesProps> = ({ baseId, storage }) => {
  const { data, setInvoices } = storage;
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modals state
  const [confirmDelete, setConfirmDelete] = useState<{ isOpen: boolean; invoiceId: string } | null>(null);
  const [paymentModal, setPaymentModal] = useState<{ isOpen: boolean; invoiceId: string; balance: number; roomCode: string } | null>(null);

  const baseInvoices = data.invoices.filter(i => i.baseId === baseId && i.month === selectedMonth);
  const filteredInvoices = baseInvoices.filter(i => {
    const contract = data.contracts.find(c => c.id === i.contractId);
    const room = data.rooms.find(r => r.id === contract?.roomId);
    const tenant = data.tenants.find(t => t.id === contract?.tenantId);
    return room?.code.includes(searchTerm) || tenant?.name.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const executeDeleteInvoice = () => {
    if (!confirmDelete) return;
    setInvoices(prev => prev.filter(i => i.id !== confirmDelete.invoiceId));
    setConfirmDelete(null);
  };

  const handleDeleteClick = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    setConfirmDelete({ isOpen: true, invoiceId: id });
  };

  const generateBatchInvoices = () => {
    const activeContracts = data.contracts.filter(c => c.baseId === baseId && c.status === ContractStatus.ACTIVE);
    const existingContractIds = baseInvoices.map(i => i.contractId);
    
    const newInvoices: Invoice[] = [];
    activeContracts.forEach(c => {
      if (!existingContractIds.includes(c.id)) {
        const room = data.rooms.find(r => r.id === c.roomId);
        const settings = data.settings[baseId];
        
        const lastReading = room?.readings.find(r => r.month === selectedMonth);
        const kwh = lastReading ? (lastReading.end - lastReading.start) : 0;
        const electricityPrice = kwh * settings.electricityPrice;

        const waterPrice = c.occupants * settings.waterPricePerPerson;
        const servicePrice = c.occupants * settings.servicePricePerPerson;
        const total = c.price + electricityPrice + waterPrice + servicePrice;

        newInvoices.push({
          id: `inv-${Date.now()}-${c.id}`,
          baseId,
          contractId: c.id,
          month: selectedMonth,
          roomPrice: c.price,
          electricityPrice,
          waterPrice,
          servicePrice,
          total,
          amountPaid: 0,
          status: InvoiceStatus.PENDING
        });
      }
    });

    if (newInvoices.length > 0) {
      setInvoices(prev => [...prev, ...newInvoices]);
      alert(`Đã tạo thành công ${newInvoices.length} hóa đơn!`);
    } else {
      alert('Không có hóa đơn mới cần tạo cho tháng này.');
    }
  };

  const handlePaymentSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!paymentModal) return;

    const formData = new FormData(e.currentTarget);
    const amount = Number(formData.get('amount'));

    if (isNaN(amount) || amount <= 0) {
      alert('Vui lòng nhập số tiền hợp lệ');
      return;
    }

    setInvoices(prev => prev.map(i => {
      if (i.id === paymentModal.invoiceId) {
        const totalPaid = i.amountPaid + amount;
        const status = totalPaid >= i.total ? InvoiceStatus.PAID : (totalPaid > 0 ? InvoiceStatus.PARTIAL : InvoiceStatus.PENDING);
        return { ...i, amountPaid: totalPaid, status };
      }
      return i;
    }));

    setPaymentModal(null);
  };

  const copyZaloRemind = (invoiceId: string) => {
    const inv = data.invoices.find(i => i.id === invoiceId);
    if (!inv) return;
    const contract = data.contracts.find(c => c.id === inv.contractId);
    const room = data.rooms.find(r => r.id === contract?.roomId);
    const tenant = data.tenants.find(t => t.id === contract?.tenantId);
    const settings = data.settings[baseId];
    const reading = room?.readings.find(r => r.month === selectedMonth);
    const propertyName = BASE_NAMES[baseId];

    const message = `[THÔNG BÁO THANH TOÁN TIỀN PHÒNG & DỊCH VỤ]
Kính gửi Quý khách: ${tenant?.name} - Phòng ${room?.code}
Hệ thống quản lý ${propertyName} xin gửi thông tin hóa đơn tháng ${inv.month}:

1. Tiền thuê phòng: ${inv.roomPrice.toLocaleString()}đ
2. Tiền điện: ${inv.electricityPrice.toLocaleString()}đ (${reading?.start} -> ${reading?.end}: ${reading ? reading.end - reading.start : 0} kWh)
3. Tiền nước: ${inv.waterPrice.toLocaleString()}đ
4. Phí dịch vụ & khác: ${inv.servicePrice.toLocaleString()}đ
-------------------------------------------
TỔNG CỘNG: ${inv.total.toLocaleString()}đ
Đã thanh toán: ${inv.amountPaid.toLocaleString()}đ
SỐ TIỀN CÒN LẠI: ${(inv.total - inv.amountPaid).toLocaleString()}đ

THÔNG TIN CHUYỂN KHOẢN:
- Ngân hàng: ${settings.bankName}
- Số tài khoản: ${settings.bankAccount}
- Chủ tài khoản: ${settings.bankOwner}
- Nội dung: P${room?.code} thanh toan thang ${inv.month}

Quý khách vui lòng thanh toán đúng hạn để hệ thống cập nhật. 
Trân trọng cảm ơn Quý khách!`;

    navigator.clipboard.writeText(message);
    alert('Đã copy mẫu tin nhắn Zalo chuyên nghiệp!');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <input 
            type="month" 
            value={selectedMonth} 
            onChange={e => setSelectedMonth(e.target.value)}
            className="px-4 py-3 bg-white border border-slate-200 rounded-2xl outline-none focus:border-blue-500 shadow-sm font-bold text-slate-700"
          />
          <button 
            type="button"
            onClick={generateBatchInvoices}
            className="bg-slate-900 text-white px-6 py-3 rounded-2xl hover:bg-slate-800 shadow-lg shadow-slate-500/10 font-bold flex items-center space-x-2 transition-all"
          >
            <Zap size={18} />
            <span>Quét tạo hóa đơn</span>
          </button>
        </div>
        
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Tìm theo phòng, khách..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl w-full md:w-64 focus:border-blue-500 outline-none transition-all shadow-sm font-medium"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredInvoices.length === 0 ? (
          <div className="lg:col-span-2 py-20 text-center text-slate-400 italic bg-white rounded-[32px] border border-slate-100 shadow-sm">
            Chưa có hóa đơn nào cho tháng này
          </div>
        ) : filteredInvoices.map(inv => {
          const contract = data.contracts.find(c => c.id === inv.contractId);
          const room = data.rooms.find(r => r.id === contract?.roomId);
          const tenant = data.tenants.find(t => t.id === contract?.tenantId);
          const balance = inv.total - inv.amountPaid;

          return (
            <div key={inv.id} className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 space-y-4 hover:border-blue-200 transition-all group">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-900 font-black text-lg group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                    {room?.code}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800">{tenant?.name}</h4>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Kỳ tháng {inv.month}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${
                    inv.status === InvoiceStatus.PAID ? 'bg-emerald-50 text-emerald-600' :
                    inv.status === InvoiceStatus.PARTIAL ? 'bg-orange-50 text-orange-600' : 'bg-red-50 text-red-600'
                  }`}>
                    {inv.status === InvoiceStatus.PAID ? 'Đã thu đủ' : inv.status === InvoiceStatus.PARTIAL ? 'Trả một phần' : 'Chưa thu'}
                  </div>
                  <IconButton 
                    icon={Trash2}
                    onClick={(e) => handleDeleteClick(e, inv.id)}
                    title="Xóa hóa đơn"
                    danger
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Cần thanh toán</p>
                  <p className="text-lg font-black text-slate-900">{inv.total.toLocaleString()}đ</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Số tiền nợ</p>
                  <p className={`text-lg font-black ${balance > 0 ? 'text-red-500' : 'text-emerald-500'}`}>{balance.toLocaleString()}đ</p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button 
                  type="button"
                  disabled={inv.status === InvoiceStatus.PAID}
                  onClick={() => setPaymentModal({ isOpen: true, invoiceId: inv.id, balance, roomCode: room?.code || '??' })}
                  className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center space-x-2 ${
                    inv.status === InvoiceStatus.PAID 
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200' 
                      : 'bg-slate-900 text-white hover:bg-slate-800 shadow-lg shadow-slate-900/10'
                  }`}
                >
                  <CreditCard size={14} />
                  <span>{inv.status === InvoiceStatus.PAID ? 'Xong' : 'Thu tiền'}</span>
                </button>
                <button 
                  type="button"
                  onClick={() => copyZaloRemind(inv.id)}
                  className="bg-blue-50 text-blue-600 p-3 rounded-xl hover:bg-blue-600 hover:text-white transition-all border border-blue-100"
                  title="Copy tin nhắn Zalo chuyên nghiệp"
                >
                  <Copy size={18} />
                </button>
                {inv.status === InvoiceStatus.PAID && (
                  <div className="bg-emerald-50 text-emerald-600 p-3 rounded-xl border border-emerald-100">
                    <Check size={18} />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modals */}
      <ConfirmDialog 
        isOpen={!!confirmDelete?.isOpen}
        title="Xác nhận xóa hóa đơn"
        message="Hành động này sẽ xóa vĩnh viễn hóa đơn khỏi hệ thống. Bạn chắc chắn?"
        onConfirm={executeDeleteInvoice}
        onCancel={() => setConfirmDelete(null)}
      />

      {paymentModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-[32px] p-8 animate-in zoom-in-95 duration-200 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-slate-900">Thu tiền P.{paymentModal.roomCode}</h3>
              <button onClick={() => setPaymentModal(null)} className="p-2 hover:bg-slate-50 rounded-full text-slate-400">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handlePaymentSubmit} className="space-y-4">
              <div className="bg-slate-50 p-4 rounded-2xl mb-4 border border-slate-100">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Dư nợ hiện tại</p>
                <p className="text-2xl font-black text-slate-900">{paymentModal.balance.toLocaleString()}đ</p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">Số tiền khách nộp (VNĐ)</label>
                <input 
                  name="amount" 
                  type="number" 
                  required 
                  autoFocus
                  defaultValue={paymentModal.balance}
                  max={paymentModal.balance}
                  className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:bg-white focus:border-blue-500 font-bold text-lg transition-all" 
                />
              </div>

              <div className="flex space-x-3 pt-6">
                <button type="button" onClick={() => setPaymentModal(null)} className="flex-1 py-4 text-slate-500 font-bold hover:bg-slate-50 rounded-2xl transition-all">Hủy</button>
                <button type="submit" className="flex-1 py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 shadow-xl shadow-slate-900/20 transition-all uppercase text-xs tracking-widest">Ghi nhận thu</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Invoices;
