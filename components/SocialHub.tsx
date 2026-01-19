
import React, { useState } from 'react';
import { Friend, DreamRecord } from '../types.ts';
import CatCompanion from './CatCompanion.tsx';

interface Props {
  friends: Friend[];
  onAddFriend: (id: string) => void;
  onInteract: (id: string, action: 'feed' | 'pet') => void;
}

const SocialHub: React.FC<Props> = ({ friends, onAddFriend, onInteract }) => {
  const [searchId, setSearchId] = useState('');
  const [visitingFriendId, setVisitingFriendId] = useState<string | null>(null);
  const [showingDream, setShowingDream] = useState<DreamRecord | null>(null);

  const visitingFriend = friends.find(f => f.id === visitingFriendId);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="space-y-4">
        <h2 className="text-3xl font-hand">梦境集市</h2>
        <div className="flex gap-3">
          <input 
            type="text" 
            placeholder="输入猫友 ID..."
            value={searchId}
            onChange={(e) => setSearchId(e.target.value.toUpperCase())}
            className="flex-1 p-4 sketch-border bg-white outline-none font-bold placeholder:text-slate-300"
          />
          <button 
            onClick={() => { if(searchId) onAddFriend(searchId); setSearchId(''); }}
            className="bg-[#FFB7C5] text-white px-6 sketch-border font-hand text-lg hover:bg-pink-400 active:scale-95 transition-all"
          >
            结交
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5">
        {friends.map(f => (
          <div 
            key={f.id}
            onClick={() => setVisitingFriendId(f.id)}
            className="sketch-border p-5 flex items-center justify-between cursor-pointer bg-white hover:bg-slate-50 active:scale-[0.98] transition-all group"
          >
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 sketch-border flex items-center justify-center text-3xl bg-pink-50 group-hover:rotate-6 transition-transform">
                {f.avatar}
              </div>
              <div>
                <p className="font-hand text-xl text-slate-700">{f.name}</p>
                <p className="text-[10px] text-slate-300 font-bold uppercase tracking-widest">ID: {f.id}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-hand text-amber-500 text-lg">✦ {f.stardust}</p>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter">探访小岛 →</p>
            </div>
          </div>
        ))}
      </div>

      {visitingFriend && (
        <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-6" onClick={() => setVisitingFriendId(null)}>
          <div className="bg-[#FEFAF6] paper-texture w-full max-w-sm sketch-border p-8 animate-in zoom-in duration-300 relative my-auto max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <button onClick={() => setVisitingFriendId(null)} className="absolute top-2 right-2 w-10 h-10 sketch-border bg-white flex items-center justify-center text-xl active:scale-90 transition-transform z-10">✕</button>
            
            <div className="mb-4">
              <h3 className="font-hand text-2xl text-slate-800">{visitingFriend.name} 的避难所</h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">窥探猫薄荷带来的幻觉世界</p>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onInteract(visitingFriend.id, 'feed');
                }}
                className="bg-[#FFB7C5] text-white py-4 sketch-border font-hand text-lg hover:bg-pink-400 active:scale-90 transition-all flex flex-col items-center justify-center"
              >
                <span className="text-xl">🥛</span>
                <span className="text-xs mt-1 font-bold">送一份猫粮</span>
              </button>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  if (visitingFriend.dreams && visitingFriend.dreams.length > 0) {
                    setShowingDream(visitingFriend.dreams[0]);
                  } else {
                    alert("他还没有留下过梦境痕迹...");
                  }
                }}
                className="bg-white py-4 sketch-border font-hand text-lg hover:bg-slate-50 active:scale-90 transition-all flex flex-col items-center justify-center border-2 border-indigo-200"
              >
                <span className="text-xl">🌿</span>
                <span className="text-xs mt-1 font-bold italic underline decoration-indigo-300">窥探梦境</span>
              </button>
            </div>
            
            <div className="border-t border-slate-100 pt-4">
               <CatCompanion cat={visitingFriend.cat} isReadOnly={true} />
            </div>

            {showingDream && (
              <div className="fixed inset-0 z-[110] bg-slate-800/90 flex items-center justify-center p-6" onClick={() => setShowingDream(null)}>
                <div className="bg-white sketch-border p-6 w-full max-w-xs animate-in zoom-in duration-300 flex flex-col gap-4 shadow-2xl relative" onClick={e => e.stopPropagation()}>
                  <div className="flex justify-between items-center">
                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{showingDream.date}</p>
                    <button onClick={() => setShowingDream(null)} className="text-slate-400 hover:text-red-400 text-2xl">✕</button>
                  </div>
                  
                  {showingDream.imageUrl && (
                    <div className="sketch-border overflow-hidden bg-slate-50 p-1 relative">
                       {/* 猫薄荷特效标记 */}
                      <div className="absolute top-2 right-2 bg-green-400 text-white text-[8px] px-2 py-1 rounded-full font-bold animate-pulse">猫薄荷 Trip</div>
                      <img src={showingDream.imageUrl} className="w-full aspect-square object-cover sketch-border" alt="Dream" />
                    </div>
                  )}

                  <div className="sketch-border p-4 bg-green-50/20 border-green-200">
                    <p className="font-hand text-slate-700 leading-relaxed italic text-lg">"{showingDream.text}"</p>
                  </div>
                  
                  <button onClick={() => setShowingDream(null)} className="w-full py-4 bg-indigo-50 text-indigo-600 sketch-border font-hand text-xl active:scale-95 transition-all">闭上眼离开幻觉</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SocialHub;
