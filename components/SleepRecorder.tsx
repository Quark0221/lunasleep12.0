
import React, { useState, useRef } from 'react';
import { transcribeSleepTalk, reconstructDream } from '../services/geminiService.ts';
import { DreamRecord } from '../types.ts';

interface Props {
  isMember?: boolean;
  onSaveDream: (dream: DreamRecord) => void;
}

const SleepRecorder: React.FC<Props> = ({ isMember = false, onSaveDream }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcription, setTranscription] = useState<string | null>(null);
  const [dreamImage, setDreamImage] = useState<string | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const animationRef = useRef<number | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioContextClass = (window as any).AudioContext || (window as any).webkitAudioContext;
      const audioContext = new AudioContextClass({ sampleRate: 16000 });
      const source = audioContext.createMediaStreamSource(stream);
      
      analyserRef.current = audioContext.createAnalyser();
      analyserRef.current.fftSize = 64;
      source.connect(analyserRef.current);

      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => audioChunksRef.current.push(event.data);
      mediaRecorderRef.current.onstop = () => handleTranscription(new Blob(audioChunksRef.current, { type: 'audio/webm' }));

      const updateLevel = () => {
        if (!analyserRef.current) return;
        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(dataArray);
        const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
        setAudioLevel(prev => (prev * 0.8) + (average * 0.2));
        animationRef.current = requestAnimationFrame(updateLevel);
      };
      
      mediaRecorderRef.current.start();
      updateLevel();
      setIsRecording(true);
      setTranscription(null);
      setDreamImage(null);
    } catch (err) {
      alert("请允许麦克风权限。");
    }
  };

  const stopRecording = () => {
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    if (mediaRecorderRef.current) mediaRecorderRef.current.stop();
    setIsRecording(false);
    setAudioLevel(0);
  };

  const handleTranscription = async (blob: Blob) => {
    setIsProcessing(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = async () => {
        const base64Audio = (reader.result as string).split(',')[1];
        const text = await transcribeSleepTalk(base64Audio, 'audio/webm');
        setTranscription(text || "未检测到清晰语音。");
      };
    } catch (err) {
      setTranscription("录制出错了。");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReconstruct = async () => {
    if (!transcription || transcription === "未检测到清晰语音。") return;
    setIsProcessing(true);
    try {
      const img = await reconstructDream(transcription);
      setDreamImage(img);
      // 保存至全局档案
      onSaveDream({
        id: Date.now().toString(),
        date: new Date().toLocaleString(),
        text: transcription,
        imageUrl: img
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="sketch-border p-8 bg-white space-y-6 relative overflow-hidden">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-2xl font-hand text-slate-800">梦境回响</h3>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">AI 梦话转录</p>
        </div>
        <div className={`w-3 h-3 rounded-full ${isRecording ? 'bg-[#FFB7C5] animate-pulse' : 'bg-slate-200'}`} />
      </div>

      <div className="flex items-center gap-6">
        <button
          onClick={isRecording ? stopRecording : startRecording}
          disabled={isProcessing}
          className={`w-20 h-20 sketch-border flex items-center justify-center text-3xl transition-all ${
            isRecording ? 'bg-[#FFB7C5] text-white' : 'bg-white text-slate-400'
          } ${isProcessing ? 'opacity-50' : ''}`}
        >
          {isProcessing ? '⌛' : (isRecording ? '⏹' : '🎤')}
        </button>
        
        <div className="flex-1 space-y-2">
          <div className="h-3 w-full bg-slate-100 sketch-border overflow-hidden p-0.5">
            <div 
              className="h-full bg-[#FFB7C5] transition-all duration-100"
              style={{ width: `${Math.min(100, audioLevel * 2)}%` }}
            />
          </div>
          <p className="text-[10px] font-bold text-slate-400 uppercase">
            {isRecording ? '正在监听梦境...' : (isProcessing ? 'AI 正在分析...' : '点击开始录音')}
          </p>
        </div>
      </div>

      {transcription && (
        <div className="bg-pink-50/50 p-6 sketch-border animate-in fade-in slide-in-from-top-2">
          <p className="text-slate-700 italic text-sm leading-relaxed font-hand">"{transcription}"</p>
          {isMember && transcription !== "未检测到清晰语音。" && !dreamImage && (
            <button 
              onClick={handleReconstruct}
              disabled={isProcessing}
              className="mt-6 w-full py-4 bg-[#FFB7C5] text-white sketch-border font-hand text-lg hover:bg-pink-400 transition-all"
            >
              ✨ 生成梦境画作并存档
            </button>
          )}
        </div>
      )}

      {dreamImage && (
        <div className="space-y-4 animate-in zoom-in-95">
          <div className="sketch-border overflow-hidden bg-white p-2">
            <img src={dreamImage} alt="Dream" className="w-full aspect-square object-cover sketch-border" />
          </div>
        </div>
      )}
    </div>
  );
};

export default SleepRecorder;
