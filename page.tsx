"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { TradingChart } from "@/components/TradingChart";
import { MARKETS, type MarketSymbol } from "@/lib/markets";
import { usePrices } from "@/hooks/usePrices";

const formatPrice = (price: number, decimals: number) =>
  new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(price);

export default function TradingPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [symbol, setSymbol] = useState<MarketSymbol>("BTCUSDT");
  const [enabledSymbols, setEnabledSymbols] = useState<MarketSymbol[]>(
    MARKETS.map((market) => market.symbol)
  );
  const visibleMarkets = MARKETS.filter((market) => enabledSymbols.includes(market.symbol));
  const prices = usePrices(enabledSymbols);

  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/platform/status", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("تعذر تحميل أزواج التداول.");
        const status = (await response.json()) as { enabledMarkets: MarketSymbol[] };
        if (!Array.isArray(status.enabledMarkets)) {
          throw new Error("إعداد أزواج التداول غير صالح.");
        }
        setEnabledSymbols(status.enabledMarkets);
        setSymbol((current) =>
          status.enabledMarkets.includes(current)
            ? current
            : status.enabledMarkets[0] ?? current
        );
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          console.error("Could not load enabled markets:", error);
        }
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/");
  }, [status, router]);

  if (status === "loading" || !session) {
    return (
      <main className="mx-auto max-w-7xl px-5 py-20 text-center text-sm text-muted">
        جارٍ التحقق من الحساب...
      </main>
    );
  }

  const selectedMarket =
    visibleMarkets.find((market) => market.symbol === symbol) ?? visibleMarkets[0];
  if (!selectedMarket) {
    return (
      <main className="mx-auto max-w-7xl space-y-6 px-5 py-8">
        <h1 className="text-2xl font-bold">بيانات السوق</h1>
        <p className="rounded-2xl border border-line bg-panel p-6 text-sm text-muted">
          لا توجد أزواج بيانات سوق مفعّلة حالياً.
        </p>
      </main>
    );
  }
  const activeSymbol = selectedMarket.symbol;
  const currentPrice = prices[activeSymbol];

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-5 py-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[0.15em] text-mint">MARKET DATA</p>
          <h1 className="mt-2 text-2xl font-bold">بيانات السوق</h1>
          <p className="mt-1 text-sm text-muted">مرحباً {session.user?.name || session.user?.email}</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted">
          <span className="h-2 w-2 animate-pulse rounded-full bg-mint" />
          أسعار السوق من Binance · بيانات حية
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {visibleMarkets.map((market) => {
          const active = market.symbol === activeSymbol;
          const price = prices[market.symbol];
          return (
            <button
              type="button"
              key={market.symbol}
              onClick={() => setSymbol(market.symbol)}
              className={`rounded-2xl border p-4 text-right transition ${
                active ? "border-mint/40 bg-mint/[0.06]" : "border-line bg-panel hover:border-slate-600"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold">{market.ticker}</span>
                <span className="text-[11px] text-muted">{market.name}</span>
              </div>
              <p className="mt-3 font-mono text-lg" dir="ltr">
                {price ? `$${formatPrice(price, market.decimals)}` : "—"}
              </p>
              <p className="mt-1 text-[10px] text-muted">/ USDT</p>
            </button>
          );
        })}
      </div>

      <div className="rounded-xl border border-amber-400/20 bg-amber-300/[0.04] px-4 py-3 text-sm leading-6 text-amber-100/80">
        تعرض هذه الصفحة أسعار السوق العامة فقط. لا توجد محفظة أو أرصدة أو أوامر؛ التداول والإيداع والسحب متوقفة حتى ربط مزود مرخّص واختبار بيئته الرسمية.
      </div>

      <section className="min-w-0 overflow-hidden rounded-2xl border border-line bg-panel">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-full bg-mint/10 font-bold text-mint">
                {selectedMarket.ticker.slice(0, 1)}
              </div>
              <div>
                <h2 className="font-bold">{selectedMarket.name} <span className="text-muted">/ USDT</span></h2>
                <p className="text-xs text-muted">{selectedMarket.symbol} · فاصل دقيقة واحدة</p>
              </div>
            </div>
            <p className="font-mono text-lg font-semibold" dir="ltr">
              {currentPrice ? `$${formatPrice(currentPrice, selectedMarket.decimals)}` : "جارٍ التحميل"}
            </p>
          </div>
          <div className="p-3">
            <TradingChart symbol={activeSymbol} />
          </div>
      </section>
    </main>
  );
}
