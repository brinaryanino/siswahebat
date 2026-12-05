"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type RfidListenerStatus =
  | "Ready to Scan"
  | "Waiting for Card"
  | "Card Detected"
  | "Processing"
  | "Invalid Card";

export interface RfidScanMeta {
  uid: string;
  digitCount: number;
  hasEnterSuffix: boolean;
  receivedAt: string;
  isValid: boolean;
  error?: string;
}

export interface UseRfidKeyboardOptions {
  expectedLength?: number;
  enterSuffix?: boolean;
  scanTimeoutMs?: number;
  duplicateProtectionMs?: number;
  enabled?: boolean;
  onScan: (uid: string, meta: RfidScanMeta) => void;
  onInvalidScan?: (raw: string, meta: RfidScanMeta) => void;
}

/**
 * Reusable hook for USB HID Keyboard Wedge RFID readers (e.g., Electron EL-125R04).
 * Supports both Enter-suffix mode and timeout-based completion without polluting global window listeners.
 */
export function useRfidKeyboard({
  expectedLength = 10,
  enterSuffix = true,
  scanTimeoutMs = 150,
  duplicateProtectionMs = 3000,
  enabled = true,
  onScan,
  onInvalidScan,
}: UseRfidKeyboardOptions) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const bufferRef = useRef<string>("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastScanRef = useRef<{ uid: string; time: number } | null>(null);

  const [status, setStatus] = useState<RfidListenerStatus>("Ready to Scan");
  const [bufferValue, setBufferValue] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const focusInput = useCallback(() => {
    if (!enabled) return;
    requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true });
    });
  }, [enabled]);

  const finalizeBuffer = useCallback(
    (hasEnterSuffix: boolean) => {
      clearTimer();
      const raw = bufferRef.current.trim();
      bufferRef.current = "";
      setBufferValue("");

      if (!raw) return;

      const receivedAt = new Date().toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });

      const isNumeric = /^\d+$/.test(raw);
      const isValidLength = raw.length === expectedLength;
      const isValid = isNumeric && isValidLength;

      const meta: RfidScanMeta = {
        uid: raw,
        digitCount: raw.length,
        hasEnterSuffix,
        receivedAt,
        isValid,
        error: !isNumeric
          ? "UID harus berupa angka (0-9)."
          : !isValidLength
          ? `UID harus ${expectedLength} digit (diterima ${raw.length} digit).`
          : undefined,
      };

      if (!isValid) {
        setStatus("Invalid Card");
        onInvalidScan?.(raw, meta);
        focusInput();
        return;
      }

      // Frontend duplicate-tap protection within configured window
      const now = Date.now();
      if (
        lastScanRef.current &&
        lastScanRef.current.uid === raw &&
        now - lastScanRef.current.time < duplicateProtectionMs
      ) {
        focusInput();
        return;
      }

      lastScanRef.current = { uid: raw, time: now };
      setStatus("Card Detected");
      onScan(raw, meta);
      focusInput();
    },
    [clearTimer, duplicateProtectionMs, expectedLength, focusInput, onInvalidScan, onScan]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (!enabled) return;

      if (e.key === "Enter") {
        e.preventDefault();
        if (enterSuffix || bufferRef.current.length > 0) {
          finalizeBuffer(true);
        }
        return;
      }

      // Ignore modifier/control keys
      if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) {
        return;
      }

      e.preventDefault();
      bufferRef.current += e.key;
      setBufferValue(bufferRef.current);
      setStatus("Waiting for Card");

      clearTimer();
      timerRef.current = setTimeout(() => {
        finalizeBuffer(false);
      }, scanTimeoutMs);
    },
    [clearTimer, enabled, enterSuffix, finalizeBuffer, scanTimeoutMs]
  );

  useEffect(() => {
    if (enabled) {
      focusInput();
    }
    return () => {
      clearTimer();
    };
  }, [clearTimer, enabled, focusInput]);

  return {
    inputRef,
    status,
    setStatus,
    bufferValue,
    isFocused,
    setIsFocused,
    focusInput,
    handleKeyDown,
  };
}
