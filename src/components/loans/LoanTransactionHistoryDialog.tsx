"use client";

import * as React from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Search, X, ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useNavigate } from "react-router-dom";
import {
  getLoanTransactionsForAccount,
  LOAN_TRANSACTIONS_UPDATED_EVENT,
} from "@/lib/loanTransactionStore";

type Row = {
  angsuranKe: string;
  periodeAngsuran: string;
  tanggal: string;
  tipe: string;
  nominal: string;
  angsuranPokok: string;
  angsuranBunga: string;
  hutangPokok: string;
  hutangBunga: string;
  denda: string;
  sisaPinjamanAkhir: string;
  keterangan: string;
  canceled?: boolean;
};

const seed: Row[] = [
  {
    angsuranKe: "",
    periodeAngsuran: "03-2026 s/d 04-2026",
    tanggal: "20-04-2026",
    tipe: "Pembayaran 2 Tagihan",
    nominal: "1.833.334",
    angsuranPokok: "1.666.666",
    angsuranBunga: "166.668",
    hutangPokok: "0,00",
    hutangBunga: "0,00",
    denda: "0,00",
    sisaPinjamanAkhir: "8.750.000",
    keterangan: "Pembayaran dua billing secara bersamaan",
  },
  {
    angsuranKe: "",
    periodeAngsuran: "04-2026 s/d 05-2026",
    tanggal: "17-04-2026",
    tipe: "Pembayaran 2 Tagihan",
    nominal: "1.916.667",
    angsuranPokok: "1.750.000",
    angsuranBunga: "166.667",
    hutangPokok: "0,00",
    hutangBunga: "0,00",
    denda: "0,00",
    sisaPinjamanAkhir: "8.166.667",
    keterangan: "Pembayaran dua billing secara bersamaan",
  },
  {
    angsuranKe: "",
    periodeAngsuran: "05-2026 s/d 06-2026",
    tanggal: "10-04-2026",
    tipe: "Pembayaran 2 Tagihan",
    nominal: "1.833.334",
    angsuranPokok: "1.666.666",
    angsuranBunga: "166.668",
    hutangPokok: "0,00",
    hutangBunga: "0,00",
    denda: "0,00",
    sisaPinjamanAkhir: "7.583.333",
    keterangan: "Pembayaran dua billing secara bersamaan",
  },
  {
    angsuranKe: "",
    periodeAngsuran: "06-2026",
    tanggal: "05-04-2026",
    tipe: "Pembayaran Angsuran",
    nominal: "500.000",
    angsuranPokok: "416.667",
    angsuranBunga: "83.333",
    hutangPokok: "0,00",
    hutangBunga: "0,00",
    denda: "0,00",
    sisaPinjamanAkhir: "9.583.333",
    keterangan: "Transaksi pembayaran angsuran",
  },
  {
    angsuranKe: "",
    periodeAngsuran: "07-2026",
    tanggal: "28-03-2026",
    tipe: "Pembayaran Angsuran",
    nominal: "79.861",
    angsuranPokok: "0,00",
    angsuranBunga: "79.861",
    hutangPokok: "0,00",
    hutangBunga: "0,00",
    denda: "0,00",
    sisaPinjamanAkhir: "9.583.333",
    keterangan: "Transaksi pembayaran angsuran",
  },
];

const R = "rounded-[5px]";
const H = "h-[30px]";

