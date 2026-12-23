import LoanTransactionHistoryDialog from "@/components/loans/LoanTransactionHistoryDialog";

export default function AnggotaTransactionHistoryDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <LoanTransactionHistoryDialog
      open={open}
      onOpenChange={onOpenChange}
      accountNo=""
    />
  );
}

export { LoanTransactionHistoryDialog };
