import type { ModuleInterface } from "@creit.tech/stellar-wallets-kit/types";
import { config, networkPassphrase } from "./config";

export class WalletError extends Error {}

export type WalletId = "varial" | "xbull" | "albedo" | "lobstr";

export interface WalletOption {
  id: WalletId;
  name: string;
  domain: string;
  url: string;
}

export const DEFAULT_WALLET_ID: WalletId = "varial";
export const WALLET_STORAGE_KEY = "remitsure.walletId";

export const SUPPORTED_WALLETS: readonly WalletOption[] = [
  { id: "varial", name: "Freighter", domain: "freighter.app", url: "https://freighter.app" },
  { id: "xbull", name: "xBull", domain: "xbull.app", url: "https://xbull.app" },
  { id: "albedo", name: "Albedo", domain: "albedo.link", url: "https://albedo.link" },
  { id: "lobstr", name: "LOBSTR", domain: "lobstr.co", url: "https://lobstr.co" },
];

export function isWalletId(value: string | null | undefined): value is WalletId {
  return SUPPORTED_WALLETS.some((w) => w.id === value);
}

export function getWalletOption(id?: string | null): WalletOption {
  return SUPPORTED_WALLETS.find((w) => w.id === id) ?? SUPPORTED_WALLETS[0]!;
}

export function getStoredWalletId(): WalletId {
  if (typeof window === "undefined") return DEFAULT_WALLET_ID;
  try {
    const stored = window.localStorage.getItem(WALLET_STORAGE_KEY);
    return isWalletId(stored) ? stored : DEFAULT_WALLET_ID;
  } catch {
    return DEFAULT_WALLET_ID;
  }
}

export function setStoredWalletId(id: WalletId): WalletId {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(WALLET_STORAGE_KEY, id);
    } catch {
      // Ignore blocked storage in private browsing modes.
    }
  }
  return id;
}

export interface KitAdapter {
  readonly selectedModule: ModuleInterface;
  setWallet(id: string): void;
  getAddress(): Promise<{ address: string }>;
  fetchAddress(): Promise<{ address: string }>;
  signTransaction(
    xdr: string,
    opts?: { networkPassphrase?: string; address?: string },
  ): Promise<{ signedTxXdr: string; signerAddress?: string }>;
  disconnect(): Promise<void>;
}

type KitLoader = (selectedWalletId: WalletId) => Promise<KitAdapter | null>;

let kitPromise: Promise<KitAdapter | null> | null = null;
let customLoader: KitLoader | null = null;

async function defaultKitLoader(selectedWalletId: WalletId): Promise<KitAdapter | null> {
  if (typeof window === "undefined") return null;
  if (!kitPromise) {
    kitPromise = (async () => {
      const [
        { StellarWalletsKit },
        { Networks },
        { VarialModule },
        { xBullModule },
        { AlbedoModule },
        { LobstrModule },
      ] = await Promise.all([
        import("@creit.tech/stellar-wallets-kit/sdk"),
        import("@creit.tech/stellar-wallets-kit/types"),
        import("@creit.tech/stellar-wallets-kit/modules/varial"),
        import("@creit.tech/stellar-wallets-kit/modules/xbull"),
        import("@creit.tech/stellar-wallets-kit/modules/albedo"),
        import("@creit.tech/stellar-wallets-kit/modules/lobstr"),
      ]);
      StellarWalletsKit.init({
        network: config.network === "mainnet" ? Networks.PUBLIC : Networks.TESTNET,
        selectedWalletId,
        modules: [new VarialModule(), new xBullModule(), new AlbedoModule(), new LobstrModule()],
      });
      return StellarWalletsKit;
    })();
  }
  const kit = await kitPromise;
  kit?.setWallet(selectedWalletId);
  return kit;
}

async function getKit(walletId?: WalletId): Promise<KitAdapter | null> {
  const targetId = walletId ? setStoredWalletId(walletId) : getStoredWalletId();
  const loader = customLoader ?? defaultKitLoader;
  return loader(targetId);
}

export function __setKitLoaderForTests(loader: KitLoader | null): void {
  customLoader = loader;
  kitPromise = null;
}

function toErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message;
  if (typeof err === "object" && err !== null && "message" in err) {
    const msg = (err as { message?: unknown }).message;
    if (typeof msg === "string" && msg.trim().length > 0) return msg;
  }
  return fallback;
}

export async function hasFreighter(): Promise<boolean> {
  const kit = await getKit("varial");
  if (!kit) return false;
  return kit.selectedModule.isAvailable();
}

/** Address if the user already connected or approved this site, otherwise null. Never shows a popup. */
export async function currentAddress(): Promise<string | null> {
  const selected = getStoredWalletId();
  const kit = await getKit(selected);
  if (!kit) return null;
  try {
    const { address } = await kit.getAddress();
    if (address) return address;
  } catch {
    // Fall through to silent check for Freighter when no cached kit session exists.
  }
  if (selected === "varial") {
    try {
      if (!(await kit.selectedModule.isAvailable())) return null;
      const { address } = await kit.selectedModule.getAddress({ skipRequestAccess: true });
      return address || null;
    } catch {
      return null;
    }
  }
  return null;
}

export async function connect(walletId?: WalletId): Promise<string> {
  const chosenId = walletId ? setStoredWalletId(walletId) : getStoredWalletId();
  const option = getWalletOption(chosenId);
  const kit = await getKit(chosenId);
  if (!kit) throw new WalletError("Wallets can only be connected in the browser.");

  const available = await kit.selectedModule.isAvailable().catch(() => false);
  if (!available) {
    throw new WalletError(
      `${option.name} is not installed. Get it at ${option.domain} and refresh.`,
    );
  }
  try {
    const res = await kit.fetchAddress();
    if (!res.address) throw new WalletError("Access was denied");
    return res.address;
  } catch (err) {
    if (err instanceof WalletError) throw err;
    throw new WalletError(toErrorMessage(err, "Access was denied"));
  }
}

export async function signTransaction(xdr: string, address: string): Promise<string> {
  const kit = await getKit();
  if (!kit) throw new WalletError("Wallets can only sign transactions in the browser.");
  try {
    const res = await kit.signTransaction(xdr, { networkPassphrase, address });
    if (!res.signedTxXdr) throw new WalletError("Signing was rejected");
    return res.signedTxXdr;
  } catch (err) {
    if (err instanceof WalletError) throw err;
    throw new WalletError(toErrorMessage(err, "Signing was rejected"));
  }
}

export async function disconnectWallet(): Promise<void> {
  const kit = await getKit();
  await kit?.disconnect().catch(() => undefined);
}

/** Testnet only: ask friendbot for free test XLM so a new wallet can transact. */
export async function fundWithFriendbot(address: string): Promise<void> {
  if (config.network !== "testnet") throw new WalletError("Friendbot only works on testnet");
  const res = await fetch(`https://friendbot.stellar.org/?addr=${encodeURIComponent(address)}`);
  // 400 means the account already exists, which is fine for our purpose.
  if (!res.ok && res.status !== 400) throw new WalletError("Friendbot is busy, try again shortly");
}
