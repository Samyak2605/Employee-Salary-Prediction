"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { fetchUserWalletDetails, type UserWalletTransaction } from "@/lib/api/wallet";
import Loading from "@/components/loading";
import { Wallet, ArrowUpCircle, ArrowDownCircle } from "lucide-react";

type WalletDetailModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: number;
  userName: string;
};

export default function WalletDetailModal({
  open,
  onOpenChange,
  userId,
  userName,
}: WalletDetailModalProps) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["user-wallet-details", userId],
    queryFn: () => fetchUserWalletDetails(userId),
    enabled: open && userId > 0,
  });

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (date: Date | string) => {
    const dateObj = date instanceof Date ? date : new Date(date);
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(dateObj);
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = "px-2 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1";
    const statusLower = status.toLowerCase();
    return statusLower === "credit"
      ? `${baseClasses} bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200`
      : `${baseClasses} bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200`;
  };

  const walletDetails = data?.data;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-5xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl font-bold">
            <Wallet className="h-6 w-6" />
            Wallet Details 
          </DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loading />
          </div>
        ) : isError ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center dark:border-red-800 dark:bg-red-900/20">
            <p className="text-red-600 dark:text-red-400">
              Failed to load wallet details. Please try again.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Wallet Balance Card */}
            <div className="rounded-xl border  p-6  shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium ">
                    Current Wallet Balance
                  </p>
                  <p className="mt-1 text-3xl font-bold">
                    {formatAmount(walletDetails?.user?.walletBalance || 0)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <p className=" font-semibold">Total Transactions :</p>
                  <p className="font-semibold">{walletDetails?.totalTransactions || 0}</p>
                </div>
              </div>
             
            </div>

            {/* User Info */}
            {walletDetails?.user && (
              <div className="grid grid-cols-2 gap-x-8 gap-y-2 rounded-lg border p-4">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold">User ID:</p>
                  <p className="font-semibold">{walletDetails?.user?.id || userId}</p>
                </div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold">Name:</p>
                  <p className="font-medium">{walletDetails.user.name}</p>
                </div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold">Email:</p>
                  <p className="font-medium">{walletDetails.user.email || "Not provided"}</p>
                </div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold">Phone:</p>
                  <p className="font-medium">{walletDetails.user.phone || "Not provided"}</p>
                </div>
              </div>
            )}

            {/* Transaction History */}
            <div>
              <h3 className="mb-3 text-lg font-semibold">Transaction History</h3>
              
              {walletDetails?.transactions && walletDetails.transactions.length > 0 ? (
                <div className="overflow-x-auto rounded-md border">
                  <Table className="min-w-[800px] table-fixed">
                    <TableHeader>
                      <TableRow>
                        <TableHead style={{ width: "70px" }} className="px-4 py-3 text-center">ID</TableHead>
                        <TableHead style={{ width: "250px" }} className="px-4 py-3 text-center">Message</TableHead>
                        <TableHead style={{ width: "100px" }} className="px-4 py-3 text-center">Type</TableHead>
                        <TableHead style={{ width: "130px" }} className="px-4 py-3 text-center">Prev. Balance</TableHead>
                        <TableHead style={{ width: "130px" }} className="px-4 py-3 text-center">Amount</TableHead>
                        <TableHead style={{ width: "170px" }} className="px-4 py-3 text-center">Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {walletDetails.transactions.map((transaction: UserWalletTransaction) => (
                        <TableRow key={transaction.id}>
                          <TableCell className="px-4 py-3 text-center font-medium">
                            {transaction.id}
                          </TableCell>
                          <TableCell className="px-4 py-3 text-center truncate">
                            {transaction.message}
                          </TableCell>
                          <TableCell className="px-4 py-3 text-center">
                            <span className={getStatusBadge(transaction.status)}>
                              {transaction.status.toLowerCase() === "credit" ? (
                                <ArrowUpCircle className="h-3 w-3" />
                              ) : (
                                <ArrowDownCircle className="h-3 w-3" />
                              )}
                              {transaction.status.charAt(0).toUpperCase() +
                                transaction.status.slice(1).toLowerCase()}
                            </span>
                          </TableCell>
                          <TableCell className="px-4 py-3 text-center">
                            {formatAmount(transaction.previousBalance)}
                          </TableCell>
                          <TableCell
                            className={`px-4 py-3 text-center font-semibold ${
                              transaction.status.toLowerCase() === "credit"
                                ? "text-green-600 dark:text-green-400"
                                : "text-red-600 dark:text-red-400"
                            }`}
                          >
                            {transaction.status.toLowerCase() === "credit" ? "+" : "-"}
                            {formatAmount(transaction.amount)}
                          </TableCell>
                          <TableCell className="px-4 py-3 text-center text-sm">
                            {formatDate(transaction.created)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="rounded-lg border border-gray-200  p-6 text-center dark:border-gray-700 ">
                  <p className="">
                    No transactions found for this user.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

