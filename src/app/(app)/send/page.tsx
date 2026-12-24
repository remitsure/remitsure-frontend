"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CategoryTag, VerifiedBadge } from "@/components/Badges";
import { useI18n } from "@/components/I18nProvider";
import { Notice } from "@/components/Notice";
import { TxError } from "@/components/TxError";
import { useWallet } from "@/components/WalletProvider";
import { api, type Payee } from "@/lib/api";
import { config } from "@/lib/config";
import { remitsure } from "@/lib/contract";
import { shortAddress, toUnits } from "@/lib/format";
import type { MessageKey } from "@/lib/i18n";

const deadlines: readonly { key: MessageKey; secs: number }[] = [
  { key: "send.deadline10m", secs: 600 },
  { key: "send.deadline7d", secs: 7 * 86_400 },
  { key: "send.deadline14d", secs: 14 * 86_400 },
  { key: "send.deadline30d", secs: 30 * 86_400 },
  { key: "send.deadline90d", secs: 90 * 86_400 },
];

export default function Send() {
  const { t } = useI18n();
  const router = useRouter();
  const { address, connect } = useWallet();
  const [payees, setPayees] = useState<Payee[] | null>(null);
  const [payee, setPayee] = useState("");
  const [amount, setAmount] = useState("");
  const [reference, setReference] = useState("");
  const [deadline, setDeadline] = useState(30 * 86_400);
  const [busy, setBusy] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [txError, setTxError] = useState<unknown>(null);

  useEffect(() => {
    const preselected = new URLSearchParams(window.location.search).get("payee");
    api
      .payees()
      .then((items) => {
        setPayees(items);
        if (preselected && items.some((p) => p.address === preselected)) setPayee(preselected);
      })
      .catch(() => {
        setPayees([]);
        setLoadFailed(true);
      });
  }, []);

  const selected = payees?.find((p) => p.address === payee);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!address) return connect();
    setError(null);
    let units: bigint;
    try {
      units = toUnits(amount);
    } catch (err) {
      return setError(err instanceof Error ? err.message : t("send.invalidAmount"));
    }
    setBusy(true);
    setTxError(null);
    try {
      const { value: id } = await remitsure.send(address, {
        payee,
        amount: units,
        reference: reference.trim(),
        expiresAt: Math.floor(Date.now() / 1000) + deadline,
      });
      router.push(`/r/${Number(id)}?new=1`);
    } catch (err) {
      setTxError(err);
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-3xl font-semibold">{t("send.title")}</h1>
      <p className="mt-2 text-muted">{t("send.subtitle")}</p>

      <form onSubmit={submit} className="mt-8 space-y-6 rounded-2xl border border-line bg-card p-6">
        <label className="block">
          <span className="text-sm font-medium">{t("send.payTo")}</span>
          <select
            value={payee}
            onChange={(e) => setPayee(e.target.value)}
            className="mt-1 w-full rounded-lg border border-line px-3 py-2"
            required
          >
            <option value="" disabled>
              {payees === null
                ? t("send.loadingPayees")
                : payees.length === 0
                  ? t("send.noPayees")
                  : t("send.choosePayee")}
            </option>
            {payees?.map((p) => (
              <option key={p.address} value={p.address}>
                {p.name} {p.verified ? t("send.verifiedSuffix") : ""}
              </option>
            ))}
          </select>
        </label>

        {selected && (
          <div className="flex items-center justify-between rounded-lg bg-paper px-3 py-2 text-sm">
            <span>
              <CategoryTag category={selected.category} />{" "}
              <span className="font-mono text-muted">{shortAddress(selected.address)}</span>
            </span>
            <VerifiedBadge verified={selected.verified} />
          </div>
        )}
        {selected && !selected.verified && <Notice>{t("send.unverifiedNotice")}</Notice>}

        <label className="block">
          <span className="text-sm font-medium">
            {t("send.amountLabel", { symbol: config.tokenSymbol })}
          </span>
          <input
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            inputMode="decimal"
            placeholder={t("send.amountPlaceholder")}
            className="mt-1 w-full rounded-lg border border-line px-3 py-2"
            required
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium">{t("send.referenceLabel")}</span>
          <input
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            maxLength={96}
            placeholder={t("send.referencePlaceholder")}
            className="mt-1 w-full rounded-lg border border-line px-3 py-2"
            required
          />
          <span className="mt-1 block text-xs text-muted">{t("send.referenceHint")}</span>
        </label>

        <label className="block">
          <span className="text-sm font-medium">{t("send.deadlineLabel")}</span>
          <select
            value={deadline}
            onChange={(e) => setDeadline(Number(e.target.value))}
            className="mt-1 w-full rounded-lg border border-line px-3 py-2"
          >
            {deadlines.map((d) => (
              <option key={d.secs} value={d.secs}>
                {t(d.key)}
              </option>
            ))}
          </select>
        </label>

        {loadFailed && !error && <Notice tone="error">{t("send.loadError")}</Notice>}
        {error && <Notice tone="error">{error}</Notice>}
        {txError !== null && <TxError error={txError} onClear={() => setTxError(null)} />}

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-full bg-ink py-3 font-medium text-white disabled:opacity-60"
        >
          {!address
            ? t("send.connectToContinue")
            : busy
              ? t("send.confirmInFreighter")
              : t("send.lockAndSend")}
        </button>
      </form>
    </div>
  );
}
