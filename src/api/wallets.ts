import { apiClient } from "./client";

import type {
  CreateWalletRequest,
  RenameWalletRequest,
  WithdrawalRequest,
  Wallet,
} from "@/types";

type BackendNetwork = "TRON" | "TON";
type BackendWithdrawalStatus = "PENDING" | "CONFIRMED" | "FAILED";

interface WalletDto {
  id: string;
  network: BackendNetwork;
  address: string;
  label?: string | null;
  balance: number;
  currency: string;
  createdAt: string;
}

interface WalletListDto {
  wallets: WalletDto[];
}

interface WalletDetailsDto {
  wallet: WalletDto;
  recentTransactions?: unknown[];
}

interface WithdrawalResponseDto {
  transactionId: string;
  status: BackendWithdrawalStatus;
}

function mapNetworkToBlockchain(network: BackendNetwork, currency: string): Wallet["blockchain"] {
  if (network === "TON") return "TON";
  if (currency === "USDT") return "USDT_TRC20";
  return "TRX";
}

function mapBlockchainToNetwork(blockchain: CreateWalletRequest["blockchain"]): BackendNetwork {
  return blockchain === "TON" ? "TON" : "TRON";
}

function mapWallet(dto: WalletDto): Wallet {
  const blockchain = mapNetworkToBlockchain(dto.network, dto.currency);
  return {
    id: dto.id,
    blockchain,
    label: dto.label ?? `${dto.currency} ${dto.network}`,
    address: dto.address,
    balance: dto.balance,
    balanceUsd: dto.currency === "USDT" ? dto.balance : 0,
    incomeCount: 0,
    createdAt: dto.createdAt,
  };
}

export const walletsApi = {
  list() {
    return apiClient.get<WalletListDto | WalletDto[]>("/merchant/wallet").then((r) => {
      const wallets = Array.isArray(r.data) ? r.data : r.data.wallets;
      return wallets.map(mapWallet);
    });
  },

  details(id: string) {
    return apiClient.get<WalletDetailsDto | WalletDto>(`/merchant/wallet/${id}`).then((r) => {
      const wallet = "wallet" in r.data ? r.data.wallet : r.data;
      return mapWallet(wallet);
    });
  },

  create(payload: CreateWalletRequest) {
    return apiClient
      .post<WalletDto>("/merchant/wallet", {
        network: mapBlockchainToNetwork(payload.blockchain),
        label: payload.label,
      })
      .then((r) => mapWallet(r.data));
  },

  rename(payload: RenameWalletRequest) {
    return apiClient.put<WalletDto>("/merchant/wallet", payload).then((r) => mapWallet(r.data));
  },

  withdraw(payload: WithdrawalRequest) {
    return apiClient
      .post<WithdrawalResponseDto>("/merchant/wallet/withdrawal", {
        walletId: payload.walletId,
        toAddress: payload.destination,
        amount: payload.amount,
      })
      .then((r) => r.data);
  },
};
