
import React, { useState } from 'react';
import { BaseID, Invoice, InvoiceStatus, ContractStatus } from '../types';
import { useStorage } from '../hooks/useStorage';
import { Receipt, Search, Zap, Check, CreditCard, Copy, Trash2 } from 'lucide-react';
import IconButton from './IconButton';

interface InvoicesProps {
  baseId: BaseID;
  storage: ReturnType<typeof useStorage>;
}

const Invoices: React.FC<InvoicesProps> = ({ baseId, storage }) => {
  const { data, setInvoices } = storage;
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [searchTerm, setSearchTerm] = useState('');

  const baseInvoices = data.invoices.filter(i => i.baseId === baseId && i.month === selectedMonth);
  const filteredInvoices = baseInvoices.filter(i => {
    const contract = data.contracts.find(c => c.id === i.contractId);
    const room = data.rooms.find(r => r.id === contract?.roomId);
    const tenant = data.tenants.find(t => t.id === contract?.tenantId);
    return room?.code.includes(searchTerm) || tenant?.name.toLowerCase().includes(searchTerm.toLowerCase());
  });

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

  const updatePayment = (id: string, amount: number) => {
    setInvoices(prev => prev.map(i => {
      if (i.id === id) {
        const totalPaid = i.amountPaid + amount;
        const status = totalPaid >= i.total ? InvoiceStatus.PAID : (totalPaid > 0 ? InvoiceStatus.PARTIAL : InvoiceStatus.PENDING);
        return { ...i, amountPaid: totalPaid, status };
      }
      return i;
    }));
  };

  const deleteInvoiceInternal = (id: string) => {
    console.group(`[DELETE_INVOICE_EXEC] ID: ${id}`);
    if (confirm('Bạn chắc chắn muốn xóa hóa đơn này? Thao tác này không thể hoàn tác.')) {
      setInvoices(prev => {
        const next = prev.filter(i => i.id !== id);
        console.log("Invoice deleted", { before: prev.length, after: next.length });
        return next;
      });
    }
    console.groupEnd();
  };

  const handleDeleteWrapper = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    console.log("[DELETE_INVOICE] click wrapper start", { id });
    try {
      deleteInvoiceInternal(id);
    } catch (err) {
      console.error("[DELETE_INVOICE] wrapper error", err);
    }
    console.log("[DELETE_INVOICE] click wrapper end");
  };

  const copyZaloRemind = (invoiceId: string) => {
    const inv = data.invoices.find(i => i.id === invoiceId);
    if (!inv) return;
    const contract = data.contracts.find(c => c.id === inv.contractId);
    const room = data.rooms.find(r => r.id === contract?.roomId);
    const tenant = data.tenants.find(t => t.id === contract?.tenantId);
    const settings = data.settings[baseId];
    const reading = room?.readings.find(r => r.month === selectedMonth);

    const message = `[THÔNG BÁO TIỀN PHÒNG]
Phòng: ${room?.code} | Khách: ${tenant?.name}
Kỳ hóa đơn: ${inv.month}

- Tiền phòng: ${inv.roomPrice.toLocaleString()}đ
- Tiền điện: ${inv.electricityPrice.toLocaleString()}đ (${reading?.start} -> ${reading?.end}: ${reading ? reading.end - reading.start : 0} kWh)
- Tiền nước: ${inv.waterPrice.toLocaleString()}đ
- Phí dịch vụ: ${inv.servicePrice.toLocaleString()}đ
-------------------
TỔNG CỘNG: ${inv.total.toLocaleString()}đ
Khách đã trả: ${inv.amountPaid.toLocaleString()}đ
CÒN LẠI: ${(inv.total - inv.amountPaid).toLocaleString()}đ

NỘI DUNG CK: P${room?.code} thanh toán
STK: ${settings.bankAccount}
NH: ${settings.bankName}
CTK: ${settings.bankOwner}
Trân trọng cảm ơn!`;

    navigator.clipboard.writeText(message);
    alert('Đã copy mẫu tin nhắn Zalo!');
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
            className="bg-slate-900 text-white px-6 py-3 rounded-2xl hover:bg-slate-800 shadow-lg shadow-slate-500/10 font-bold flex items-center space-x-2"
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
            className="pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl w-full md:w-64 focus:border-blue-500 outline-none transition-all shadow-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredInvoices.length === 0 ? (
          <div className="lg:col-span-2 py-20 text-center text-slate-400 italic bg-white rounded-[32px] border border-slate-100">
            Chưa có hóa đơn nào cho tháng này
          </div>
        ) : filteredInvoices.map(inv => {
          const contract = data.contracts.find(c => c.id === inv.contractId);
          const room = data.rooms.find(r => r.id === contract?.roomId);
          const tenant = data.tenants.find(t => t.id === contract?.tenantId);
          const balance = inv.total - inv.amountPaid;

          return (
            <div key={inv.id} className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 space-y-4 hover:border-blue-200 transition-all">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-900 font-black text-lg">
                    {room?.code}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800">{tenant?.name}</h4>
                    <p className="text-xs text-slate-400">Hóa đơn {inv.month}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${
                    inv.status === InvoiceStatus.PAID ? 'bg-emerald-50 text-emerald-600' :
                    inv.status === InvoiceStatus.PARTIAL ? 'bg-orange-50 text-orange-600' : 'bg-red-50 text-red-600'
                  }`}>
                    {inv.status === InvoiceStatus.PAID ? 'Đã thu đủ' : inv.status === InvoiceStatus.PARTIAL ? 'Mới trả một phần' : 'Chưa thu'}
                  </div>
                  <IconButton 
                    icon={Trash2}
                    onClick={(e) => handleDeleteWrapper(e, inv.id)}
                    title="Xóa hóa đơn"
                    danger
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tổng tiền</p>
                  <p className="text-lg font-black text-slate-900">{inv.total.toLocaleString()}đ</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Còn nợ</p>
                  <p className={`text-lg font-black ${balance > 0 ? 'text-red-500' : 'text-emerald-500'}`}>{balance.toLocaleString()}đ</p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button 
                  type="button"
                  onClick={() => {
                    const amount = Number(prompt(`Nhập số tiền khách trả (Còn nợ: ${balance.toLocaleString()}đ):`, balance.toString()));
                    if (!isNaN(amount) && amount > 0) updatePayment(inv.id, amount);
                  }}
                  className="flex-1 bg-slate-900 text-white py-3 rounded-xl text-xs font-bold hover:bg-slate-800 transition-all flex items-center justify-center space-x-2"
                >
                  <CreditCard size={14} />
                  <span>Thu tiền</span>
                </button>
                <button 
                  type="button"
                  onClick={() => copyZaloRemind(inv.id)}
                  className="bg-blue-50 text-blue-600 p-3 rounded-xl hover:bg-blue-100 transition-all"
                  title="Copy tin nhắn Zalo"
                >
                  <Copy size={18} />
                </button>
                {inv.status === InvoiceStatus.PAID && (
                  <div className="bg-emerald-50 text-emerald-600 p-3 rounded-xl">
                    <Check size={18} />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Invoices;
