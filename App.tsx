
import React, { useState, useEffect } from 'react';
import Navigation from './components/Navigation.tsx';
import BedtimeMonitor from './components/BedtimeMonitor.tsx';
import SleepRecorder from './components/SleepRecorder.tsx';
import MysticShop from './components/MysticShop.tsx';
import SocialHub from './components/SocialHub.tsx';
import CatCompanion from './components/CatCompanion.tsx';
import { AppTab, UserState, CatState, Friend, DreamRecord } from './types.ts';

const SAVE_KEY = 'luna_app_data_v15';
const HUNGER_DECAY_RATE = 4;

const INITIAL_CAT: CatState = {
  name: '小年糕',
  happiness: 85,
  hunger: 80,
  level: 1,
  exp: 0,
  outfit: 'none',
  status: 'happy'
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [user, setUser] = useState<UserState>(() => {
    try {
      const saved = localStorage.getItem(SAVE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const lastSave = parsed.lastSaveTime || Date.now();
        const hoursPassed = (Date.now() - lastSave) / (1000 * 60 * 60);
        const decay = Math.floor(hoursPassed * HUNGER_DECAY_RATE);
        if (decay > 0) {
          parsed.cat.hunger = Math.max(0, parsed.cat.hunger - decay);
          if (parsed.cat.hunger < 30) parsed.cat.status = 'haggard';
          else if (parsed.cat.hunger < 60) parsed.cat.status = 'sleepy';
        }
        return parsed;
      }
    } catch (e) {}
    return {
      isRegistered: false,
      profile: { id: Math.random().toString(36).slice(2, 7).toUpperCase(), name: '', avatar: '🐾' },
      stardust: 1000,
      unlockedRingtones: ['classic'],
      activeRingtone: 'https://www.soundjay.com/buttons/beep-07a.mp3',
      friends: [
        { 
          id: 'LUNA1', 
          name: 'Luna官方', 
          avatar: '🎀', 
          stardust: 9999, 
          cat: { ...INITIAL_CAT, name: 'Luna', status: 'happy', outfit: 'crown' }, 
          lastInteraction: '',
          dreams: [{ 
            id: 'mint-001', 
            date: '极乐时刻', 
            text: '吃了一大口特级猫薄荷，感觉整个世界都变成了彩虹色的毛线球，我在云端跳起了华尔兹...',
            imageUrl: 'https://images.unsplash.com/photo-1516750105099-4b8a83e217ee?auto=format&fit=crop&q=80&w=400'
          }]
        }
      ],
      cat: INITIAL_CAT,
      streak: 1,
      dreams: []
    };
  });

  useEffect(() => {
    const dataToSave = { ...user, lastSaveTime: Date.now() };
    localStorage.setItem(SAVE_KEY, JSON.stringify(dataToSave));
  }, [user]);

  const handleUpdateStardust = (delta: number) => {
    setUser(prev => ({ ...prev, stardust: Math.max(0, prev.stardust + delta) }));
  };

  const handleSaveDream = (record: DreamRecord) => {
    setUser(prev => ({ ...prev, dreams: [record, ...prev.dreams].slice(0, 30) }));
  };

  const handleDeleteDream = (id: string) => {
    // 强制触发引用更新，确保 React 重新渲染
    setUser(prev => {
      const updatedDreams = prev.dreams.filter(d => d.id !== id);
      console.log('Diary Deleted. Remaining count:', updatedDreams.length);
      return {
        ...prev,
        dreams: [...updatedDreams]
      };
    });
  };

  const handleInteractFriend = (friendId: string, action: 'feed' | 'pet') => {
    if (action === 'feed') {
      if (user.stardust < 30) { alert("星尘不足 30 ✦"); return; }
      handleUpdateStardust(-30);
      setUser(prev => ({
        ...prev,
        friends: prev.friends.map(f => f.id === friendId ? {
          ...f,
          cat: { ...f.cat, hunger: Math.min(100, f.cat.hunger + 25), status: 'happy' }
        } : f)
      }));
    }
  };

  const handleUnlockRingtone = (id: string, url: string, cost: number) => {
    if (user.stardust < cost) { alert("星尘不足！"); return; }
    handleUpdateStardust(-cost);
    setUser(prev => ({
      ...prev,
      unlockedRingtones: [...prev.unlockedRingtones, id],
      activeRingtone: url
    }));
    alert("已解锁并自动应用该铃声！");
  };

  if (!user.isRegistered) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#FEFAF6] paper-texture">
        <div className="sketch-border p-10 w-full max-w-sm bg-white relative">
          <h2 className="text-3xl font-hand mb-6 text-center text-slate-800">欢迎来到 Luna</h2>
          <p className="text-[10px] text-center text-slate-400 font-bold mb-8 uppercase tracking-widest">请为你的猫咪命名</p>
          <input id="reg-name" type="text" placeholder="猫咪的名字..." className="w-full p-5 sketch-border bg-slate-50 outline-none text-center font-hand text-xl mb-6" />
          <button onClick={() => {
            const val = (document.getElementById('reg-name') as HTMLInputElement).value;
            if (val) setUser(prev => ({ ...prev, isRegistered: true, profile: { ...prev.profile, name: val } }));
            else alert("名字不能为空哦～");
          }} className="bg-[#FFB7C5] text-white w-full py-5 text-xl font-hand sketch-border active:translate-y-1 transition-all">开始梦境之旅</button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto min-h-screen pb-32 relative bg-[#FEFAF6] paper-texture overflow-hidden">
      <header className="p-8 flex justify-between items-end relative z-10">
        <div>
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em] mb-1">DREAM ARCHIVE / {user.profile.id}</p>
          <h1 className="text-3xl font-hand text-slate-800">你好, {user.profile.name}</h1>
        </div>
        <div className="bg-white sketch-border px-4 py-2 flex items-center gap-2">
          <span className="text-amber-400 text-lg">✦</span>
          <span className="font-black text-slate-700">{user.stardust}</span>
        </div>
      </header>

      <main className="px-6 space-y-10 relative z-10">
        <div className={activeTab === 'home' ? 'block space-y-10' : 'hidden'}>
          <BedtimeMonitor 
            stardust={user.stardust} 
            onUpdateStardust={handleUpdateStardust} 
            activeRingtone={user.activeRingtone} 
          />
          <SleepRecorder isMember={true} onSaveDream={handleSaveDream} />
          {user.dreams.length > 0 && (
            <div className="space-y-6 pb-4">
              <h4 className="font-hand text-2xl text-slate-700 underline decoration-pink-200 decoration-4">我的梦境存档</h4>
              <div className="grid grid-cols-1 gap-4">
                {user.dreams.map(dream => (
                  <div key={dream.id} className="sketch-border p-5 bg-white flex gap-4 animate-in fade-in relative overflow-visible shadow-sm">
                    {/* 删除按钮重构：增加阻止冒泡和明确的点击层级 */}
                    <button 
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if(window.confirm("确定要抹除这段记忆吗？")) {
                          handleDeleteDream(dream.id);
                        }
                      }}
                      className="absolute -top-3 -right-3 w-10 h-10 bg-red-500 text-white rounded-full flex items-center justify-center text-xl z-[80] active:scale-90 transition-transform shadow-xl border-2 border-white"
                      title="删除记录"
                    >
                      ✕
                    </button>
                    {dream.imageUrl && (
                      <div className="w-20 h-20 sketch-border overflow-hidden shrink-0">
                        <img src={dream.imageUrl} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div className="flex-1 space-y-1 min-w-0 pr-4">
                      <p className="text-[9px] font-black text-slate-300 uppercase">{dream.date}</p>
                      <p className="text-sm italic font-hand text-slate-600 line-clamp-3 leading-relaxed">"{dream.text}"</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className={activeTab === 'cat' ? 'block' : 'hidden'}>
          <CatCompanion cat={user.cat} onFeed={() => {
            if (user.stardust >= 50) {
              handleUpdateStardust(-50);
              setUser(prev => ({ ...prev, cat: { ...prev.cat, hunger: Math.min(100, prev.cat.hunger + 25), status: 'happy' } }));
            } else alert("星尘不足，去睡觉赚一点吧～");
          }} />
        </div>

        <div className={activeTab === 'social' ? 'block' : 'hidden'}>
          <SocialHub friends={user.friends} onAddFriend={() => {}} onInteract={handleInteractFriend} />
        </div>

        <div className={activeTab === 'mystic' ? 'block' : 'hidden'}>
          <MysticShop 
            stardust={user.stardust}
            active={user.activeRingtone}
            unlocked={user.unlockedRingtones}
            onSelect={(url) => {
              setUser(prev => ({ ...prev, activeRingtone: url }));
              alert("已切换铃声！");
            }}
            onUnlock={handleUnlockRingtone}
            onUpdateStardust={handleUpdateStardust}
          />
        </div>
      </main>
      <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
};

export default App;
