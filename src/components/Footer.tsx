"use client";

import Link from "next/link";
import type { MessageKey } from "@/lib/i18n";
import { useI18n } from "./I18nProvider";

const repos: readonly [MessageKey, string][] = [
  ["footer.contractsOnGithub", "https://github.com/remitsure/remitsure-contracts"],
  ["footer.backendOnGithub", "https://github.com/remitsure/remitsure-backend"],
  ["footer.frontendOnGithub", "https://github.com/remitsure/remitsure-frontend"],
];

export function Footer() {
  const { t } = useI18n();

  return (
    <footer className="mt-20 border-t border-line bg-card">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3 sm:px-6">
        <div>
          <div className="flex items-center gap-2 font-semibold">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.svg" alt="" width={28} height={28} />
            {t("brand.name")}
          </div>
          <p className="mt-2 text-sm text-muted">{t("brand.tagline")}</p>
        </div>
        <div className="text-sm">
          <p className="font-medium">{t("footer.product")}</p>
          <ul className="mt-2 space-y-1 text-muted">
            <li>
              <Link href="/send" className="hover:text-ink">
                {t("footer.sendPayment")}
              </Link>
            </li>
            <li>
              <Link href="/payees" className="hover:text-ink">
                {t("footer.payeeDirectory")}
              </Link>
            </li>
            <li>
              <Link href="/payees/register" className="hover:text-ink">
                {t("footer.registerPayee")}
              </Link>
            </li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="font-medium">{t("footer.openSource")}</p>
          <ul className="mt-2 space-y-1 text-muted">
            {repos.map(([key, href]) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noreferrer" className="hover:text-ink">
                  {t(key)}
                </a>
              </li>
            ))}
            <li>
              <a
                href="https://github.com/search?q=org%3Aremitsure+label%3A%22good+first+issue%22+state%3Aopen&type=issues"
                target="_blank"
                rel="noreferrer"
                className="hover:text-ink"
              >
                {t("footer.contribute")}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <p className="border-t border-line py-4 text-center text-xs text-muted">
        {t("footer.testnetNotice")}
      </p>
    </footer>
  );
}
