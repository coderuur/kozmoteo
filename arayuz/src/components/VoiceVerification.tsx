'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { getApiUrl } from '../lib/api';
import { playTone, playCosmicChime } from '../lib/audio';

interface VoiceVerificationProps {
  userGender: 'male' | 'female';
  vector: number[];
  onVerified: () => void;
  onChangeGender?: () => void;
  soundEnabled: boolean;
}

const CHALLENGE_TEMPLATES = [
  'Ben Kozmos yolcusuyum, sesim bugün {CODE} frekansında canlıdır.',
  'Bu ses kaydı bana aittir, canlı doğrulama kodum {CODE}.',
  'Zihnim açık ve sesim gerçek, doğrulama kodum {CODE}.',
];

function encodeMonoWav(samples: Float32Array, sampleRate: number): Blob {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true);  // PCM format
  view.setUint16(22, 1, true);  // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true); // 16-bit
  writeString(36, 'data');
  view.setUint32(40, samples.length * 2, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

async function convertBlobToPcmWav(rawBlob: Blob): Promise<{ blob: Blob; filename: string }> {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) throw new Error('no_audio_ctx');
    const ctx = new AudioCtx();
    const arrBuf = await rawBlob.arrayBuffer();
    const audioBuffer = await ctx.decodeAudioData(arrBuf.slice(0));
    const channelData = audioBuffer.getChannelData(0);
    const wavBlob = encodeMonoWav(channelData, audioBuffer.sampleRate);
    await ctx.close().catch(() => {});
    return { blob: wavBlob, filename: 'ses_kaydi.wav' };
  } catch {
    const mime = (rawBlob.type || 'audio/webm').split(';')[0];
    const ext = mime.includes('mp4') ? '.m4a' : mime.includes('ogg') ? '.ogg' : '.webm';
    return { blob: rawBlob, filename: `ses_kaydi${ext}` };
  }
}

