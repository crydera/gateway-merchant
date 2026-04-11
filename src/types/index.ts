

export type Blockchain =
  | "BTC"
  | "ETH"
  | "USDT_TRC20"
  | "USDT_ERC20"
  | "TRX"
  | "SOL"
  | "TON";

export interface MerchantAccount {
  id: string;
  email: string;
  company?: string;
  createdAt: string; 
  apiKey?: string;
}

export interface AuthResponse {
  token: string;
  account: MerchantAccount | null;
}

export interface Wallet {
  id: string;
  blockchain: Blockchain;

  label: string;
  address: string;

  balance: number;

  balanceUsd: number;

  incomeCount: number;
  createdAt: string;
}

export type TransactionType = "income" | "withdrawal";
export type TransactionStatus = "pending" | "confirmed" | "failed";

export interface Transaction {
  id: string;
  walletId: string;
  walletLabel?: string;
  blockchain: Blockchain;
  type: TransactionType;
  status: TransactionStatus;
  amount: number;
  amountUsd: number;

  txHash: string;

  counterparty: string;
  createdAt: string;
}

export interface WithdrawalRequest {
  walletId: string;
  destination: string;
  amount: number;
}

export interface CreateWalletRequest {
  blockchain: Blockchain;
  label?: string;
}

export interface RenameWalletRequest {
  id: string;
  label: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  company: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ApiError {
  code?: string;
  message: string;
  field?: string;
  fields?: Record<string, string>;
}
