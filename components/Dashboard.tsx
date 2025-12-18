
import React, { useState } from 'react';
import { BaseID, RoomStatus, InvoiceStatus, MaintenanceStatus } from '../types';
import { useStorage } from '../hooks/useStorage';
import { BASE_NAMES } from '../constants';
import { TrendingUp, Home, Users, AlertTriangle, ArrowRight, Zap, RefreshCcw, DoorOpen, Receipt } from 'lucide-react';

interface DashboardProps {
  baseId: BaseID;
  storage: ReturnType<typeof useStorage>;
  setActiveTab: (tab: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ baseId, storage, setActiveTab }) => {
  const [resetStep, setResetStep] = useState(0);
  const { data, factoryReset } = storage;

  const baseRooms = data.rooms.filter(r => r.baseId === baseId);
  const baseInvoices = data.invoices.filter(i => i.baseId === baseId);
  const baseMaintenance = data.maintenance.filter(m => m.baseId === baseId);

  const totalRooms = baseRooms.length;
  const occupiedRooms = baseRooms.filter(r => r.status === RoomStatus.OCCUPIED).length;
  const vacantRooms = baseRooms.filter(r => r.status === RoomStatus.VACANT).length;
  const occupancyRate = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;

  const currentMonth = new Date().toISOString().slice(0, 7);
  const monthRevenue = baseInvoices
    .filter(i => i.month === currentMonth)
    .reduce((sum, i) => sum + i.total, 0);

  const pendingIssues = baseMaintenance.filter(m => m.status !== MaintenanceStatus.DONE).length;

  const overdueInvoices = baseInvoices
    .filter(i => i.status !== InvoiceStatus.PAID)
    .sort((a, b) => b.month.localeCompare(a.month))
    .slice(0, 5);

  const handleReset = () => {
    if (resetStep === 0) setResetStep(1);
    else if (resetStep === 1) {
      factoryReset();
      window.location.reload();
    }
  };

  const copyZaloRemind = (invoiceId: string) => {
    const inv = baseInvoices.find(i => i.id === invoiceId);
    if (!inv) return;
    const contract = data.contracts.find(c => c.id === inv.contractId);
    const room = data.rooms.find(r => r.id === contract?.roomId);
    const tenant = data.tenants.find(t => t.id === contract?.tenantId);
    const settings = data.settings[baseId];
    const propertyName = BASE_NAMES[baseId];

    const message = `[THÔNG BÁO THANH TOÁN TIỀN PHÒNG & DỊCH VỤ]
Kính gửi Quý khách: ${tenant?.name} - Phòng ${room?.code}
Hệ thống quản lý ${propertyName} xin gửi thông tin hóa đơn tháng ${inv.month}:

1. Tiền thuê phòng: ${inv.roomPrice.toLocaleString()}đ
2. Tiền điện: ${inv.electricityPrice.toLocaleString()}đ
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
    alert('Đã copy mẫu nhắc tiền Zalo chuyên nghiệp!');
  };

  const StatCard = ({ icon: Icon, label, value, sub, color }: any) => (
    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${color}`}>
        <Icon size={24} className="text-white" />
      </div>
      <p className="text-slate-500 font-medium text-sm">{label}</p>
      <h3 className="text-2xl font-bold text-slate-900 mt-1">{value}</h3>
      <p className="text-xs text-slate-400 mt-1 font-medium">{sub}</p>
    </div>
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          icon={TrendingUp} 
          label="Tỷ lệ lấp đầy" 
          value={`${occupancyRate}%`} 
          sub={`${occupiedRooms}/${totalRooms} phòng đã thuê`}
          color="bg-emerald-500"
        />
        <StatCard 
          icon={Home} 
          label="Doanh thu kỳ này" 
          value={`${monthRevenue.toLocaleString()}đ`} 
          sub={`Tháng ${currentMonth}`}
          color="bg-blue-600"
        />
        <StatCard 
          icon={DoorOpen} 
          label="Phòng trống" 
          value={vacantRooms} 
          sub="Sẵn sàng cho thuê"
          color="bg-orange-500"
        />
        <StatCard 
          icon={AlertTriangle} 
          label="Yêu cầu bảo trì" 
          value={pendingIssues} 
          sub="Đang cần xử lý"
          color="bg-red-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Debt Section */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between px-2">
            <h4 className="font-bold text-slate-800 text-lg">Công nợ cần thu</h4>
            <button 
              onClick={() => setActiveTab('invoices')}
              className="text-sm font-bold text-blue-600 hover:text-blue-700 flex items-center space-x-1 transition-all"
            >
              <span>Xem tất cả hóa đơn</span>
              <ArrowRight size={16} />
            </button>
          </div>
          
          <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Phòng</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Khách</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Tổng tiền</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Còn nợ</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {overdueInvoices.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-10 text-center text-slate-400 italic">Không có công nợ quá hạn</td>
                    </tr>
                  ) : overdueInvoices.map(inv => {
                    const contract = data.contracts.find(c => c.id === inv.contractId);
                    const room = data.rooms.find(r => r.id === contract?.roomId);
                    const tenant = data.tenants.find(t => t.id === contract?.tenantId);
                    return (
                      <tr key={inv.id} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="px-6 py-4 font-black text-slate-900">{room?.code}</td>
                        <td className="px-6 py-4 font-bold text-slate-600">{tenant?.name}</td>
                        <td className="px-6 py-4 font-bold text-slate-700">{inv.total.toLocaleString()}đ</td>
                        <td className="px-6 py-4 font-black text-red-500">{(inv.total - inv.amountPaid).toLocaleString()}đ</td>
                        <td className="px-6 py-4 text-right">
                          <button 
                            onClick={() => copyZaloRemind(inv.id)}
                            className="bg-blue-50 text-blue-600 px-4 py-2 rounded-xl text-[10px] font-black uppercase hover:bg-blue-600 hover:text-white transition-all flex items-center space-x-2 ml-auto tracking-widest"
                          >
                            <Zap size={14} />
                            <span>Gửi nhắc tiền</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Quick Operations */}
        <div className="space-y-4">
          <h4 className="font-bold text-slate-800 text-lg px-2">Vận hành hệ thống</h4>
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <div className="p-4 bg-red-50 rounded-2xl border border-red-100">
              <h5 className="text-red-600 font-bold text-sm mb-2 flex items-center space-x-2">
                <RefreshCcw size={16} />
                <span>Khôi phục cài đặt gốc</span>
              </h5>
              <p className="text-[10px] text-red-400 leading-relaxed mb-4 font-bold uppercase">
                CẢNH BÁO: Xóa sạch toàn bộ dữ liệu (Phòng, Khách, Hợp đồng, Hóa đơn) của cơ sở này.
              </p>
              <button
                onClick={handleReset}
                className={`w-full py-3 rounded-xl font-bold transition-all text-sm uppercase tracking-widest ${
                  resetStep === 0 
                    ? 'bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-500/20' 
                    : 'bg-red-700 text-white animate-pulse'
                }`}
              >
                {resetStep === 0 ? 'Xóa toàn bộ dữ liệu' : 'XÁC NHẬN XÓA (Click lần nữa)'}
              </button>
              {resetStep === 1 && (
                <button 
                  onClick={() => setResetStep(0)}
                  className="w-full mt-2 py-2 text-xs font-bold text-slate-400 hover:text-slate-600"
                >
                  Hủy thao tác
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => setActiveTab('units')}
                className="p-4 bg-slate-50 hover:bg-white hover:shadow-md border border-transparent hover:border-slate-100 rounded-2xl transition-all text-left group"
              >
                <Home size={20} className="text-slate-400 group-hover:text-blue-600 mb-2 transition-colors" />
                <span className="block text-[10px] font-black text-slate-700 uppercase tracking-wider">Chốt số điện</span>
              </button>
              <button 
                onClick={() => setActiveTab('invoices')}
                className="p-4 bg-slate-50 hover:bg-white hover:shadow-md border border-transparent hover:border-slate-100 rounded-2xl transition-all text-left group"
              >
                <Receipt size={20} className="text-slate-400 group-hover:text-emerald-600 mb-2 transition-colors" />
                <span className="block text-[10px] font-black text-slate-700 uppercase tracking-wider">Tạo hóa đơn</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
