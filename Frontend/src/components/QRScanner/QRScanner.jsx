import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera,
  XCircle,
  X,
  Flashlight,
  FlashlightOff,
  SwitchCamera,
  Loader2
} from "lucide-react";
import QrScanner from "qr-scanner";
import { showToast } from "../../utils/toastBus.js"; // Adjust path as needed

const BEEP_COOLDOWN_MS = 900;
const SCAN_COOLDOWN_MS = 2000; 

export default function QRScanner({
  title = "Scan QR",
  subtitle = "Position the QR code inside the frame",
  onScan,
  onClose,
  isProcessing = false,
  error = "",
}) {
  const videoRef = useRef(null);
  const scannerRef = useRef(null);

  const beepRef = useRef(null);
  const audioContextRef = useRef(null);

  const scanLockRef = useRef(false);
  const lastQrRef = useRef(null);
  const lastBeepAtRef = useRef(0);
  const scanSessionRef = useRef(0);
  const mountedRef = useRef(false);

  const [loadingCamera, setLoadingCamera] = useState(true);
  const [cameraFacing, setCameraFacing] = useState("environment");
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);

  // Lock body scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    const audio = new Audio("/beep.mp3");
    audio.preload = "auto";
    audio.volume = 0.8;
    beepRef.current = audio;

    return () => {
      mountedRef.current = false;
      try {
        beepRef.current?.pause();
        beepRef.current = null;
      } catch {
        // 
      }
      try {
        if (audioContextRef.current) {
          audioContextRef.current.close?.();
          audioContextRef.current = null;
        }
      } catch {
        // 
      }
    };
  }, []);

  const playFallbackBeep = useCallback(() => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioContextRef.current) {
        audioContextRef.current = new AudioCtx();
      }
      const ctx = audioContextRef.current;
      if (ctx.state === "suspended") {
        ctx.resume?.().catch(() => {});
      }
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = 880;
      gainNode.gain.value = 0.04;
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      oscillator.start();
      window.setTimeout(() => {
        try {
          oscillator.stop();
          oscillator.disconnect();
          gainNode.disconnect();
        } catch {
          // 
        }
      }, 120);
    } catch {
      // 
    }
  }, []);

  const playBeep = useCallback(async () => {
    const now = Date.now();
    if (now - lastBeepAtRef.current < BEEP_COOLDOWN_MS) return;
    lastBeepAtRef.current = now;
    try {
      const audio = beepRef.current;
      if (!audio) {
        playFallbackBeep();
        return;
      }
      audio.pause();
      audio.currentTime = 0;
      const playPromise = audio.play();
      if (playPromise?.catch) {
        await playPromise;
      }
    } catch {
      playFallbackBeep();
    }
  }, [playFallbackBeep]);

  const stopScanner = useCallback(async () => {
    const scanner = scannerRef.current;
    if (!scanner) return;
    try { await scanner.stop?.(); } catch {
      // 
    }
    try { scanner.destroy?.(); } catch {
      // 
    }
    scannerRef.current = null;
  }, []);

  const checkTorchSupport = useCallback(() => {
    try {
      const videoEl = videoRef.current;
      if (!videoEl) return;
      const stream = videoEl.srcObject;
      if (!stream) return;
      const track = stream.getVideoTracks?.()?.[0];
      if (!track) return;
      const caps = track.getCapabilities?.();
      const supported = Boolean(caps?.torch);
      setTorchSupported(supported);
      if (!supported) setTorchOn(false);
    } catch {
      setTorchSupported(false);
      setTorchOn(false);
    }
  }, []);

  const toggleTorch = async () => {
    try {
      const videoEl = videoRef.current;
      if (!videoEl) return;
      const stream = videoEl.srcObject;
      if (!stream) return;
      const track = stream.getVideoTracks?.()?.[0];
      if (!track) return;
      const caps = track.getCapabilities?.();
      if (!caps?.torch) {
        showToast({ type: "error", message: "Torch not supported" });
        setTorchSupported(false);
        setTorchOn(false);
        return;
      }
      const nextTorch = !torchOn;
      await track.applyConstraints({ advanced: [{ torch: nextTorch }] });
      setTorchOn(nextTorch);
    } catch {
      showToast({ type: "error", message: "Unable to toggle torch." });
    }
  };

  const startScanner = useCallback(async () => {
    const sessionId = ++scanSessionRef.current;
    try {
      setLoadingCamera(true);
      scanLockRef.current = false;
      lastQrRef.current = null;

      if (!videoRef.current) {
        setLoadingCamera(false);
        return;
      }

      await stopScanner();

      const scanner = new QrScanner(
        videoRef.current,
        async (scanResult) => {
          const qrText = scanResult?.data;
          if (!qrText || isProcessing) return;
          if (scanSessionRef.current !== sessionId) return;
          if (scanLockRef.current) return;
          if (lastQrRef.current === qrText) return;

          scanLockRef.current = true;
          lastQrRef.current = qrText;

          await playBeep();
          
          if (typeof onScan === "function") {
            onScan(qrText);
          }

          window.setTimeout(() => {
            if (mountedRef.current) {
              scanLockRef.current = false;
              lastQrRef.current = null;
            }
          }, SCAN_COOLDOWN_MS);
        },
        {
          highlightScanRegion: false,
          highlightCodeOutline: false,
          maxScansPerSecond: 5,
          preferredCamera: cameraFacing,
        }
      );

      scannerRef.current = scanner;
      await scanner.start();

      if (scanSessionRef.current === sessionId) {
        window.setTimeout(() => {
          if (scanSessionRef.current === sessionId) checkTorchSupport();
        }, 250);
        setLoadingCamera(false);
      } else {
        await stopScanner();
      }
    } catch {
      if (scanSessionRef.current === sessionId) {
        showToast({ type: "error", message: "Camera access denied." });
        setLoadingCamera(false);
      }
    }
  }, [cameraFacing, checkTorchSupport, isProcessing, onScan, playBeep, stopScanner]);

  useEffect(() => {
    const initTimer = setTimeout(() => startScanner(), 0);
    return () => {
      clearTimeout(initTimer);
      stopScanner();
    };
  }, [cameraFacing, startScanner, stopScanner]);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 sm:p-6">
        {/* Blurred Dark Backdrop (Click to close) */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm cursor-pointer"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-md bg-white dark:bg-gray-900 rounded-3xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-800 flex flex-col"
        >
          {/* Header */}
          <div className="p-5 border-b border-gray-100 dark:border-gray-800 flex items-start justify-between bg-white dark:bg-gray-900 z-10">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                <Camera size={20} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white leading-tight">
                  {title}
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  {subtitle}
                </p>
              </div>
            </div>
            
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Camera Viewport */}
          <div className="relative bg-black w-full aspect-[4/3] sm:aspect-square flex items-center justify-center overflow-hidden">
            {loadingCamera && (
              <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-black/80 text-white">
                <Loader2 className="h-8 w-8 animate-spin mb-3 text-blue-500" />
                <span className="text-sm font-medium">Accessing Camera...</span>
              </div>
            )}

            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              muted
              playsInline
            />

            {/* Target Reticle Overlay */}
            {!loadingCamera && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="relative w-[65%] max-w-[280px] aspect-square border border-white/20 rounded-3xl shadow-[0_0_0_9999px_rgba(0,0,0,0.4)]">
                  {/* Corner accents */}
                  <div className="absolute -top-1 -left-1 w-8 h-8 border-l-4 border-t-4 border-blue-500 rounded-tl-2xl" />
                  <div className="absolute -top-1 -right-1 w-8 h-8 border-r-4 border-t-4 border-blue-500 rounded-tr-2xl" />
                  <div className="absolute -bottom-1 -left-1 w-8 h-8 border-l-4 border-b-4 border-blue-500 rounded-bl-2xl" />
                  <div className="absolute -bottom-1 -right-1 w-8 h-8 border-r-4 border-b-4 border-blue-500 rounded-br-2xl" />

                  {/* Laser Animation */}
                  {!isProcessing && (
                    <motion.div
                      initial={{ y: 0, opacity: 0.8 }}
                      animate={{ y: ["0%", "95%", "0%"] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                      className="absolute left-2 right-2 top-2 h-0.5 rounded-full bg-blue-500 shadow-[0_0_12px_2px_rgba(59,130,246,0.8)]"
                    />
                  )}
                </div>
              </div>
            )}

            {/* Processing Overlay */}
            {isProcessing && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/70 backdrop-blur-sm text-white">
                 <Loader2 className="w-10 h-10 animate-spin text-blue-500 mb-3" />
                 <p className="font-semibold tracking-wide animate-pulse">Processing Data...</p>
              </div>
            )}
          </div>

          {/* Controls & Errors */}
          <div className="bg-gray-50 dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 flex flex-col z-10">
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="px-5 pt-4 pb-1"
              >
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 text-red-700 dark:text-red-400">
                  <XCircle size={18} className="shrink-0 mt-0.5" />
                  <p className="text-sm font-medium leading-tight">{error}</p>
                </div>
              </motion.div>
            )}

            <div className="p-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setCameraFacing((prev) => (prev === "environment" ? "user" : "environment"))}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all font-medium text-sm"
              >
                <SwitchCamera size={18} />
                Flip Camera
              </button>

              <button
                type="button"
                disabled={!torchSupported}
                onClick={toggleTorch}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border transition-all font-medium text-sm
                  ${
                    torchSupported
                      ? "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                      : "bg-gray-100 dark:bg-gray-900/50 border-gray-200 dark:border-gray-800 text-gray-400 cursor-not-allowed"
                  }`}
              >
                {torchOn ? <FlashlightOff size={18} /> : <Flashlight size={18} />}
                {torchOn ? "Torch Off" : "Torch On"}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}