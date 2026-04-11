import type {
  Blockchain,
  MerchantAccount,
  Transaction,
  Wallet,
} from "@/types";

import {
  DEMO_PASSWORD,
  demoAccount,
  makeTransactions,
  makeWallets,
  priceUsd,
} from "./fixtures";

interface MockDb {
  account: MerchantAccount;

  passwords: Record<string , string>;

  tokens: Record<string, string>;
  wallets: Wallet[];
  transactions: Transaction[];
}

const STORAGE_KEY = "crydera.mock.db.v2";

function makeDefault(): MockDb {
  const wallets = makeWallets();
  return {
    account: demoAccount,
    passwords: { [demoAccount.email]: DEMO_PASSWORD },
    tokens: {},
    wallets,
    transactions: makeTransactions(wallets),
  };
}

function load(): MockDb {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as MockDb;
  } catch {

  }
  const def = makeDefault();
  save(def);
  return def;
}

function save(state: MockDb) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {

  }
}

let state = load();

export const db = {
  reset() {
    state = makeDefault();
    save(state);
  },

  findAccount(email: string): MerchantAccount | undefined {
    return state.account.email === email ? state.account : undefined;
  },

  createAccount(input: { email: string; password: string; company?: string }): MerchantAccount {
    state.account = {
      ...state.account,
      id: `acc_${Math.random().toString(36).slice(2, 12).toUpperCase()}`,
      email: input.email,
      company: input.company || state.account.company,
      createdAt: new Date().toISOString(),
    };
    state.passwords = { [input.email]: input.password };
    save(state);
    return state.account;
  },

  verifyPassword(email: string, password: string): boolean {
    return state.passwords[email] === password;
  },

  changePassword(email: string, newPassword: string) {
    state.passwords[email] = newPassword;
    save(state);
  },

  issueToken(accountId: string): string {
    const token = `mock_${Math.random().toString(36).slice(2)}_${Date.now().toString(36)}`;
    state.tokens[token] = accountId;
    save(state);
    return token;
  },

  revokeToken(token: string) {
    delete state.tokens[token];
    save(state);
  },

  accountByToken(token: string): MerchantAccount | undefined {
    const accountId = state.tokens[token];
    if (!accountId) return undefined;
    return state.account.id === accountId ? state.account : undefined;
  },

  account(): MerchantAccount {
    return state.account;
  },

  listWallets(): Wallet[] {
    return [...state.wallets];
  },

  walletById(id: string): Wallet | undefined {
    return state.wallets.find((w) => w.id === id);
  },

  createWallet(blockchain: Blockchain, label?: string): Wallet {
    const fakeAddress = makeAddress(blockchain);
    const wallet: Wallet = {
      id: `wlt_${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      blockchain,
      label: label?.trim() || defaultLabel(blockchain),
      address: fakeAddress,
      balance: 0,
      balanceUsd: 0,
      incomeCount: 0,
      createdAt: new Date().toISOString(),
    };
    state.wallets.unshift(wallet);
    save(state);
    return wallet;
  },

  renameWallet(id: string, label: string): Wallet | undefined {
    const wallet = state.wallets.find((w) => w.id === id);
    if (!wallet) return undefined;
    wallet.label = label.trim() || wallet.label;
    save(state);
    return wallet;
  },

  listTransactions(opts: {
    type?: "income" | "withdrawal" | "all";
    walletId?: string;
    q?: string;
    limit?: number;
    offset?: number;
  }): { items: Transaction[]; total: number } {
    let items = [...state.transactions];
    if (opts.type && opts.type !== "all") {
      items = items.filter((t) => t.type === opts.type);
    }
    if (opts.walletId) {
      items = items.filter((t) => t.walletId === opts.walletId);
    }
    if (opts.q) {
      const q = opts.q.toLowerCase();
      items = items.filter(
        (t) =>
          t.txHash.toLowerCase().includes(q) ||
          t.counterparty.toLowerCase().includes(q),
      );
    }
    const total = items.length;
    const offset = opts.offset ?? 0;
    const limit = opts.limit ?? 50;
    return { items: items.slice(offset, offset + limit), total };
  },

  addWithdrawal(walletId: string, destination: string, amount: number): Transaction | string {
    const wallet = state.wallets.find((w) => w.id === walletId);
    if (!wallet) return "WALLET_NOT_FOUND";
    if (amount <= 0) return "INVALID_AMOUNT";
    if (amount > wallet.balance) return "INSUFFICIENT_FUNDS";

    wallet.balance = Math.round((wallet.balance - amount) * 1e8) / 1e8;
    wallet.balanceUsd = priceUsd(wallet.blockchain, wallet.balance);

    const tx: Transaction = {
      id: `tx_${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
      walletId: wallet.id,
      walletLabel: wallet.label,
      blockchain: wallet.blockchain,
      type: "withdrawal",
      status: "pending",
      amount,
      amountUsd: priceUsd(wallet.blockchain, amount),
      txHash: makeTxHash(),
      counterparty: destination,
      createdAt: new Date().toISOString(),
    };
    state.transactions.unshift(tx);
    save(state);
    return tx;
  },
};

function makeAddress(blockchain: Blockchain): string {
  const hex = (n: number) =>
    Array.from({ length: n }, () => "0123456789abcdef".charAt(Math.floor(Math.random() * 16))).join("");

  switch (blockchain) {
    case "BTC":
      return "bc1q" + hex(38);
    case "ETH":
    case "USDT_ERC20":
      return "0x" + hex(40);
    case "USDT_TRC20":
    case "TRX":
      return "T" + hex(33).toUpperCase();
    case "SOL":
      return hex(43).toUpperCase();
    case "TON":
      return "EQ" + hex(46);
  }
}

function makeTxHash(): string {
  const hex = (n: number) =>
    Array.from({ length: n }, () => "0123456789abcdef".charAt(Math.floor(Math.random() * 16))).join("");
  return "0x" + hex(64);
}

function defaultLabel(blockchain: Blockchain): string {
  return `${blockchain} wallet`;
}
