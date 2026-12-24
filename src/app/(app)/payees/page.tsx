"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CategoryTag, VerifiedBadge } from "@/components/Badges";
import { useI18n } from "@/components/I18nProvider";
import { Notice } from "@/components/Notice";
import { api, type Payee, type PayeeCategory } from "@/lib/api";
import { shortAddress } from "@/lib/format";

const categories: readonly PayeeCategory[] = ["SCHOOL", "LANDLORD", "HOSPITAL", "UTILITY", "OTHER"];

export default function Payees() {
  const { t } = useI18n();
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<PayeeCategory | "">("");
  const [payees, setPayees] = useState<Payee[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      api
        .payees({ q: q.trim() || undefined, category: category || undefined })
        .then((items) => {
          setPayees(items);
          setError(false);
        })
        .catch(() => setError(true));
    }, 250);
    return () => clearTimeout(timer);
  }, [q, category]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">{t("payees.title")}</h1>
          <p className="mt-1 text-muted">{t("payees.subtitle")}</p>
          <p className="mt-1 text-sm text-muted">
            {t("payees.areYouPayeePrefix")}
            <Link href="/dashboard" className="underline">
              {t("payees.dashboardLink")}
            </Link>
            {t("payees.areYouPayeeSuffix")}
          </p>
        </div>
        <Link
          href="/payees/register"
          className="rounded-full border border-line bg-card px-4 py-2 text-sm"
        >
          {t("payees.registerButton")}
        </Link>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t("payees.searchPlaceholder")}
          className="flex-1 rounded-lg border border-line bg-card px-3 py-2"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as PayeeCategory | "")}
          className="rounded-lg border border-line bg-card px-3 py-2"
        >
          <option value="">{t("payees.allCategories")}</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {t(`categories.${cat}`)}
            </option>
          ))}
        </select>
      </div>

      {error && <Notice tone="error">{t("payees.apiError")}</Notice>}
      {!error && payees === null && <Notice>{t("payees.loading")}</Notice>}
      {payees?.length === 0 && <Notice>{t("payees.noMatch")}</Notice>}

      <div className="grid gap-4 sm:grid-cols-2">
        {payees?.map((p) => (
          <div key={p.address} className="rounded-2xl border border-line bg-card p-5">
            <div className="flex items-center justify-between">
              <CategoryTag category={p.category} />
              <VerifiedBadge verified={p.verified} />
            </div>
            <p className="mt-2 text-lg font-semibold">{p.name}</p>
            <p className="font-mono text-xs text-muted">{shortAddress(p.address, 6)}</p>
            <Link
              href={`/send?payee=${p.address}`}
              className="mt-4 inline-block rounded-full bg-ink px-4 py-1.5 text-sm text-white"
            >
              {t("payees.payButton", { name: p.name.split(" ")[0] ?? p.name })}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
