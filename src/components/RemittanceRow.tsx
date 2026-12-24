"use client";

import Link from "next/link";
import type { Remittance } from "@/lib/api";
import { config } from "@/lib/config";
import { fromUnits, relativeTime, shortAddress } from "@/lib/format";
import { StatusBadge } from "./Badges";
import { useI18n } from "./I18nProvider";

export function RemittanceRow({ r, counterparty }: { r: Remittance; counterparty: string }) {
  const { locale, t } = useI18n();
  return (
    <Link
      href={`/r/${r.id}`}
      className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 last:border-0 hover:bg-paper"
    >
      <div className="min-w-0">
        <p className="truncate font-medium">{r.reference || t("row.noReference")}</p>
        <p className="text-sm text-muted">
          #{r.id} · {counterparty || shortAddress(r.payee)} ·{" "}
          {t("row.sentAgo", { time: relativeTime(r.sentAt, undefined, locale) })}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <span className="font-semibold">
          {fromUnits(r.amount)} {config.tokenSymbol}
        </span>
        <StatusBadge status={r.status} />
      </div>
    </Link>
  );
}
