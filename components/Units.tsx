
import React, { useState } from 'react';
import { BaseID, Room, RoomStatus, ContractStatus } from '../types';
import { useStorage } from '../hooks/useStorage';
import { Plus, Search, Zap, Trash2, StickyNote, Pencil } from 'lucide-react';
import IconButton from './IconButton';
import ConfirmDialog from './ConfirmDialog';

interface UnitsProps {
  baseId: BaseID;
  storage: ReturnType<typeof useStorage>;
}

const Units: React.FC<UnitsProps> = ({ baseId, storage }) => {
  const { data, setRooms, setContracts, refreshData } = storage;
  const [filter, setFilter] = useState<RoomStatus | 'ALL'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [showReadingModal, setShowReadingModal] = useState<string | null>(null);
  
  const [confirmDelete, setConfirmDelete] = useState<{ isOpen: boolean; roomId: string; hasContract: boolean } | null>(null);

  const baseRooms = data.rooms.filter(r => r.baseId === baseId);
  const filteredRooms = baseRooms.filter(r => {
    const matchesFilter = filter === 'ALL' || r.status === filter;
    const matchesSearch = r.code.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const executeDeleteRoom = () => {
    if (!confirmDelete) return;
    const { roomId, hasContract } = confirmDelete;
    
    if (hasContract) {
      setContracts(prev => prev.map(c => 
        c.roomId === roomId && c.status === ContractStatus.ACTIVE 
          ? { ...c, status: ContractStatus.TERMINATED, endDate: new Date().toISOString().slice(0, 10) } 
          : c
      ));
    }

    setRooms(prev => prev.filter(r => r.id !== roomId));
    setConfirmDelete(null);
  };

  const handleDeleteClick = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    const room = data.rooms.find(r => r.id === id);
    if (!room) return;

    const activeContract = data.contracts.find(c => c.roomId === id && c.status === ContractStatus.ACTIVE);
    setConfirmDelete({
      isOpen: true,
      roomId: id,
      hasContract: !!activeContract
    });
  };

  const handleEditClick = (room: Room) => {
    setEditingRoom(room);
  };

  const saveRoom = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const roomData = {
      code: formData.get('code') as string,
      floor: Number(formData.get('floor')),
      price: Number(formData.get('price')),
      notes: formData.get('notes') as string,
    };

    if (editingRoom) {
      setRooms(prev => prev.map(r => r.id === editingRoom.id ? { ...r, ...roomData } : r));
      setEditingRoom(null);
    } else {
      const newRoom: Room = {
        id: `r-${Date.now()}`,
        baseId,
        ...roomData,
        status: RoomStatus.VACANT,
        readings: []
      };
      setRooms(prev => [...prev, newRoom]);
      setShowAddModal(false);
    }
  };

  const addReading = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const roomId = showReadingModal!;
    const start = Number(formData.get('start'));
    const end = Number(formData.get('end'));
    const month = formData.get('month') as string;

    setRooms(prev => prev.map(r => {
      if (r.id === roomId) {
        return { ...r, readings: [...r.readings, { month, start, end }] };
      }
      return r;
    }));
    setShowReadingModal(null);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-2 bg-white p-1 rounded-2xl border border-slate-200 shadow-sm w-fit">
          {['ALL', ...Object.values(RoomStatus)].map(s => (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s as any)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                filter === s ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              {s === 'ALL' ? 'Tất cả' : s === RoomStatus.VACANT ? 'Trống' : s === RoomStatus.OCCUPIED ? 'Đang ở' : 'Bảo trì'}
            </button>
          ))}
        </div>

        <div className="flex items-center space-x-3">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
            <input
              type="text"
              placeholder="Tìm mã phòng..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl w-full md:w-64 focus:border-blue-500 outline-none transition-all shadow-sm"
            />
          </div>
          <button 
            type="button"
            onClick={() => setShowAddModal(true)}
            className="bg-blue-600 text-white p-3 rounded-2xl hover:bg-blue-700 shadow-lg shadow-blue-500/20"
          >
            <Plus size={24} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredRooms.map(room => (
          <div key={room.id} className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4 hover:border-blue-200 transition-all group relative flex flex-col">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Tầng {room.floor}</span>
                <h3 className="text-2xl font-black text-slate-900 leading-none mt-1">P.{room.code}</h3>
              </div>
              <div className="flex flex-col items-end space-y-2">
                <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${
                  room.status === RoomStatus.VACANT ? 'bg-emerald-50 text-emerald-600' :
                  room.status === RoomStatus.OCCUPIED ? 'bg-blue-50 text-blue-600' : 'bg-red-50 text-red-600'
                }`}>
                  {room.status === RoomStatus.VACANT ? 'Trống' : room.status === RoomStatus.OCCUPIED ? 'Đang ở' : 'Bảo trì'}
                </div>
                <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                   <IconButton 
                    icon={Pencil}
                    onClick={() => handleEditClick(room)}
                    title="Sửa phòng"
                    size={14}
                  />
                  <IconButton 
                    icon={Trash2}
                    onClick={(e) => handleDeleteClick(e, room.id)}
                    title="Xóa phòng"
                    danger
                    size={14}
                  />
                </div>
              </div>
            </div>

            <div className="pt-2">
              <p className="text-sm font-medium text-slate-500">Giá niêm yết</p>
              <p className="text-xl font-bold text-slate-900">{room.price.toLocaleString()}đ</p>
            </div>

            {room.notes && (
              <div className="bg-slate-50/80 p-3 rounded-xl border border-slate-100 flex items-start space-x-2">
                <StickyNote size={14} className="text-slate-400 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-slate-500 italic line-clamp-2 leading-relaxed">
                  {room.notes}
                </p>
              </div>
            )}

            <div className="flex items-center space-x-2 pt-4 border-t border-slate-50 mt-auto">
              <button 
                type="button"
                onClick={() => setShowReadingModal(room.id)}
                className="flex-1 bg-slate-900 text-white py-2.5 rounded-xl text-xs font-bold hover:bg-slate-800 transition-all flex items-center justify-center space-x-2"
              >
                <Zap size={14} className="pointer-events-none" />
                <span>Chốt điện</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog 
        isOpen={!!confirmDelete?.isOpen}
        title="Xác nhận xóa phòng"
        message={confirmDelete?.hasContract 
          ? "Phòng này ĐANG CÓ HỢP ĐỒNG HIỆU LỰC. Hệ thống sẽ tự động kết thúc hợp đồng và giải phóng phòng trước khi xóa. Bạn chắc chắn?" 
          : "Bạn có chắc chắn muốn xóa phòng này khỏi hệ thống? Dữ liệu không thể khôi phục."}
        onConfirm={executeDeleteRoom}
        onCancel={() => setConfirmDelete(null)}
      />

      {(showAddModal || editingRoom) && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-[32px] p-8 animate-in zoom-in-95 duration-200 shadow-2xl">
            <h3 className="text-2xl font-bold text-slate-900 mb-6">{editingRoom ? 'Sửa thông tin phòng' : 'Thêm phòng mới'}</h3>
            <form onSubmit={saveRoom} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Mã phòng</label>
                  <input name="code" required defaultValue={editingRoom?.code} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500" placeholder="VD: 101" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Tầng</label>
                  <input name="floor" type="number" required defaultValue={editingRoom?.floor} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500" placeholder="1" />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">Giá thuê (VND)</label>
                <input name="price" type="number" required defaultValue={editingRoom?.price} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500" placeholder="3500000" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">Ghi chú</label>
                <textarea name="notes" rows={2} defaultValue={editingRoom?.notes} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500 resize-none" placeholder="VD: View ban công, gần thang máy..." />
              </div>
              <div className="flex space-x-3 pt-6">
                <button type="button" onClick={() => { setShowAddModal(false); setEditingRoom(null); }} className="flex-1 py-4 text-slate-500 font-bold hover:bg-slate-50 rounded-2xl transition-all">Hủy</button>
                <button type="submit" className="flex-1 py-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition-all">
                  {editingRoom ? 'Lưu thay đổi' : 'Thêm phòng'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showReadingModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-[32px] p-8 animate-in zoom-in-95 duration-200 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-slate-900">Chốt số điện P.{baseRooms.find(r => r.id === showReadingModal)?.code}</h3>
              <button type="button" onClick={() => setShowReadingModal(null)} className="p-2 text-slate-400 hover:bg-slate-50 rounded-full"><Plus className="rotate-45" /></button>
            </div>
            
            <form onSubmit={addReading} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">Tháng chốt</label>
                <input name="month" type="month" required defaultValue={new Date().toISOString().slice(0, 7)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Số đầu</label>
                  <input name="start" type="number" required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500" placeholder="0" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Số cuối</label>
                  <input name="end" type="number" required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500" placeholder="0" />
                </div>
              </div>
              <button type="submit" className="w-full py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition-all mt-4">Ghi nhận chỉ số</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Units;
