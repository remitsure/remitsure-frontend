"use client";

import Link from "next/link";
import { useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import { Notice } from "@/components/Notice";
import { TxError } from "@/components/TxError";
import { useWallet } from "@/components/WalletProvider";
import type { PayeeCategory } from "@/lib/api";
import { remitsure } from "@/lib/contract";

const categories: readonly PayeeCategory[] = ["SCHOOL", "LANDLORD", "HOSPITAL", "UTILITY", "OTHER"];

export default function RegisterPayee() {
  const { t } = useI18n();
  const { address, connect } = useWallet();
  const [name, setName] = useState("");
  const [category, setCategory] = useState<PayeeCategory>("SCHOOL");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<unknown>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!address) return connect();
    setBusy(true);
    setError(null);
    try {
      await remitsure.registerPayee(address, name.trim(), category);
      setDone(true);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-lg space-y-4">
        <h1 className="text-3xl font-semibold">{t("register.doneTitle")}</h1>
        <Notice tone="success">{t("register.doneNotice", { name })}</Notice>
        <Link href="/dashboard" className="inline-block rounded-full bg-ink px-5 py-2 text-white">
          {t("register.goToDashboard")}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-3xl font-semibold">{t("register.title")}</h1>
      <p className="mt-2 text-muted">{t("register.subtitle")}</p>

      <form onSubmit={submit} className="mt-8 space-y-6 rounded-2xl border border-line bg-card p-6">
        <label className="block">
          <span className="text-sm font-medium">{t("register.nameLabel")}</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={64}
            placeholder={t("register.namePlaceholder")}
            className="mt-1 w-full rounded-lg border border-line px-3 py-2"
            required
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium">{t("register.categoryLabel")}</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as PayeeCategory)}
            className="mt-1 w-full rounded-lg border border-line bg-card px-3 py-2"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {t(`categories.${cat}`)}
              </option>
            ))}
          </select>
        </label>

        {error !== null && <TxError error={error} onClear={() => setError(null)} />}

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-full bg-ink py-3 font-medium text-white disabled:opacity-60"
        >
          {!address
            ? t("register.connectToContinue")
            : busy
              ? t("register.confirmInFreighter")
              : t("register.submitButton")}
        </button>
      </form>
    </div>
  );
}
