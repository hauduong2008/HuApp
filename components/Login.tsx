
import React, { useState } from 'react';
import { BaseID } from '../types';
import { BASE_PASSWORDS, BASE_NAMES } from '../constants';
import { Lock, ChevronRight, Info } from 'lucide-react';

interface LoginProps {
  onLogin: (base: BaseID) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [selectedBase, setSelectedBase] = useState<BaseID>('A');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (BASE_PASSWORDS[selectedBase] === password) {
      onLogin(selectedBase);
    } else {
      setError('Mật khẩu không chính xác');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="max-w-md w-full animate-in fade-in zoom-in duration-500">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl shadow-xl shadow-blue-500/20 text-white font-bold text-3xl mb-4">
            H
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">HuApp PMS</h1>
          <p className="text-slate-500 mt-2 font-medium">Hệ thống quản lý phòng chuyên nghiệp</p>
        </div>

        <div className="bg-white p-8 rounded-[32px] shadow-xl shadow-slate-200/60 border border-slate-100">
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-4 text-center">Chọn cơ sở vận hành</label>
              <div className="grid grid-cols-1 gap-3">
                {(['A', 'B', 'C'] as BaseID[]).map(base => (
                  <button
                    key={base}
                    type="button"
                    onClick={() => { setSelectedBase(base); setError(''); }}
                    className={`
                      px-4 py-4 rounded-2xl font-bold transition-all duration-200 border-2 text-left flex items-center justify-between
                      ${selectedBase === base 
                        ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/25' 
                        : 'bg-slate-50 border-slate-100 text-slate-500 hover:bg-slate-100 hover:border-slate-200'
                      }
                    `}
                  >
                    <span className="truncate">{BASE_NAMES[base]}</span>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedBase === base ? 'border-white' : 'border-slate-300'}`}>
                        {selectedBase === base && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-700">Mật khẩu truy cập</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="password"
                  value={password}
                  onChange={e => { setPassword(e.target.value); setError(''); }}
                  placeholder="Nhập mã bảo mật"
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium"
                />
              </div>
              {error && <p className="text-red-500 text-sm font-semibold mt-2">{error}</p>}
            </div>

            <button
              type="submit"
              className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center space-x-2 hover:bg-slate-800 transition-all hover:shadow-lg active:scale-[0.98]"
            >
              <span>Vào hệ thống</span>
              <ChevronRight size={20} />
            </button>
          </form>

          <div className="mt-6 p-4 bg-blue-50/50 rounded-2xl border border-blue-100/50">
            <div className="flex items-center space-x-2 text-blue-600 mb-2">
              <Info size={14} />
              <span className="text-[10px] font-bold uppercase tracking-wider">Mật khẩu gợi ý</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(BASE_PASSWORDS).map(([base, pw]) => (
                <div key={base} className="text-center">
                  <p className="text-[10px] text-slate-400 font-bold">CS {base}</p>
                  <p className="text-xs font-bold text-slate-600">{pw}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <p className="text-center text-slate-400 text-sm mt-8 font-medium">
          © 2024 HuApp Team. All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default Login;
