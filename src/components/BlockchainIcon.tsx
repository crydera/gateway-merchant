import type { Blockchain } from "@/types";

import styles from "./BlockchainIcon.module.css";

const COLORS: Record<Blockchain, string> = {
  BTC: "#F7931A",
  ETH: "#627EEA",
  USDT_TRC20: "#26A17B",
  USDT_ERC20: "#26A17B",
  TRX: "#FF060A",
  SOL: "#9945FF",
  TON: "#0098EA",
};

const SHORT: Record<Blockchain, string> = {
  BTC: "₿",
  ETH: "Ξ",
  USDT_TRC20: "₮",
  USDT_ERC20: "₮",
  TRX: "T",
  SOL: "◎",
  TON: "◈",
};

interface Props {
  blockchain: Blockchain;
  size?: number;
}

export function BlockchainIcon({ blockchain, size = 32 }: Props) {
  return (
    <span
      className={styles.icon}
      style={{
        width: size,
        height: size,
        background: `${COLORS[blockchain]}20`,
        color: COLORS[blockchain],
        fontSize: size * 0.5,
      }}
      title={blockchain}
    >
      {SHORT[blockchain]}
    </span>
  );
}

export function blockchainTicker(blockchain: Blockchain): string {
  switch (blockchain) {
    case "BTC":
      return "BTC";
    case "ETH":
      return "ETH";
    case "USDT_TRC20":
    case "USDT_ERC20":
      return "USDT";
    case "TRX":
      return "TRX";
    case "SOL":
      return "SOL";
    case "TON":
      return "TON";
  }
}