export const VoiceVerification: React.FC<VoiceVerificationProps> = ({
  userGender,
  vector,
  onVerified,
  onChangeGender,
  soundEnabled
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [micLevel, setMicLevel] = useState(0);
  const [voiceStatus, setVoiceStatus] = useState<'idle' | 'recording' | 'verifying' | 'verified' | 'error'>('idle');
  const [voiceMessage, setVoiceMessage] = useState('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const meterRafRef = useRef<number | null>(null);
  const meterCtxRef = useRef<AudioContext | null>(null);

  const challengePhrase = useMemo(() => {
    const code = Array.from({ length: 4 }, () => Math.floor(Math.random() * 9) + 1).join(' - ');
    const tpl = CHALLENGE_TEMPLATES[Math.floor(Math.random() * CHALLENGE_TEMPLATES.length)];
    return tpl.replace('{CODE}', code);
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingSeconds((sec) => sec + 1);
      }, 1000);
    } else {
      setRecordingSeconds(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRecording]);

  const stopMeter = () => {
    if (meterRafRef.current) {
      cancelAnimationFrame(meterRafRef.current);
      meterRafRef.current = null;
    }
    if (meterCtxRef.current) {
      meterCtxRef.current.close().catch(() => {});
      meterCtxRef.current = null;
    }
    setMicLevel(0);
  };

  useEffect(() => {
    return () => stopMeter();
  }, []);

  const startRecording = async () => {
    try {
      setVoiceStatus('recording');
      setVoiceMessage('Mikrofon aktif. Lütfen aşağıdaki dinamik doğrulama cümlesini netçe oku:');
      audioChunksRef.current = [];

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Canlı ses seviyesi göstergesi
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          meterCtxRef.current = ctx;
          const src = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          src.connect(analyser);
          const data = new Uint8Array(analyser.frequencyBinCount);
          const updateMeter = () => {
            analyser.getByteTimeDomainData(data);
            let sum = 0;
            for (let i = 0; i < data.length; i++) {
              const v = (data[i] - 128) / 128;
              sum += v * v;
            }
            const rms = Math.sqrt(sum / data.length);
            setMicLevel(Math.min(100, Math.round(rms * 380)));
            meterRafRef.current = requestAnimationFrame(updateMeter);
          };
          updateMeter();
        }
      } catch {}

      const preferredMime =
        typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
          ? 'audio/webm;codecs=opus'
          : typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('audio/mp4')
            ? 'audio/mp4'
            : '';

      const recorder = preferredMime ? new MediaRecorder(stream, { mimeType: preferredMime }) : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stopMeter();
        stream.getTracks().forEach((t) => t.stop());
        const rawBlob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const prepared = await convertBlobToPcmWav(rawBlob);
        await sendVoiceToBackend(prepared.blob, prepared.filename);
      };

      recorder.start();
      setIsRecording(true);
      playTone(440, 'triangle', 0.35, soundEnabled);
    } catch (err) {
      console.error(err);
      stopMeter();
      setVoiceStatus('error');
      setVoiceMessage('Mikrofon izni alınamadı. Tarayıcı adres çubuğundan mikrofon izni verip tekrar dene.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setVoiceStatus('verifying');
      setVoiceMessage('Temel frekans (F0) ve canlılık spektrumu analiz ediliyor...');
    }
  };

  const sendVoiceToBackend = async (blob: Blob, filename: string) => {
    try {
      const formData = new FormData();
      formData.append('file', blob, filename);
      formData.append('gender', userGender);
      formData.append('username', 'KozmosYolcu');
      formData.append('vector', JSON.stringify(vector));

      const response = await fetch(`${getApiUrl()}/api/verify-and-register`, {
        method: 'POST',
        body: formData
      });

      const data = await response.json().catch(() => ({}));
      if (response.ok && data.status === 'success') {
        setVoiceStatus('verified');
        setVoiceMessage(data.message || 'Ses canlılık doğrulaması başarıyla tamamlandı!');
        playCosmicChime(soundEnabled);
      } else {
        setVoiceStatus('error');
        setVoiceMessage(data.detail || 'Ses doğrulaması tamamlanamadı. Lütfen daha net okuyup tekrar dene.');
      }
    } catch {
      setVoiceStatus('error');
      setVoiceMessage('Doğrulama sunucusuna şu an ulaşılamadı. Birkaç saniye sonra tekrar dene.');
    }
  };

  return (
    <div style={{ backgroundColor: '#0a0a0c', border: '1px solid rgba(214, 180, 108, 0.45)', borderRadius: '10px', padding: '20px', textAlign: 'center' }}>
      <h4 style={{ color: '#ead29c', marginBottom: '6px', fontSize: '14px', letterSpacing: '1px' }}>
        SESLİ CANLILIK VE AKUSTİK DOĞRULAMA (F0)
      </h4>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', marginBottom: '12px', padding: '4px 12px', borderRadius: '999px', backgroundColor: '#12101a', border: '1px solid rgba(214, 180, 108, 0.28)', fontSize: '11.5px', color: '#cbd5e1' }}>
        <span>
          Seçilen Profil: <strong style={{ color: '#ead29c' }}>{userGender === 'male' ? 'Erkek (70–185 Hz)' : 'Kadın (152–330 Hz)'}</strong>
        </span>
        {onChangeGender && voiceStatus !== 'verified' && !isRecording && (
          <button
            type="button"
            onClick={onChangeGender}
            style={{ background: 'transparent', border: 'none', color: '#94a3b8', fontSize: '11px', textDecoration: 'underline', cursor: 'pointer', padding: 0 }}
          >
            Değiştir
          </button>
        )}
      </div>
      <p style={{ fontSize: '12px', color: '#9e99a8', marginBottom: '14px', lineHeight: 1.5 }}>
        Sahte profilleri ve kayıt tekrarını engellemek için sana özel üretilen bu cümleyi mikrofona oku. Ses kaydın analiz sonrası anında silinir.
      </p>

      <div style={{ padding: '14px', backgroundColor: '#12101a', border: '1px dashed rgba(214, 180, 108, 0.45)', borderRadius: '8px', marginBottom: '18px', fontStyle: 'italic', color: '#f2efe9', fontSize: '14px', lineHeight: '1.6' }}>
        &ldquo;{challengePhrase}&rdquo;
      </div>

      {voiceStatus !== 'verified' ? (
        <div>
          {!isRecording ? (
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={startRecording}
                disabled={voiceStatus === 'verifying'}
                style={{ padding: '12px 24px', backgroundColor: '#d6b46c', color: '#09080d', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: voiceStatus === 'verifying' ? 'wait' : 'pointer', fontSize: '13.5px' }}
              >
                {voiceStatus === 'verifying' ? 'Analiz Ediliyor...' : 'Kaydı Başlat ve Oku'}
              </button>
            </div>
          ) : (
            <div>
              <p style={{ color: '#c97a63', fontWeight: 'bold', marginBottom: '10px', fontSize: '13px' }} className="pulse-fast">
                Dinleniyor... ({recordingSeconds} sn)
              </p>
              {/* Canlı mikrofon seviye çubuğu */}
              <div style={{ width: '100%', maxWidth: '260px', height: '6px', backgroundColor: '#181523', borderRadius: '4px', margin: '0 auto 14px auto', overflow: 'hidden' }}>
                <div style={{ width: `${Math.max(6, micLevel)}%`, height: '100%', backgroundColor: '#d6b46c', transition: 'width 0.08s linear' }} />
              </div>
              <button
                type="button"
                onClick={stopRecording}
                style={{ padding: '12px 24px', backgroundColor: '#c97a63', color: '#09080d', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', fontSize: '13.5px' }}
              >
                Kaydı Bitir ve Analiz Et
              </button>
            </div>
          )}
          {voiceMessage && (
            <p style={{ fontSize: '12px', color: voiceStatus === 'error' ? '#fca5a5' : '#ead29c', marginTop: '12px', lineHeight: 1.5 }}>
              {voiceMessage}
            </p>
          )}
        </div>
      ) : (
        <div>
          <div style={{ color: '#6fa894', fontSize: '13.5px', fontWeight: 600, marginBottom: '16px', lineHeight: 1.5 }}>
            ✓ {voiceMessage}
          </div>
          <button
            type="button"
            onClick={onVerified}
            style={{ padding: '12px 24px', backgroundColor: '#d6b46c', color: '#09080d', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', fontSize: '13.5px' }}
          >
            Devam Et (Yönelim Belirle)
          </button>
        </div>
      )}
    </div>
  );
};
