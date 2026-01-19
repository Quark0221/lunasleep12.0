
import React, { useRef } from 'react';

interface Props {
  stardust: number;
  active: string;
  unlocked: string[];
  onSelect: (url: string) => void;
  onUnlock: (id: string, url: string, cost: number) => void;
  onUpdateStardust: (delta: number) => void;
}

const ITEMS = [
  { id: 'classic', name: '经典电子音', cost: 0, icon: '📟', url: 'https://www.soundjay.com/buttons/beep-07a.mp3' },
  { id: 'meow', name: '猫咪连环叫', cost: 300, icon: '🐱', url: 'https://actions.google.com/sounds/v1/animals/cat_meow_long.ogg' },
  { id: 'boss', name: '愤怒的老板', cost: 600, icon: '🤬', url: 'https://www.soundjay.com/human/shouting-male-1.mp3' },
  { id: 'dragon', name: '恶龙咆哮', cost: 800, icon: '🐲', url: 'https://www.soundjay.com/nature/sounds/animal-growl-01.mp3' },
  { id: 'zen', name: '颂钵禅音', cost: 200, icon: '🧘', url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.mp3' },
];

const MysticShop: React.FC<Props> = ({ stardust, active, unlocked, onSelect, onUnlock, onUpdateStardust }) => {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (stardust < 200) return alert("星尘不足！(需要 200 ✦)");
      onUpdateStardust(-200);
      const url = URL.createObjectURL(file);
      onSelect(url);
      alert("上传并应用成功！");
    }
  };

  return (
    <div className="space-y-10 pb-20">
      <div className="space-y-2">
        <h2 className="text-3xl font-hand">梦境工坊</h2>
        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">购买报警音或上传专属声音</p>
      </div>

      <div className="sketch-border p-8 border-dashed flex flex-col items-center gap-4 bg-white/50">
        <div className="text-4xl">🎵</div>
        <p className="font-bold">自定义你的专属铃声</p>
        <p className="text-[10px] text-pink-400 font-bold">解锁费: 200 ✦</p>
        <input type="file" ref={fileRef} className="hidden" accept="audio/*" onChange={handleUpload} />
        <button 
          onClick={() => fileRef.current?.click()}
          className="bg-white px-8 py-3 sketch-border font-hand text-lg hover:bg-slate-50 transition-all"
        >
          上传音乐文件
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {ITEMS.map(item => {
          const isUnlocked = unlocked.includes(item.id);
          const isActive = active === item.url;
          
          return (
            <div key={item.id} className={`sketch-border p-5 flex items-center justify-between transition-all ${isActive ? 'bg-indigo-50 border-indigo-400' : 'bg-white'}`}>
              <div className="flex items-center gap-4">
                <div className="text-3xl bg-slate-50 p-2 rounded-xl">{item.icon}</div>
                <div>
                  <p className="font-bold text-slate-700">{item.name}</p>
                  <p className="text-[9px] text-slate-400 uppercase font-black tracking-widest">
                    {isUnlocked ? '已拥有' : `消耗: ${item.cost} ✦`}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => {
                  if (isUnlocked) onSelect(item.url);
                  else onUnlock(item.id, item.url, item.cost);
                }}
                className={`px-6 py-3 sketch-border font-hand text-sm transition-all active:scale-90 ${
                  isActive ? 'bg-indigo-100 text-indigo-600' : (isUnlocked ? 'bg-white text-slate-600' : 'bg-[#FFB7C5] text-white')
                }`}
              >
                {isActive ? '应用中' : (isUnlocked ? '应用' : '购买')}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MysticShop;