export default function LoanTransactionHistoryDialog({
  open,
  onOpenChange,
  accountNo,
  showNoteColumn = false,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  accountNo: string;
  showNoteColumn?: boolean;
}) {
  const navigate = useNavigate();
  const [dateStart, setDateStart] = React.useState("");
  const [dateEnd, setDateEnd] = React.useState("");
  const [pageSize, setPageSize] = React.useState<number>(20);
  const [page, setPage] = React.useState(1);
  const [savedRows, setSavedRows] = React.useState(() =>
    getLoanTransactionsForAccount(accountNo),
  );

  React.useEffect(() => {
    const refresh = () => setSavedRows(getLoanTransactionsForAccount(accountNo));
    refresh();
    window.addEventListener(LOAN_TRANSACTIONS_UPDATED_EVENT, refresh);
    return () => window.removeEventListener(LOAN_TRANSACTIONS_UPDATED_EVENT, refresh);
  }, [accountNo]);

  React.useEffect(() => {
    if (!open) return;
    setDateStart("");
    setDateEnd("");
    setPageSize(20);
    setPage(1);
  }, [open]);

  const transactionRows = React.useMemo(
    () =>
      savedRows.map((saved) => {
        const tanggal = saved.transactionNo
          .slice(3, 9)
          .replace(/(\d{2})(\d{2})(\d{2})/, "$1-$2-20$3");
        return {
          ...seed[1],
          tanggal,
          periodeAngsuran: saved.periodeTagihan ?? "06-2026",
          tipe: "Pembayaran Angsuran",
          keterangan: saved.keterangan,
        };
      }),
    [savedRows],
  );

  const filtered = React.useMemo(() => {
    const s = dateStart.trim();
    const e = dateEnd.trim();

    return [...transactionRows, ...seed].filter((r) => {
      const okStart = s ? r.tanggal.includes(s) : true;
      const okEnd = e ? r.tanggal.includes(e) : true;
      return okStart && okEnd;
    });
  }, [dateEnd, dateStart, transactionRows]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  React.useEffect(() => setPage(1), [pageSize, dateStart, dateEnd]);

  const paged = React.useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  const showingStart = filtered.length === 0 ? 0 : (page - 1) * pageSize + 1;
  const showingEnd = Math.min(filtered.length, page * pageSize);

  const headerTh =
    "px-[8px] py-2.5 text-left text-[12px] font-extrabold uppercase tracking-wide text-[#263957]";
  const tdBase = "px-[8px] py-2.5 text-[12px] font-normal text-[#173b70]";

  const selectTriggerCls = cn(
    H,
    "w-[96px] border-[#cbd5e1] bg-white text-[#173b70]",
    R,
    "shadow-none",
    "focus-visible:ring-1 focus-visible:ring-[#8aa0c0] focus-visible:ring-offset-0",
  );

  const inputCls = cn(
    H,
    "border-[#cbd5e1] bg-white text-[#173b70] placeholder:text-[#94a3b8]",
    R,
    "shadow-none",
    "focus-visible:ring-1 focus-visible:ring-[#8aa0c0] focus-visible:ring-offset-0",
  );

  const btnCariCls = cn(
    H,
    "px-4",
    R,
    "bg-[#7e93b3] text-white hover:bg-[#6f84a5]",
  );

  const btnTutupFooterCls = cn(
    H,
    "w-[96px] px-3",
    "bg-[#7e93b3] text-white hover:bg-[#6f84a5]",
    R,
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "w-[calc(100vw-1rem)] sm:w-[calc(100vw-2.5rem)]",
          "max-w-[1180px]",
          "max-h-[75vh]",
          "flex flex-col overflow-hidden",
          R,
          "border-slate-200 p-0 shadow-2xl",
          "[&>button[aria-label=Close]]:hidden",
          "[&>button.absolute.right-4.top-4]:hidden",
          "[&_[data-slot=dialog-close]]:hidden",
          "[&_[data-radix-dialog-close]]:hidden",
        )}
      >
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-white">
          <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-white px-6 py-4">
            <div className="min-w-0">
              <div className="text-[18px] font-bold tracking-tight text-slate-800">
                Riwayat Transaksi
              </div>
              <div className="sr-only">{accountNo}</div>
            </div>

            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className={cn(
                "inline-flex h-9 w-9 items-center justify-center",
                R,
                "text-slate-500 transition hover:bg-slate-100 hover:text-slate-700",
              )}
              aria-label="Tutup"
              title="Tutup"
            >
              <X className="h-5 w-5 stroke-[3]" />
            </button>
          </div>

          <Separator className="bg-slate-200" />

          <div
            className="min-h-0 flex-1 overflow-y-auto px-6 py-8"
          >
            <div className="grid gap-3">
              <div className="text-[13px] font-medium text-[#173b70]">
                Tanggal Transaksi
              </div>

              <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-center">
                <div className="relative">
                  <Input
                    value={dateStart}
                    onChange={(e) => setDateStart(e.target.value)}
                    placeholder="Tanggal awal"
                    className={cn(inputCls, "w-full pr-10")}
                  />
                  <button
                    type="button"
                    onClick={() => setDateStart("")}
                    className="absolute inset-y-0 right-0 inline-flex w-8 items-center justify-center rounded-r-[5px] bg-[#7e93b3] text-white hover:bg-[#6f84a5]"
                    aria-label="Hapus tanggal awal"
                  >
                    <X className="h-4 w-4 stroke-[3]" />
                  </button>
                </div>

                <div className="relative">
                  <Input
                    value={dateEnd}
                    onChange={(e) => setDateEnd(e.target.value)}
                    placeholder="Tanggal akhir"
                    className={cn(inputCls, "w-full pr-10")}
                  />
                  <button
                    type="button"
                    onClick={() => setDateEnd("")}
                    className="absolute inset-y-0 right-0 inline-flex w-8 items-center justify-center rounded-r-[5px] bg-[#7e93b3] text-white hover:bg-[#6f84a5]"
                    aria-label="Hapus tanggal akhir"
                  >
                    <X className="h-4 w-4 stroke-[3]" />
                  </button>
                </div>

                <Button
                  onClick={() =>
                    toast("Cari (prototype)", {
                      description: "Filter diterapkan otomatis saat Anda mengetik.",
                    })
                  }
                  className={btnCariCls}
                >
                  <Search className="mr-2 h-4 w-4" />
                  Cari
                </Button>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-2">
                <div className="text-[13px] text-slate-700">Show</div>
                <Select
                  value={String(pageSize)}
                  onValueChange={(v) => setPageSize(Number(v))}
                >
                  <SelectTrigger className={selectTriggerCls}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className={cn("border-slate-200", R)}>
                    {[10, 20, 50, 100].map((n) => (
                      <SelectItem key={n} value={String(n)}>
                        {n}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="text-[13px] text-slate-700">entries</div>
              </div>

              <div className={cn("mt-2 overflow-hidden border-y border-slate-200", R)}>
                <div className="safe-x-scroll bg-white">
                  <table className="w-full min-w-[1125px] table-fixed border-collapse">
                    <colgroup>
                      <col className="w-[58px]" />
                      <col className="w-[80px]" />
                      <col className="w-[100px]" />
                      <col className="w-[130px]" />
                      <col className="w-[115px]" />
                      <col className="w-[110px]" />
                      <col className="w-[120px]" />
                      <col className="w-[120px]" />
                      <col className="w-[115px]" />
                      <col className="w-[115px]" />
                      <col className="w-[130px]" />
                      <col className="w-[170px]" />
                      {showNoteColumn ? <col className="w-[170px]" /> : null}
                      <col className="w-[90px]" />
                    </colgroup>
                  <thead className="bg-white">
                    <tr className="border-b border-[#d5dce7]">
                        <th className={cn(headerTh, "whitespace-nowrap")}>No.</th>

                        <th className={cn(headerTh, "px-2 leading-tight whitespace-nowrap")}>
                          Angsuran<br />Ke-
                        </th>

                        <th className={cn(headerTh, "px-1")}>
                          Tanggal
                          <br />
                          Transaksi
                        </th>

                        <th className={cn(headerTh, "w-[130px] whitespace-nowrap")}>
                          Periode<br />Tagihan
                        </th>

                        <th className={cn(headerTh, "w-[115px]")}>
                          Tipe<br />Transaksi
                        </th>

                        <th className={cn(headerTh, "w-[110px]")}>Nominal</th>

                        <th className={cn(headerTh, "w-[120px]")}>
                          Angsuran<br />Pokok
                        </th>

                        <th className={cn(headerTh, "w-[120px] whitespace-nowrap")}>
                          Angsuran<br />Bunga
                        </th>

                        <th className={cn(headerTh, "w-[115px]")}>
                          Hutang<br />Pokok
                        </th>

                        <th className={cn(headerTh, "w-[115px]")}>
                          Hutang<br />Bunga
                        </th>

                        <th className={cn(headerTh, "w-[130px]")}>
                          Sisa Pinjaman<br />Akhir
                        </th>

                        <th className={cn(headerTh, "w-[170px] whitespace-nowrap")}>Keterangan</th>

                        {showNoteColumn ? (
                          <th className={cn(headerTh, "w-[170px] whitespace-nowrap")}>Catatan</th>
                        ) : null}

                        <th className={cn(headerTh, "w-[90px] text-left")}>
                          DETAIL<br />TRANSAKSI
                        </th>
                      </tr>
                    </thead>

                    <tbody className="bg-white">
                      {paged.length === 0 ? (
                        <tr>
                          <td
                          colSpan={showNoteColumn ? 14 : 13}
                          className="px-4 py-10 text-center text-sm text-slate-600"
                        >
                            Tidak ada transaksi.
                          </td>
                        </tr>
                      ) : (
                        paged.map((r, idx) => {
                          const derivedNo = (page - 1) * pageSize + idx + 1;
                          const trxNo = `BA/${r.tanggal.replace(/-/g, "")}/${String(
                            derivedNo,
                          ).padStart(4, "0")}`;

                          return (
                            <tr
                              key={`${r.tanggal}-${derivedNo}`}
                              className="border-t border-[#d5dce7] bg-white"
                            >
                              <td className={cn(tdBase, "text-slate-700 tabular-nums")}>
                                {derivedNo}
                              </td>

                              <td className={cn(tdBase, "w-[80px] px-2 text-slate-700 tabular-nums")}>
                                {derivedNo <= 5 ? derivedNo : "-"}
                              </td>

                              <td
                                className={cn(
                                  tdBase,
                                  "px-1 text-slate-900 tabular-nums whitespace-nowrap",
                                )}
                              >
                                {r.tanggal}
                              </td>

                              <td className={cn(tdBase, "w-[130px] text-slate-900 whitespace-nowrap")}>
                                {r.periodeAngsuran}
                              </td>

                              <td className={cn(tdBase, "w-[115px] text-slate-900")}>
                                <div className="whitespace-normal leading-snug">
                                  Pembayaran Angsuran
                                </div>
                              </td>

                              <td
                                className={cn(
                                  tdBase,
                                  "text-right text-emerald-700 tabular-nums whitespace-nowrap",
                                )}
                              >
                                {r.nominal}
                              </td>

                              <td
                                className={cn(
                                  tdBase,
                                  "text-right text-emerald-700 tabular-nums whitespace-nowrap",
                                )}
                              >
                                {r.angsuranPokok}
                              </td>

                              <td
                                className={cn(
                                  tdBase,
                                  "text-right text-emerald-700 tabular-nums whitespace-nowrap",
                                )}
                              >
                                {r.angsuranBunga}
                              </td>

                              <td
                                className={cn(
                                  tdBase,
                                  "text-right text-emerald-700 tabular-nums whitespace-nowrap",
                                )}
                              >
                                {r.hutangPokok}
                              </td>

                              <td
                                className={cn(
                                  tdBase,
                                  "text-right text-emerald-700 tabular-nums whitespace-nowrap",
                                )}
                              >
                                {r.hutangBunga}
                              </td>

                              <td
                                className={cn(
                                  tdBase,
                                  "text-right text-emerald-700 tabular-nums whitespace-nowrap",
                                )}
                              >
                                {r.sisaPinjamanAkhir}
                              </td>

                              <td className={cn(tdBase, "max-w-[170px] text-slate-700")}>
                                <div className="whitespace-normal leading-snug">
                                  {r.keterangan || "-"}
                                </div>
                              </td>

                              {showNoteColumn ? (
                                <td className={cn(tdBase, "max-w-[170px] text-slate-700")}>
                                  <div className="whitespace-normal leading-snug">
                                    {r.keterangan || "-"}
                                  </div>
                                </td>
                              ) : null}

                              <td className={cn(tdBase, "w-[90px] text-center")}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onOpenChange(false);
                                    navigate(
                                      `/loans/transactions/${encodeURIComponent(trxNo)}`,
                                    );
                                  }}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-transparent text-slate-500 ring-0 transition hover:bg-slate-100 hover:text-slate-700"
                                  aria-label="Lihat detail transaksi"
                                  title="Lihat detail transaksi"
                                >
                                  <ExternalLink className="h-5 w-5" />
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-sm text-slate-700">
                  Showing {showingStart} to {showingEnd} of {filtered.length} entries
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    className={cn(
                      "h-9 border-[#dce3ed] bg-[#f1f4f9] px-3 text-[#a7b3c5] hover:bg-[#e8edf4]",
                      R,
                    )}
                    disabled={page === 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="mr-1 h-4 w-4" />
                    Previous
                  </Button>

                  <div
                    className={cn(
                      "inline-flex h-9 min-w-9 items-center justify-center bg-violet-600 px-4 text-sm font-extrabold text-white",
                      R,
                    )}
                  >
                    {page}
                  </div>

                  <Button
                    variant="outline"
                    className={cn(
                      "h-9 border-[#dce3ed] bg-[#f1f4f9] px-3 text-[#a7b3c5] hover:bg-[#e8edf4]",
                      R,
                    )}
                    disabled={page === pageCount}
                    onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
                  >
                    Next
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <Separator className="bg-slate-200" />

          <div className="sticky bottom-0 border-t border-slate-200 bg-white px-5 py-4 sm:px-6">
            <div className="flex justify-end">
              <Button onClick={() => onOpenChange(false)} className={btnTutupFooterCls}>
                <X className="mr-2 h-4 w-4" />
                Tutup
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
