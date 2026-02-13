export type WalletTransactionStatus = "credit" | "debit";

export interface WalletTransaction {
  id: number;
  uid: number;
  name: string;
  message: string;
  status: WalletTransactionStatus;
  amount: number;
  created: Date | string; 
}

