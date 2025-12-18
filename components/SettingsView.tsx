
import React from 'react';
import { BaseID, BaseSettings } from '../types';
import { useStorage } from '../hooks/useStorage';
import { BASE_NAMES } from '../constants';
import { Zap, Droplet, UserCheck, Landmark, Save } from 'lucide-react';

interface SettingsProps {
  baseId: BaseID;
  storage: ReturnType<typeof useStorage>;
}

// Fix: Changed semicolon to comma in props destructuring
const SettingsView: React.FC<SettingsProps> = ({ baseId, storage }) => {
  // Fix: Changed semicolon to comma in storage destructuring
  const { data, setSettings } = storage;
  const currentSettings = data.settings[baseId];

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newSettings: BaseSettings = {
      electricityPrice: Number(formData.get('electricityPrice')),
      waterPricePerPerson: Number(formData.get('waterPricePerPerson')),
      servicePricePerPerson: Number(formData.get('servicePricePerPerson')),
      bankName: formData.get('bankName') as string,
      bankAccount: formData.get('bankAccount') as string,
      bankOwner: formData.get('bankOwner') as string,
    };

    setSettings({
      ...data.settings,
      [baseId]: newSettings
    });
    alert('Đã cập nhật cấu hình cơ sở thành công!');
  };

  return (
    <div className="max-w-4xl mx-auto">
      <form onSubmit={handleSave} className="space-y-8">
        <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-8 md:p-12">
            <h3 className="text-2xl font-black text-slate-900 mb-2">Cấu hình vận hành</h3>
            <p className="text-blue-600 font-black uppercase text-[10px] tracking-widest mb-8">
                {BASE_NAMES[baseId]}
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
              <div className="space-y-6">
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Định mức dịch vụ</h4>
                <div className="space-y-4">
                  <div className="relative">
                    <Zap className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-400" size={18} />
                    <input name="electricityPrice" type="number" defaultValue={currentSettings.electricityPrice} className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:bg-white focus:border-blue-500 transition-all font-bold" placeholder="Giá điện / số" />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400">VNĐ/kWh</span>
                  </div>
                  <div className="relative">
                    <Droplet className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400" size={18} />
                    <input name="waterPricePerPerson" type="number" defaultValue={currentSettings.waterPricePerPerson} className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:bg-white focus:border-blue-500 transition-all font-bold" placeholder="Giá nước / người" />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400">VNĐ/NGƯỜI</span>
                  </div>
                  <div className="relative">
                    <UserCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-400" size={18} />
                    <input name="servicePricePerPerson" type="number" defaultValue={currentSettings.servicePricePerPerson} className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:bg-white focus:border-blue-500 transition-all font-bold" placeholder="Phí dịch vụ / người" />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400">VNĐ/NGƯỜI</span>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Thông tin nhận tiền</h4>
                <div className="space-y-4">
                  <div className="relative">
                    <Landmark className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input name="bankName" defaultValue={currentSettings.bankName} className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:bg-white focus:border-blue-500 transition-all font-bold" placeholder="Tên ngân hàng" />
                  </div>
                  <input name="bankAccount" defaultValue={currentSettings.bankAccount} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:bg-white focus:border-blue-500 transition-all font-bold" placeholder="Số tài khoản" />
                  <input name="bankOwner" defaultValue={currentSettings.bankOwner} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:bg-white focus:border-blue-500 transition-all font-bold" placeholder="Tên chủ tài khoản" />
                </div>
              </div>
            </div>

            <button type="submit" className="w-full bg-blue-600 text-white py-5 rounded-[24px] font-black text-lg flex items-center justify-center space-x-3 hover:bg-blue-700 shadow-xl shadow-blue-500/30 transition-all active:scale-[0.98]">
              <Save size={24} />
              <span>Cập nhật cấu hình</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default SettingsView;
