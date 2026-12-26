import { useCallback, useRef, useState } from "react";

// Browser Web Speech API types are loose; declare minimal shape
type SpeechRecognitionType = any;

export function useTamilSpeech() {
  const [listening, setListening] = useState(false);
  const [supported] = useState(() => {
    if (typeof window === "undefined") return false;
    return !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
  });
  const recRef = useRef<SpeechRecognitionType | null>(null);

  const start = useCallback(
    (onResult: (text: string) => void, onError?: (msg: string) => void) => {
      if (!supported) {
        onError?.("உங்கள் சாதனத்தில் குரல் ஆதரவு இல்லை");
        return;
      }
      const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const rec = new SR();
      rec.lang = "ta-IN";
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.continuous = false;

      rec.onstart = () => setListening(true);
      rec.onend = () => setListening(false);
      rec.onerror = (e: any) => {
        setListening(false);
        onError?.(e.error || "பிழை");
      };
      rec.onresult = (e: any) => {
        const text = e.results?.[0]?.[0]?.transcript ?? "";
        if (text) onResult(text);
      };

      recRef.current = rec;
      try {
        rec.start();
      } catch {
        setListening(false);
      }
    },
    [supported]
  );

  const stop = useCallback(() => {
    try {
      recRef.current?.stop();
    } catch {}
    setListening(false);
  }, []);

  const speak = useCallback((text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ta-IN";
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  }, []);

  return { listening, supported, start, stop, speak };
}
