import type { Blockchain, MerchantAccount, Transaction, Wallet } from "@/types";

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

const rand = rng(42);

function randomHex(len: number): string {
  let out = "";
  const chars = "0123456789abcdef";
  for (let i = 0; i < len; i++) {
    out += chars.charAt(Math.floor(rand() * chars.length));
  }
  return out;
}

function fakeAddress(blockchain: Blockchain): string {
  switch (blockchain) {
    case "BTC":
      return "bc1q" + randomHex(38);
    case "ETH":
    case "USDT_ERC20":
      return "0x" + randomHex(40);
    case "USDT_TRC20":
    case "TRX":
      return "T" + randomHex(33).toUpperCase();
    case "SOL":
      return randomHex(43).toUpperCase();
    case "TON":
      return "EQ" + randomHex(46);
  }
}

function fakeTxHash(blockchain: Blockchain): string {
  switch (blockchain) {
    case "BTC":
      return randomHex(64);
    case "ETH":
    case "USDT_ERC20":
      return "0x" + randomHex(64);
    default:
      return randomHex(64);
  }
}

const PRICES: Record<Blockchain, number> = {
  BTC: 67_400,
  ETH: 3_180,
  USDT_TRC20: 1,
  USDT_ERC20: 1,
  TRX: 0.115,
  SOL: 168,
  TON: 5.7,
};

export function priceUsd(blockchain: Blockchain, amount: number): number {
  return Math.round(amount * PRICES[blockchain] * 100) / 100;
}

export const DEMO_PASSWORD = "demo1234";

export const demoAccount: MerchantAccount = {
  id: "acc_01H7Z2Y9X4QK7G",
  email: "demo@crydera.io",
  company: "Crydera Demo Store",
  createdAt: "2025-09-12T10:24:00.000Z",
  apiKey: "ck_live_" + randomHex(24),
};

export function makeWallets(): Wallet[] {

  const presets: { blockchain: Blockchain; label: string; balance: number }[] = [
    { blockchain: "USDT_TRC20", label: "Магазин — основной", balance: 4_812.42 },
    { blockchain: "USDT_TRC20", label: "USDT TRC20 — подписки", balance: 1_240.0 },
    { blockchain: "USDT_TRC20", label: "USDT TRC20 — резерв", balance: 720.0 },
  ];

  return presets.map((p, i) => {
    const address = fakeAddress(p.blockchain);
    return {
      id: `wlt_${(i + 1).toString().padStart(4, "0")}`,
      blockchain: p.blockchain,
      label: p.label,
      address,
      balance: p.balance,
      balanceUsd: priceUsd(p.blockchain, p.balance),
      incomeCount: 14 + Math.floor(rand() * 60),
      createdAt: new Date(Date.now() - (40 - i * 6) * 86_400_000).toISOString(),
    };
  });
}

export function makeTransactions(wallets: Wallet[]): Transaction[] {
  const list: Transaction[] = [];
  const now = Date.now();

  for (let i = 0; i < 60; i++) {
    const wallet = wallets[Math.floor(rand() * wallets.length)];
    const isWithdrawal = rand() < 0.18;

    const baseAmount =
      wallet.blockchain === "BTC"
        ? 0.001 + rand() * 0.04
        : wallet.blockchain === "ETH"
          ? 0.02 + rand() * 0.6
          : wallet.blockchain === "SOL"
            ? 0.4 + rand() * 6
            : 8 + rand() * 240; 

    const amount = Math.round(baseAmount * 1e6) / 1e6;
    const status =
      rand() < 0.86 ? "confirmed" : rand() < 0.7 ? "pending" : "failed";

    list.push({
      id: `tx_${(i + 1).toString().padStart(5, "0")}`,
      walletId: wallet.id,
      walletLabel: wallet.label,
      blockchain: wallet.blockchain,
      type: isWithdrawal ? "withdrawal" : "income",
      status,
      amount,
      amountUsd: priceUsd(wallet.blockchain, amount),
      txHash: fakeTxHash(wallet.blockchain),
      counterparty: fakeAddress(wallet.blockchain),

      createdAt: new Date(now - i * 3.6e6 - rand() * 3.6e6).toISOString(),
    });
  }

  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
