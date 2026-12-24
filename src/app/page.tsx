"use client";

import Link from "next/link";
import { HeroReceipt } from "@/components/HeroReceipt";
import { useI18n } from "@/components/I18nProvider";
import {
  ArrowIcon,
  BoltIcon,
  CheckIcon,
  HomeIcon,
  HospitalIcon,
  LockIcon,
  ReceiptIcon,
  SchoolIcon,
  SearchIcon,
  XIcon,
} from "@/components/Icons";
import { LiveStats } from "@/components/LiveStats";
import type { MessageKey } from "@/lib/i18n";

const useCases: readonly {
  icon: typeof SchoolIcon;
  titleKey: MessageKey;
  bodyKey: MessageKey;
  tint: string;
}[] = [
  {
    icon: SchoolIcon,
    titleKey: "home.useCaseSchoolTitle",
    bodyKey: "home.useCaseSchoolBody",
    tint: "bg-sky-100 text-sky-700",
  },
  {
    icon: HomeIcon,
    titleKey: "home.useCaseRentTitle",
    bodyKey: "home.useCaseRentBody",
    tint: "bg-amber-100 text-amber-700",
  },
  {
    icon: HospitalIcon,
    titleKey: "home.useCaseHospitalTitle",
    bodyKey: "home.useCaseHospitalBody",
    tint: "bg-rose-100 text-rose-700",
  },
  {
    icon: BoltIcon,
    titleKey: "home.useCaseUtilitiesTitle",
    bodyKey: "home.useCaseUtilitiesBody",
    tint: "bg-violet-100 text-violet-700",
  },
];

const steps: readonly { icon: typeof SearchIcon; titleKey: MessageKey; bodyKey: MessageKey }[] = [
  { icon: SearchIcon, titleKey: "home.step1Title", bodyKey: "home.step1Body" },
  { icon: LockIcon, titleKey: "home.step2Title", bodyKey: "home.step2Body" },
  { icon: ReceiptIcon, titleKey: "home.step3Title", bodyKey: "home.step3Body" },
];

const cashKeys: readonly MessageKey[] = ["home.cash1", "home.cash2", "home.cash3", "home.cash4"];
const remitKeys: readonly MessageKey[] = [
  "home.remit1",
  "home.remit2",
  "home.remit3",
  "home.remit4",
];
const faqKeys: readonly [MessageKey, MessageKey][] = [
  ["home.faq1Q", "home.faq1A"],
  ["home.faq2Q", "home.faq2A"],
  ["home.faq3Q", "home.faq3A"],
  ["home.faq4Q", "home.faq4A"],
];
const pillKeys: readonly MessageKey[] = [
  "home.pillNonCustodial",
  "home.pillOpenSource",
  "home.pillRefund",
];

export default function Home() {
  const { t } = useI18n();

  return (
    <div className="space-y-24">
      <section className="relative -mx-4 overflow-hidden bg-ink px-4 pb-20 pt-14 text-white sm:-mx-6 sm:rounded-b-[2.5rem] sm:px-10">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-emerald-500/25 blur-3xl"
          aria-hidden
        />
        <div className="relative grid items-center gap-16 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-emerald-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {t("home.liveBadge")}
            </span>
            <h1 className="mt-6 text-4xl font-semibold leading-[1.1] tracking-tight sm:text-6xl">
              {t("home.heroTitleLead")}{" "}
              <span className="bg-gradient-to-r from-emerald-300 to-teal-200 bg-clip-text text-transparent">
                {t("home.heroTitleAccent")}
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-slate-300">{t("home.heroSubtitle")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/send"
                className="group inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 font-medium text-ink transition hover:bg-emerald-300"
              >
                {t("home.ctaSend")}
                <ArrowIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/payees/register"
                className="rounded-full border border-white/20 px-6 py-3 transition hover:bg-white/10"
              >
                {t("home.ctaReceive")}
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-400">
              {pillKeys.map((k) => (
                <span key={k} className="flex items-center gap-1.5">
                  <CheckIcon className="h-4 w-4 text-emerald-400" /> {t(k)}
                </span>
              ))}
            </div>
          </div>
          <div className="pb-6 pt-4 lg:pt-0">
            <HeroReceipt />
          </div>
        </div>
      </section>

      <LiveStats />

      <section>
        <SectionTitle
          eyebrow={t("home.useCasesEyebrow")}
          title={t("home.useCasesTitle")}
          sub={t("home.useCasesSub")}
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {useCases.map(({ icon: Icon, titleKey, bodyKey, tint }) => (
            <div
              key={titleKey}
              className="rounded-3xl border border-line bg-card p-6 transition hover:-translate-y-1 hover:shadow-lg"
            >
              <span className={`grid h-11 w-11 place-items-center rounded-2xl ${tint}`}>
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 font-semibold">{t(titleKey)}</h3>
              <p className="mt-1 text-sm text-muted">{t(bodyKey)}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle eyebrow={t("home.stepsEyebrow")} title={t("home.stepsTitle")} />
        <div className="relative mt-12 grid gap-10 md:grid-cols-3">
          <div
            className="absolute left-[16%] right-[16%] top-7 hidden border-t-2 border-dashed border-line md:block"
            aria-hidden
          />
          {steps.map(({ icon: Icon, titleKey, bodyKey }, i) => (
            <div key={titleKey} className="relative text-center">
              <span className="relative mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-ink text-emerald-300 shadow-lg">
                <Icon className="h-6 w-6" />
                <span className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-brand text-xs font-bold text-ink">
                  {i + 1}
                </span>
              </span>
              <h3 className="mt-5 text-lg font-semibold">{t(titleKey)}</h3>
              <p className="mx-auto mt-2 max-w-xs text-sm text-muted">{t(bodyKey)}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle eyebrow={t("home.compareEyebrow")} title={t("home.compareTitle")} />
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-line bg-card p-7">
            <p className="font-semibold text-muted">{t("home.compareCashTitle")}</p>
            <ul className="mt-5 space-y-3">
              {cashKeys.map((k) => (
                <li key={k} className="flex gap-3 text-muted">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-rose-100 text-rose-600">
                    <XIcon className="h-3.5 w-3.5" />
                  </span>
                  {t(k)}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl bg-ink p-7 text-white shadow-xl">
            <p className="font-semibold text-emerald-300">{t("home.compareRemitTitle")}</p>
            <ul className="mt-5 space-y-3">
              {remitKeys.map((k) => (
                <li key={k} className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand text-ink">
                    <CheckIcon className="h-3.5 w-3.5" />
                  </span>
                  {t(k)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl">
        <SectionTitle eyebrow={t("home.faqEyebrow")} title={t("home.faqTitle")} />
        <div className="mt-10 divide-y divide-line rounded-3xl border border-line bg-card">
          {faqKeys.map(([qKey, aKey]) => (
            <details key={qKey} className="group px-6 py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                {t(qKey)}
                <span className="text-xl text-muted transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted">{t(aKey)}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-400 to-teal-500 px-8 py-14 text-center text-ink">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {t("home.closingTitle")}
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-ink/80">{t("home.closingSub")}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/send" className="rounded-full bg-ink px-6 py-3 font-medium text-white">
            {t("home.closingSend")}
          </Link>
          <Link href="/payees" className="rounded-full bg-white/70 px-6 py-3 font-medium">
            {t("home.closingBrowse")}
          </Link>
        </div>
      </section>
    </div>
  );
}

function SectionTitle({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <div className="text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-brand-dark">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
      {sub && <p className="mx-auto mt-3 max-w-xl text-muted">{sub}</p>}
    </div>
  );
}
