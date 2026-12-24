"use client";

import type { PayeeCategory, RemittanceStatus } from "@/lib/api";
import { useI18n } from "./I18nProvider";

const statusStyle: Record<RemittanceStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  CLAIMED: "bg-emerald-100 text-emerald-800",
  REJECTED: "bg-slate-200 text-slate-700",
  REFUNDED: "bg-sky-100 text-sky-800",
};

export function StatusBadge({ status }: { status: RemittanceStatus }) {
  const { t } = useI18n();
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyle[status]}`}>
      {t(`badges.status.${status}`)}
    </span>
  );
}

export function VerifiedBadge({ verified }: { verified: boolean }) {
  const { t } = useI18n();
  return verified ? (
    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">
      {t("badges.verified")}
    </span>
  ) : (
    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
      {t("badges.notVerified")}
    </span>
  );
}

export function CategoryTag({ category }: { category: PayeeCategory }) {
  const { t } = useI18n();
  return (
    <span className="text-xs uppercase tracking-wide text-muted">
      {t(`categories.${category}`)}
    </span>
  );
}
