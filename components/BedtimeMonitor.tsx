
import React, { useState, useEffect, useRef } from 'react';

interface Props {
  stardust: number;
  onUpdateStardust: (val: number) => void;
  activeRingtone: string;
}

const STORAGE_KEY = 'luna_focus_timer_v2';
const GOAL_SECONDS = 300; 

const BedtimeMonitor: React.FC<Props> = ({ stardust, onUpdateStardust, activeRingtone }) => {
  const [isActive, setIsActive] = useState(false);
  const [isAlerting, setIsAlerting] = useState(false);
  const [elapsed, setElapsed] = useState(0); 
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const { startAt, active } = JSON.parse(saved);
      if (active) {
        setIsActive(true);
        const diff = Math.floor((Date.now() - startAt) / 1000);
        if (diff >= GOAL_SECONDS) handleSuccess();
        else setElapsed(diff);
      }
    }
  }, []);

  const handleSuccess = () => {
    localStorage.removeItem(STORAGE_KEY);
    setIsActive(false);
    onUpdateStardust(100);
    alert("🌙 挑战成功！Luna 奖赏了你 100 ✦！");
    setElapsed(0);
    stopAlarm();
  };

  useEffect(() => {
    if (!isActive) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      stopAlarm();
      return;
    }

    const check = () => {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return;
      const { startAt } = JSON.parse(saved);
      const currentElapsed = Math.floor((Date.now() - startAt) / 1000);
      setElapsed(currentElapsed);

      if (!document.hidden && currentElapsed < GOAL_SECONDS) {
        startAlarm();
      } else {
        stopAlarm();
      }

      if (currentElapsed >= GOAL_SECONDS) handleSuccess();
    };

    intervalRef.current = window.setInterval(check, 1000);
    
    const handleVisibilityChange = () => {
      if (!document.hidden && isActive) startAlarm(); 
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isActive, activeRingtone]);

  const startAlarm = () => {
    setIsAlerting(true);
    if (audioRef.current) {
      audioRef.current.loop = true;
      audioRef.current.play().catch(() => {});
      if (window.navigator.vibrate) window.navigator.vibrate([500, 200, 500]);
    }
  };

  const stopAlarm = () => {
    setIsAlerting(false);
    if (audioRef.current) audioRef.current.pause();
  };

  const formatTime = (s: number) => {
    const rem = Math.max(0, GOAL_SECONDS - s);
    const m = Math.floor(rem / 60);
    const sc = rem % 60;
    return `${m}:${sc.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`sketch-border p-8 relative overflow-hidden transition-all duration-700 ${isAlerting ? 'ring-[20px] ring-red-400 bg-red-50' : 'bg-white shadow-sm'}`}>
      <audio ref={audioRef} src={activeRingtone} preload="auto" />
      
      <div className="flex justify-between items-start mb-8 relative z-10">
        <div>
          <h3 className="text-2xl font-hand text-slate-800 tracking-tight">睡前离线挑战</h3>
          <p className={`text-[10px] font-black uppercase tracking-widest mt-1 ${isAlerting ? 'text-red-500 animate-pulse' : 'text-slate-400'}`}>
            {isAlerting ? '警告：铃声已响起！请立即锁屏！' : (isActive ? 'Luna 守望中...' : '5 分钟不看手机')}
          </p>
        </div>
        <button 
          onClick={() => {
            if(!isActive) {
              localStorage.setItem(STORAGE_KEY, JSON.stringify({ startAt: Date.now(), active: true }));
              setIsActive(true);
            } else {
              if(confirm("确定放弃吗？挑战失败无法获得星尘奖励。")) {
                localStorage.removeItem(STORAGE_KEY);
                setIsActive(false);
                setElapsed(0);
                stopAlarm();
              }
            }
          }}
          className={`px-6 py-4 sketch-border font-hand text-lg transition-all active:scale-95 shadow-sm ${
            isActive ? 'bg-red-50 text-red-400' : 'bg-[#FFB7C5] text-white'
          }`}
        >
          {isActive ? '放弃' : '开始挑战'}
        </button>
      </div>

      <div className="flex flex-col items-center py-6 relative z-10">
        <div className={`w-36 h-36 sketch-border flex items-center justify-center text-6xl mb-8 transition-all duration-700 ${
          isAlerting ? 'bg-red-400 scale-110 rotate-12' : (isActive ? 'bg-indigo-50 shadow-inner' : 'bg-slate-50 opacity-40')
        }`}>
          {isAlerting ? '🤯' : (isActive ? '💤' : '🌙')}
        </div>

        <div className="text-center w-full">
          {isActive ? (
            <div className="space-y-4">
              <p className={`text-xl font-hand ${isAlerting ? 'text-red-600 font-bold' : 'text-slate-600'}`}>
                {isAlerting ? '锁屏是唯一的解药！' : '倒计时结束前请勿开启：'}
              </p>
              <div className={`text-6xl font-hand bg-white sketch-border inline-block px-12 py-5 shadow-sm ${isAlerting ? 'text-red-500 border-red-500 border-4 animate-shake' : 'text-indigo-400'}`}>
                {formatTime(elapsed)}
              </div>
            </div>
          ) : (
            <div className="space-y-2 opacity-60">
              <p className="text-slate-400 font-hand text-lg italic tracking-tight">“如果不放下，Luna 就要大吵大闹了。”</p>
            </div>
          )}
        </div>
      </div>
      
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px) rotate(-1deg); }
          75% { transform: translateX(5px) rotate(1deg); }
        }
        .animate-shake { animation: shake 0.2s ease-in-out infinite; }
      `}</style>
    </div>
  );
};

export default BedtimeMonitor;
