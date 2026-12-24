"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import {
  connect as connectWallet,
  currentAddress,
  DEFAULT_WALLET_ID,
  disconnectWallet,
  getStoredWalletId,
  getWalletOption,
  setStoredWalletId,
  SUPPORTED_WALLETS,
  type WalletId,
  type WalletOption,
} from "@/lib/wallet";

interface WalletState {
  address: string | null;
  walletId: WalletId;
  walletName: string;
  wallets: readonly WalletOption[];
  connecting: boolean;
  error: string | null;
  selectWallet: (id: WalletId) => void;
  connect: () => Promise<void>;
  disconnect: () => void;
}

const WalletContext = createContext<WalletState | null>(null);
const walletListeners = new Set<() => void>();

function subscribeWallet(cb: () => void) {
  walletListeners.add(cb);
  return () => void walletListeners.delete(cb);
}

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const walletId = useSyncExternalStore(
    subscribeWallet,
    getStoredWalletId,
    () => DEFAULT_WALLET_ID,
  );
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    currentAddress()
      .then(setAddress)
      .catch(() => setAddress(null));
  }, []);

  const selectWallet = useCallback(
    (nextId: WalletId) => {
      setStoredWalletId(nextId);
      walletListeners.forEach((cb) => cb());
      setError(null);
      if (nextId !== walletId && address !== null) {
        setAddress(null);
        void disconnectWallet();
      }
    },
    [address, walletId],
  );

  const connect = useCallback(async () => {
    setConnecting(true);
    setError(null);
    try {
      setAddress(await connectWallet(walletId));
      walletListeners.forEach((cb) => cb());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not connect wallet");
    } finally {
      setConnecting(false);
    }
  }, [walletId]);

  const disconnect = useCallback(() => {
    setAddress(null);
    setError(null);
    void disconnectWallet();
  }, []);

  const walletName = getWalletOption(walletId).name;

  return (
    <WalletContext.Provider
      value={{
        address,
        walletId,
        walletName,
        wallets: SUPPORTED_WALLETS,
        connecting,
        error,
        selectWallet,
        connect,
        disconnect,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used inside WalletProvider");
  return ctx;
}
