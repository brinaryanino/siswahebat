"use client";

import React from "react";
import {
  useRfidKeyboard,
  type RfidListenerStatus,
  type RfidScanMeta,
} from "@/hooks/useRfidKeyboard";

interface RfidInputListenerProps {
  enabled?: boolean;
  expectedLength?: number;
  enterSuffix?: boolean;
  scanTimeoutMs?: number;
  duplicateProtectionMs?: number;
  onScan: (uid: string, meta: RfidScanMeta) => void;
  onInvalidScan?: (raw: string, meta: RfidScanMeta) => void;
  onStatusChange?: (status: RfidListenerStatus) => void;
  className?: string;
}

/**
 * Dedicated hidden/accessible input component for USB HID Keyboard Wedge RFID readers.
 * Keeps focus safely without interfering with other forms, search inputs, or modals.
 */
export function RfidInputListener({
  enabled = true,
  expectedLength = 10,
  enterSuffix = true,
  scanTimeoutMs = 150,
  duplicateProtectionMs = 3000,
  onScan,
  onInvalidScan,
  className,
}: RfidInputListenerProps) {
  const {
    inputRef,
    bufferValue,
    isFocused,
    setIsFocused,
    focusInput,
    handleKeyDown,
  } = useRfidKeyboard({
    enabled,
    expectedLength,
    enterSuffix,
    scanTimeoutMs,
    duplicateProtectionMs,
    onScan,
    onInvalidScan,
  });

  return (
    <div className={className}>
      <input
        ref={inputRef}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        aria-label="Input Pembaca Kartu RFID USB"
        value={bufferValue}
        onChange={() => {
          // Controlled via onKeyDown for accurate Enter-suffix & timeout handling
        }}
        onKeyDown={handleKeyDown}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        className="sr-only"
      />
      {enabled && !isFocused && (
        <button
          type="button"
          onClick={focusInput}
          className="text-xs font-medium text-amber-300 underline hover:text-amber-200 cursor-pointer"
        >
          Fokus input RFID terlepas — klik di sini untuk mengaktifkan kembali
        </button>
      )}
    </div>
  );
}
