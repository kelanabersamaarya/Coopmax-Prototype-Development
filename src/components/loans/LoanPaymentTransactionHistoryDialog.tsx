import LoanTransactionHistoryDialog from "@/components/loans/LoanTransactionHistoryDialog";

export default function LoanPaymentTransactionHistoryDialog({
  open,
  onOpenChange,
  accountNo,
  showNoteColumn,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accountNo: string;
  showNoteColumn?: boolean;
}) {
  return (
    <LoanTransactionHistoryDialog
      open={open}
      onOpenChange={onOpenChange}
      accountNo={accountNo}
      showNoteColumn={showNoteColumn}
    />
  );
}

export { LoanTransactionHistoryDialog };
