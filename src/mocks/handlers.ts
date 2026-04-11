import { HttpResponse, delay, http } from "msw";

import { db } from "./db";

import type {
  ChangePasswordRequest,
  CreateWalletRequest,
  LoginRequest,
  RegisterRequest,
  RenameWalletRequest,
  WithdrawalRequest,
} from "@/types";

const BASE = "/api/v1";

function tokenFromRequest(request: Request): string | null {
  const auth = request.headers.get("Authorization");
  if (!auth?.startsWith("Bearer ")) return null;
  return auth.slice(7);
}

function unauthorized() {
  return HttpResponse.json(
    { code: "UNAUTHORIZED", message: "errors.unauthorized" },
    { status: 401 },
  );
}

async function withDelay(min = 250, max = 600) {
  const ms = min + Math.random() * (max - min);
  await delay(ms);
}

export const handlers = [

  http.post(`${BASE}/merchant/register`, async ({ request }) => {
    await withDelay();
    const body = (await request.json()) as Partial<RegisterRequest>;
    if (!body.email || !body.password) {
      return HttpResponse.json(
        { code: "VALIDATION", message: "errors.validation" },
        { status: 400 },
      );
    }
    if (body.password.length < 8) {
      return HttpResponse.json(
        { code: "WEAK_PASSWORD", message: "auth.passwordTooShort", field: "password" },
        { status: 400 },
      );
    }
    const account = db.createAccount(body as RegisterRequest);
    const token = db.issueToken(account.id);
    return HttpResponse.json({ accessToken: token, expiresInSeconds: 7200 });
  }),

  http.post(`${BASE}/merchant/login`, async ({ request }) => {
    await withDelay();
    const body = (await request.json()) as LoginRequest;
    const account = db.findAccount(body.email);
    if (!account || !db.verifyPassword(body.email, body.password)) {
      return HttpResponse.json(
        { code: "INVALID_CREDENTIALS", message: "auth.invalidCredentials" },
        { status: 401 },
      );
    }
    const token = db.issueToken(account.id);
    return HttpResponse.json({ accessToken: token, expiresInSeconds: 7200 });
  }),

  http.post(`${BASE}/merchant/pass`, async ({ request }) => {
    await withDelay();
    const token = tokenFromRequest(request);
    if (!token) return unauthorized();
    const account = db.accountByToken(token);
    if (!account) return unauthorized();

    const body = (await request.json()) as ChangePasswordRequest;
    if (!db.verifyPassword(account.email, body.currentPassword)) {
      return HttpResponse.json(
        { code: "INVALID_PASSWORD", message: "auth.invalidCredentials", field: "currentPassword" },
        { status: 400 },
      );
    }
    if (body.newPassword.length < 8) {
      return HttpResponse.json(
        { code: "WEAK_PASSWORD", message: "auth.passwordTooShort", field: "newPassword" },
        { status: 400 },
      );
    }
    db.changePassword(account.email, body.newPassword);
    return new HttpResponse(null, { status: 204 });
  }),

  http.post(`${BASE}/merchant/logout`, async ({ request }) => {
    await withDelay(150, 300);
    const token = tokenFromRequest(request);
    if (token) db.revokeToken(token);
    return new HttpResponse(null, { status: 204 });
  }),

  http.get(`${BASE}/merchant/account`, async ({ request }) => {
    await withDelay();
    const token = tokenFromRequest(request);
    if (!token) return unauthorized();
    const account = db.accountByToken(token);
    if (!account) return unauthorized();
    return HttpResponse.json(account);
  }),

  http.get(`${BASE}/merchant/wallet`, async ({ request }) => {
    await withDelay();
    if (!authenticated(request)) return unauthorized();
    return HttpResponse.json({
      wallets: db.listWallets().map((wallet) => ({
        id: wallet.id,
        network: wallet.blockchain === "TON" ? "TON" : "TRON",
        address: wallet.address,
        label: wallet.label,
        balance: wallet.balance,
        currency: "USDT",
        createdAt: wallet.createdAt,
      })),
    });
  }),

  http.post(`${BASE}/merchant/wallet`, async ({ request }) => {
    await withDelay(400, 900);
    if (!authenticated(request)) return unauthorized();
    const body = (await request.json()) as { network?: "TRON" | "TON"; label?: string };
    if (!body.network) {
      return HttpResponse.json(
        { code: "VALIDATION", message: "errors.validation" },
        { status: 400 },
      );
    }

    if (body.network !== "TRON") {
      return HttpResponse.json(
        { code: "NETWORK_NOT_SUPPORTED", message: "wallets.onlyTrc20" },
        { status: 400 },
      );
    }
    const wallet = db.createWallet("USDT_TRC20", body.label);
    return HttpResponse.json({
      id: wallet.id,
      network: "TRON",
      address: wallet.address,
      label: wallet.label,
      balance: wallet.balance,
      currency: "USDT",
      createdAt: wallet.createdAt,
    });
  }),

  http.put(`${BASE}/merchant/wallet`, async ({ request }) => {
    await withDelay();
    if (!authenticated(request)) return unauthorized();
    const body = (await request.json()) as RenameWalletRequest;
    const wallet = db.renameWallet(body.id, body.label);
    if (!wallet) {
      return HttpResponse.json(
        { code: "NOT_FOUND", message: "errors.notFound" },
        { status: 404 },
      );
    }
    return HttpResponse.json({
      id: wallet.id,
      network: wallet.blockchain === "TON" ? "TON" : "TRON",
      address: wallet.address,
      label: wallet.label,
      balance: wallet.balance,
      currency: "USDT",
      createdAt: wallet.createdAt,
    });
  }),

  http.get(`${BASE}/merchant/wallet/:id`, async ({ request, params }) => {
    await withDelay();
    if (!authenticated(request)) return unauthorized();
    const wallet = db.walletById(params.id as string);
    if (!wallet) {
      return HttpResponse.json(
        { code: "NOT_FOUND", message: "errors.notFound" },
        { status: 404 },
      );
    }
    return HttpResponse.json({
      wallet: {
        id: wallet.id,
        network: wallet.blockchain === "TON" ? "TON" : "TRON",
        address: wallet.address,
        label: wallet.label,
        balance: wallet.balance,
        currency: "USDT",
        createdAt: wallet.createdAt,
      },
      recentTransactions: [],
    });
  }),

  http.post(`${BASE}/merchant/wallet/withdrawal`, async ({ request }) => {
    await withDelay(700, 1100);
    if (!authenticated(request)) return unauthorized();
    const body = (await request.json()) as WithdrawalRequest & { toAddress?: string };
    const result = db.addWithdrawal(body.walletId, body.toAddress ?? body.destination, Number(body.amount));
    if (typeof result === "string") {
      const map: Record<string, { status: number; message: string }> = {
        WALLET_NOT_FOUND: { status: 404, message: "errors.notFound" },
        INVALID_AMOUNT: { status: 400, message: "errors.validation" },
        INSUFFICIENT_FUNDS: { status: 400, message: "withdraw.insufficient" },
      };
      const err = map[result];
      return HttpResponse.json(
        { code: result, message: err.message },
        { status: err.status },
      );
    }
    return HttpResponse.json(
      {
        transactionId: result.id,
        status: result.status.toUpperCase(),
      },
      { status: 200 },
    );
  }),

  http.get(`${BASE}/merchant/transactions`, async ({ request }) => {
    await withDelay();
    if (!authenticated(request)) return unauthorized();
    const url = new URL(request.url);
    const rawType = url.searchParams.get("type");
    const type =
      rawType === "INCOME"
        ? "income"
        : rawType === "WITHDRAWAL"
          ? "withdrawal"
          : (rawType as "income" | "withdrawal" | "all" | null) ?? "all";
    const walletId = url.searchParams.get("walletId") ?? undefined;
    const q = url.searchParams.get("q") ?? undefined;
    const limit = Number(url.searchParams.get("limit") ?? 50);
    const offset = Number(url.searchParams.get("offset") ?? 0);
    const response = db.listTransactions({ type, walletId, q, limit, offset });
    return HttpResponse.json({
      items: response.items.map((item) => ({
        id: item.id,
        walletId: item.walletId,
        type: item.type.toUpperCase(),
        status: item.status.toUpperCase(),
        amount: item.amount,
        currency: "USDT",
        txHash: item.txHash,
        counterparty: item.counterparty,
        createdAt: item.createdAt,
        confirmedAt: item.status === "confirmed" ? item.createdAt : null,
      })),
      total: response.total,
    });
  }),
];

function authenticated(request: Request): boolean {
  const token = tokenFromRequest(request);
  if (!token) return false;
  return Boolean(db.accountByToken(token));
}
