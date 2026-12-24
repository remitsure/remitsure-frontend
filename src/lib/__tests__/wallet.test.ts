import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { ModuleInterface } from "@creit.tech/stellar-wallets-kit/types";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { networkPassphrase } from "../config";
import {
  __setKitLoaderForTests,
  connect,
  currentAddress,
  DEFAULT_WALLET_ID,
  disconnectWallet,
  getStoredWalletId,
  hasFreighter,
  type KitAdapter,
  setStoredWalletId,
  signTransaction,
  SUPPORTED_WALLETS,
  WALLET_STORAGE_KEY,
  WalletError,
  type WalletId,
} from "../wallet";

function makeMemoryWindow() {
  const store = new Map<string, string>();
  return {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    },
  };
}

function makeFakeKit(opts?: {
  available?: Partial<Record<WalletId, boolean>>;
  cachedAddress?: string | null;
  fetchedAddress?: string;
  silentFreighterAddress?: string;
  signedXdr?: string;
  signError?: unknown;
}) {
  let activeId: WalletId = DEFAULT_WALLET_ID;
  let memoryAddress: string | null = opts?.cachedAddress ?? null;
  const getAddressCalls: { id: WalletId; params?: { skipRequestAccess?: boolean } }[] = [];
  const signCalls: {
    id: WalletId;
    xdr: string;
    opts?: { networkPassphrase?: string; address?: string };
  }[] = [];
  let disconnected = 0;

  const moduleFor = (id: WalletId): ModuleInterface =>
    ({
      productId: id,
      productName: id,
      isAvailable: async () => opts?.available?.[id] ?? true,
      getAddress: async (params?: { skipRequestAccess?: boolean }) => {
        getAddressCalls.push({ id, params });
        if (params?.skipRequestAccess) {
          if (!opts?.silentFreighterAddress) throw new Error("not approved");
          return { address: opts.silentFreighterAddress };
        }
        return { address: opts?.fetchedAddress ?? `G_${id.toUpperCase()}_ADDR` };
      },
      signTransaction: async (
        xdr: string,
        sOpts?: { networkPassphrase?: string; address?: string },
      ) => {
        signCalls.push({ id, xdr, opts: sOpts });
        if (opts?.signError) throw opts.signError;
        return { signedTxXdr: opts?.signedXdr ?? `SIGNED_BY_${id.toUpperCase()}` };
      },
    }) as unknown as ModuleInterface;

  const adapter: KitAdapter = {
    get selectedModule() {
      return moduleFor(activeId);
    },
    setWallet(id: string) {
      activeId = id as WalletId;
    },
    async getAddress() {
      if (!memoryAddress) throw { code: -1, message: "No wallet has been connected." };
      return { address: memoryAddress };
    },
    async fetchAddress() {
      const res = await moduleFor(activeId).getAddress();
      memoryAddress = res.address;
      return res;
    },
    async signTransaction(xdr, sOpts) {
      return moduleFor(activeId).signTransaction(xdr, sOpts);
    },
    async disconnect() {
      disconnected += 1;
      memoryAddress = null;
    },
  };

  return { adapter, getAddressCalls, signCalls, getDisconnected: () => disconnected };
}

beforeEach(() => vi.stubGlobal("window", makeMemoryWindow()));
afterEach(() => {
  __setKitLoaderForTests(null);
  vi.unstubAllGlobals();
});

describe("wallet integration via Stellar Wallets Kit", () => {
  it("supports Freighter, xBull, Albedo and LOBSTR and remembers the chosen wallet", async () => {
    expect(SUPPORTED_WALLETS.map((w) => w.name)).toEqual([
      "Freighter",
      "xBull",
      "Albedo",
      "LOBSTR",
    ]);
    const fake = makeFakeKit();
    __setKitLoaderForTests(async (id) => (fake.adapter.setWallet(id), fake.adapter));

    for (const id of ["varial", "xbull", "albedo", "lobstr"] as const) {
      const addr = await connect(id);
      expect(addr).toBe(`G_${id.toUpperCase()}_ADDR`);
      expect(getStoredWalletId()).toBe(id);
      expect(window.localStorage.getItem(WALLET_STORAGE_KEY)).toBe(id);
      const signed = await signTransaction("UNSIGNED_XDR", addr);
      expect(signed).toBe(`SIGNED_BY_${id.toUpperCase()}`);
    }
    expect(fake.signCalls.at(-1)?.opts).toEqual({ networkPassphrase, address: "G_LOBSTR_ADDR" });
  });

  it("restores silent sessions without popups and reports missing browser extensions", async () => {
    const fake = makeFakeKit({
      available: { varial: false, lobstr: false },
      silentFreighterAddress: "G_SILENT_FREIGHTER",
    });
    __setKitLoaderForTests(async (id) => (fake.adapter.setWallet(id), fake.adapter));

    expect(await hasFreighter()).toBe(false);
    await expect(connect("varial")).rejects.toThrow(WalletError);
    await expect(connect("varial")).rejects.toThrow(
      "Freighter is not installed. Get it at freighter.app and refresh.",
    );

    setStoredWalletId("albedo");
    expect(await currentAddress()).toBeNull();
    expect(fake.getAddressCalls).toHaveLength(0);

    await connect("xbull");
    expect(await currentAddress()).toBe("G_XBULL_ADDR");
    await disconnectWallet();
    expect(fake.getDisconnected()).toBe(1);
    expect(await currentAddress()).toBeNull();
  });

  it("ensures no page component imports a wallet library directly", () => {
    const walk = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((ent) =>
        ent.isDirectory()
          ? walk(join(dir, ent.name))
          : ent.name.endsWith(".tsx")
            ? [join(dir, ent.name)]
            : [],
      );
    for (const file of walk(join(process.cwd(), "src", "app"))) {
      const src = readFileSync(file, "utf8");
      expect(src).not.toMatch(/@stellar\/freighter-api|@creit\.tech\/stellar-wallets-kit/);
    }
  });
});
