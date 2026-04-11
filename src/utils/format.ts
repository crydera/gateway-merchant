import type { Blockchain } from "@/types";

const TICKERS: Record<Blockchain, string> = {
  BTC: "BTC",
  ETH: "ETH",
  USDT_TRC20: "USDT",
  USDT_ERC20: "USDT",
  TRX: "TRX",
  SOL: "SOL",
  TON: "TON",
};

const DECIMALS: Record<Blockchain, number> = {
  BTC: 8,
  ETH: 6,
  USDT_TRC20: 2,
  USDT_ERC20: 2,
  TRX: 4,
  SOL: 4,
  TON: 4,
};

const STABLECOINS: ReadonlySet<Blockchain> = new Set<Blockchain>([
  "USDT_TRC20",
  "USDT_ERC20",
]);

export function isStablecoin(blockchain: Blockchain): boolean {
  return STABLECOINS.has(blockchain);
}

export function formatCrypto(amount: number, blockchain: Blockchain): string {
  const decimals = DECIMALS[blockchain];
  return `${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: decimals,
  })} ${TICKERS[blockchain]}`;
}

export function formatUsd(amount: number): string {
  return amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });
}

export function shortAddress(addr: string, head = 6, tail = 6): string {
  if (!addr) return "";
  if (addr.length <= head + tail + 3) return addr;
  return `${addr.slice(0, head)}…${addr.slice(-tail)}`;
}

export function formatDateTime(iso: string, locale: string): string {
  const d = new Date(iso);
  return d.toLocaleString(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDate(iso: string, locale: string): string {
  return new Date(iso).toLocaleDateString(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
