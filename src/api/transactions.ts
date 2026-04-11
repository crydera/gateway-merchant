import { apiClient } from "./client";

import type { Transaction, TransactionType } from "@/types";

export interface TransactionsQuery {
  type?: TransactionType | "all";
  walletId?: string;
  q?: string; 
  limit?: number;
  offset?: number;
}

export interface TransactionsResponse {
  items: Transaction[];
  total: number;
}

interface TransactionDto {
  id: string;
  walletId: string;
  type: "INCOME" | "WITHDRAWAL" | TransactionType;
  status: "PENDING" | "CONFIRMED" | "FAILED" | Transaction["status"];
  amount: number;
  currency?: string;
  txHash: string;
  counterparty: string;
  createdAt: string;
}

interface TransactionsDto {
  items: TransactionDto[];
  total?: number;
}

function toBackendType(type?: TransactionsQuery["type"]): "INCOME" | "WITHDRAWAL" | undefined {
  if (type === "income") return "INCOME";
  if (type === "withdrawal") return "WITHDRAWAL";
  return undefined;
}

function mapTransaction(dto: TransactionDto): Transaction {
  const type = dto.type === "INCOME" ? "income" : dto.type === "WITHDRAWAL" ? "withdrawal" : dto.type;
  const status =
    dto.status === "PENDING"
      ? "pending"
      : dto.status === "CONFIRMED"
        ? "confirmed"
        : dto.status === "FAILED"
          ? "failed"
          : dto.status;
  const blockchain = dto.currency === "USDT" || !dto.currency ? "USDT_TRC20" : "TON";

  return {
    id: dto.id,
    walletId: dto.walletId,
    walletLabel: dto.walletId,
    blockchain,
    type,
    status,
    amount: dto.amount,
    amountUsd: dto.currency === "USDT" || !dto.currency ? dto.amount : 0,
    txHash: dto.txHash,
    counterparty: dto.counterparty,
    createdAt: dto.createdAt,
  };
}

export const transactionsApi = {
  async list(query: TransactionsQuery = {}) {
    const response = await apiClient
      .get<TransactionsResponse | TransactionsDto>("/merchant/transactions", {
        params: {
          type: toBackendType(query.type),
        },
      })
      .then((r) => r.data);

    const items: Transaction[] =
      response.items.length > 0 && "blockchain" in response.items[0]
        ? (response.items as Transaction[])
        : response.items.map((item) => mapTransaction(item as TransactionDto));

    let filtered = items;
    if (query.walletId) {
      filtered = filtered.filter((item) => item.walletId === query.walletId);
    }
    if (query.q) {
      const q = query.q.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.txHash.toLowerCase().includes(q) ||
          item.counterparty.toLowerCase().includes(q),
      );
    }

    const offset = query.offset ?? 0;
    const limit = query.limit ?? filtered.length;

    return {
      items: filtered.slice(offset, offset + limit),
      total: filtered.length,
    };
  },
};
