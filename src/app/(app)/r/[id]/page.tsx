"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { CategoryTag, StatusBadge, VerifiedBadge } from "@/components/Badges";
import { useI18n } from "@/components/I18nProvider";
import { Notice } from "@/components/Notice";
import { TxError } from "@/components/TxError";
import { useWallet } from "@/components/WalletProvider";
import { api, NotFoundError, type RemittanceDetail } from "@/lib/api";
import { config, explorerAccount, explorerTx } from "@/lib/config";
import { remitsure } from "@/lib/contract";
import { formatDate, fromUnits, relativeTime, shortAddress } from "@/lib/format";
import type { MessageKey } from "@/lib/i18n";

type Action = "claim" | "reject" | "refund";

const actionKeys: Record<Action, MessageKey> = {
  claim: "receipt.actionClaim",
  reject: "receipt.actionReject",
  refund: "receipt.actionRefund",
};

export default function Receipt() {
  const { locale, t } = useI18n();
  const { id: rawId } = useParams<{ id: string }>();
  const id = Number(rawId);
  const { address, connect } = useWallet();
  const [r, setR] = useState<RemittanceDetail | null>(null);
  const [errorKind, setErrorKind] = useState<"notFound" | "api" | null>(null);
  const [txError, setTxError] = useState<unknown>(null);
  const [busy, setBusy] = useState<Action | null>(null);
  const [lastTx, setLastTx] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const load = useCallback(
    () =>
      api
        .remittance(id)
        .then((data) => {
          setR(data);
          setErrorKind(null);
        })
        .catch((e) => setErrorKind(e instanceof NotFoundError ? "notFound" : "api")),
    [id],
  );

  const settled = r !== null && r.status !== "PENDING";

  useEffect(() => {
    if (settled) return;
    load();
    const timer = setInterval(() => {
      setNow(Date.now());
      load();
    }, 8_000);
    return () => clearInterval(timer);
  }, [load, settled]);

  async function run(action: Action) {
    if (!address) return connect();
    setBusy(action);
    setTxError(null);
    try {
      const { hash } = await remitsure[action](address, id);
      setLastTx(hash);
      setTimeout(load, 4_000);
      setTimeout(load, 9_000);
    } catch (err) {
      setTxError(err);
    } finally {
      setBusy(null);
    }
  }

  async function share() {
    const url = window.location.href.split("?")[0]!;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ url });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
      }
    }
    if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2_000);
        return;
      } catch {
        // Insecure origin or permission denied: show the link instead.
      }
    }
    setShareUrl(url);
  }

  const errorText =
    errorKind === "notFound"
      ? t("receipt.notFoundError")
      : errorKind === "api"
        ? t("receipt.apiError")
        : null;

  if (!r)
    return <Notice tone={errorText ? "error" : "info"}>{errorText ?? t("receipt.loading")}</Notice>;

  const expired = new Date(r.expiresAt).getTime() <= now;
  const pending = r.status === "PENDING";
  const actions: Action[] = [];
  if (pending && address === r.payee && !expired) actions.push("claim", "reject");
  if (pending && address === r.payee && expired) actions.push("reject");
  if (pending && address === r.sender && expired) actions.push("refund");

  const payeeName = r.payeeProfile?.name ?? shortAddress(r.payee);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="rounded-3xl border border-line bg-card p-6 sm:p-8">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted">{t("receipt.receiptNumber", { id: r.id })}</span>
          <StatusBadge status={r.status} />
        </div>
        <p className="mt-4 text-4xl font-semibold">
          {fromUnits(r.amount)} <span className="text-2xl text-muted">{config.tokenSymbol}</span>
        </p>
        <p className="mt-1 text-lg">
          {t("receipt.forReference", {
            reference: r.reference || t("receipt.noReferenceGiven"),
          })}
        </p>

        <dl className="mt-6 grid gap-4 border-t border-line pt-6 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted">{t("receipt.paidTo")}</dt>
            <dd className="mt-1 font-medium">{payeeName}</dd>
            {r.payeeProfile && (
              <dd className="mt-1 flex items-center gap-2">
                <CategoryTag category={r.payeeProfile.category} />
                <VerifiedBadge verified={r.payeeProfile.verified} />
              </dd>
            )}
          </div>
          <div>
            <dt className="text-muted">{t("receipt.sentBy")}</dt>
            <dd className="mt-1">
              <a
                href={explorerAccount(r.sender)}
                target="_blank"
                rel="noreferrer"
                className="font-mono underline"
              >
                {shortAddress(r.sender, 6)}
              </a>
            </dd>
          </div>
          <div>
            <dt className="text-muted">{t("receipt.sent")}</dt>
            <dd className="mt-1">{formatDate(r.sentAt, locale)}</dd>
          </div>
          <div>
            <dt className="text-muted">
              {pending ? t("receipt.claimDeadline") : t("receipt.settled")}
            </dt>
            <dd className="mt-1">
              {pending
                ? `${formatDate(r.expiresAt, locale)} (${relativeTime(r.expiresAt, now, locale)})`
                : r.settledAt
                  ? formatDate(r.settledAt, locale)
                  : ""}
            </dd>
          </div>
        </dl>

        <ol className="mt-6 space-y-2 border-t border-line pt-6 text-sm">
          <li>
            {t("receipt.lockedInContract")}{" "}
            <a
              href={explorerTx(r.sentTx)}
              target="_blank"
              rel="noreferrer"
              className="text-brand-dark underline"
            >
              {t("receipt.viewTransaction")}
            </a>
          </li>
          {r.settledTx && (
            <li>
              {r.status === "CLAIMED" && t("receipt.claimedBy", { name: payeeName })}
              {r.status === "REJECTED" && t("receipt.rejectedBy", { name: payeeName })}
              {r.status === "REFUNDED" && t("receipt.refundedTimeout")}{" "}
              <a
                href={explorerTx(r.settledTx)}
                target="_blank"
                rel="noreferrer"
                className="text-brand-dark underline"
              >
                {t("receipt.viewTransaction")}
              </a>
            </li>
          )}
        </ol>
      </div>

      {errorText && <Notice tone="error">{errorText}</Notice>}
      {txError !== null && <TxError error={txError} onClear={() => setTxError(null)} />}
      {lastTx && (
        <Notice tone="success">
          {t("receipt.txConfirmed")}{" "}
          <a href={explorerTx(lastTx)} target="_blank" rel="noreferrer" className="underline">
            {t("receipt.viewOnStellarExpert")}
          </a>
        </Notice>
      )}
      {pending && address === r.sender && !expired && (
        <Notice>{t("receipt.senderNotice", { name: payeeName })}</Notice>
      )}
      {pending && address === r.payee && <Notice>{t("receipt.payeeNotice")}</Notice>}
      {pending && address && address !== r.sender && address !== r.payee && (
        <Notice>{t("receipt.neitherNotice", { name: payeeName })}</Notice>
      )}

      <div className="flex flex-wrap gap-3">
        {!address && pending && (
          <button onClick={connect} className="rounded-full bg-ink px-5 py-2 text-white">
            {t("receipt.connectToAct")}
          </button>
        )}
        {actions.map((a) => (
          <button
            key={a}
            onClick={() => run(a)}
            disabled={busy !== null}
            className={
              a === "reject"
                ? "rounded-full border border-line bg-card px-5 py-2 disabled:opacity-60"
                : "rounded-full bg-ink px-5 py-2 text-white disabled:opacity-60"
            }
          >
            {busy === a ? t("receipt.confirmInFreighter") : t(actionKeys[a])}
          </button>
        ))}
        <button onClick={share} className="rounded-full border border-line bg-card px-5 py-2">
          {copied ? t("receipt.linkCopied") : t("receipt.copyReceiptLink")}
        </button>
      </div>

      {shareUrl && (
        <input
          readOnly
          value={shareUrl}
          onFocus={(e) => e.target.select()}
          className="w-full rounded-full border border-line bg-card px-5 py-2 font-mono text-xs"
          aria-label={t("receipt.receiptLinkAria")}
        />
      )}
    </div>
  );
}
