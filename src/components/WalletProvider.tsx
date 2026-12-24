"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { connect as connectWallet, currentAddress } from "@/lib/wallet";
import { useI18n } from "./I18nProvider";

interface WalletState {
  address: string | null;
  connecting: boolean;
  error: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
}

const WalletContext = createContext<WalletState | null>(null);

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  const [address, setAddress] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Restore a previous connection without a popup.
  useEffect(() => {
    currentAddress()
      .then(setAddress)
      .catch(() => setAddress(null));
  }, []);

  const connect = useCallback(async () => {
    setConnecting(true);
    setError(null);
    try {
      setAddress(await connectWallet());
    } catch (e) {
      setError(e instanceof Error ? e.message : t("nav.walletError"));
    } finally {
      setConnecting(false);
    }
  }, [t]);

  const disconnect = useCallback(() => setAddress(null), []);

  return (
    <WalletContext.Provider value={{ address, connecting, error, connect, disconnect }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used inside WalletProvider");
  return ctx;
}
