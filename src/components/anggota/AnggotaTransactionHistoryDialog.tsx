import * as React from "react";
import { ChevronDown, ChevronUp, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type HistoryRow = {
  tanggal: string;
  angsuran: string;
  tipe: string;
  nominal: string;
  pokok: string;
  bunga: string;
  hutangPokok: string;
  hutangBunga: string;
  sisa: string;
};

const historyRows: HistoryRow[] = [
  { tanggal: "23-12-2026", angsuran: "1", tipe: "Bayar Angsuran", nominal: "929.166,66", pokok: "833.333,33", bunga: "95.833,33", hutangPokok: "0,00", hutangBunga: "0,00", sisa: "9.166.666,67" },
];

function SortIcon({ active = false }: { active?: boolean }) {
  return <span className="ml-1 inline-flex flex-col leading-[7px] text-[#263957]"><ChevronUp className={active ? "h-3 w-3 text-[#283d60]" : "h-3 w-3"} /><ChevronDown className="h-3 w-3" /></span>;
}

export default function AnggotaTransactionHistoryDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [startDate, setStartDate] = React.useState("");
  const [endDate, setEndDate] = React.useState("");
  const [pageSize, setPageSize] = React.useState("20");

  const visibleRows = historyRows.filter((row) => (!startDate || row.tanggal.includes(startDate)) && (!endDate || row.tanggal.includes(endDate))).slice(0, Number(pageSize));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[calc(100vh-28px)] w-[calc(100vw-28px)] max-w-[1176px] flex-col overflow-hidden rounded-[16px] border-0 bg-white p-0 text-[#26354d] shadow-2xl [&>button]:hidden">
        <div className="flex items-center justify-between border-b border-[#d2dbe8] px-6 py-4 sm:px-7">
          <h2 className="text-[18px] font-bold">Riwayat Transaksi</h2>
          <button type="button" aria-label="Tutup modal" onClick={() => onOpenChange(false)} className="rounded-md p-1 text-[#858585] hover:bg-slate-100"><X className="h-5 w-5 stroke-[4]" /></button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-3 py-6 sm:px-7">
          <div className="text-[13px] font-medium text-[#173b70]">Tanggal Transaksi</div>
          <div className="mt-2 grid gap-7 md:grid-cols-[1fr_1fr_auto] md:items-center">
            <div className="relative"><Input value={startDate} onChange={(event) => setStartDate(event.target.value)} placeholder="Tanggal awal" className="h-8 rounded-md border-[#cbd5e3] pr-10 text-[13px] shadow-none" /><button type="button" aria-label="Kosongkan tanggal awal" onClick={() => setStartDate("")} className="absolute inset-y-0 right-0 grid w-8 place-items-center rounded-r-md bg-[#7d8fac] text-white"><X className="h-4 w-4 stroke-[4]" /></button></div>
            <div className="relative"><Input value={endDate} onChange={(event) => setEndDate(event.target.value)} placeholder="Tanggal akhir" className="h-8 rounded-md border-[#cbd5e3] pr-10 text-[13px] shadow-none" /><button type="button" aria-label="Kosongkan tanggal akhir" onClick={() => setEndDate("")} className="absolute inset-y-0 right-0 grid w-8 place-items-center rounded-r-md bg-[#7d8fac] text-white"><X className="h-4 w-4 stroke-[4]" /></button></div>
            <Button type="button" className="h-8 rounded-md bg-[#7d8fac] px-4 text-[13px] font-semibold text-white hover:bg-[#687b9c]"><Search className="mr-1 h-4 w-4" />Cari</Button>
          </div>

          <div className="mt-4 flex items-center gap-1 text-[13px] text-[#333]"><span>Show</span><Select value={pageSize} onValueChange={setPageSize}><SelectTrigger className="h-6 w-[45px] rounded-sm border-[#9fa8b7] px-1.5 text-[12px] shadow-none"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="10">10</SelectItem><SelectItem value="20">20</SelectItem><SelectItem value="50">50</SelectItem></SelectContent></Select><span>entries</span></div>

          <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[980px] border-collapse text-[12px] text-[#263d66]"><thead><tr className="border-b border-[#c9d3e2] text-left font-bold uppercase tracking-wide text-[#202c42]"><th className="w-[5%] px-2 py-2">No.</th><th className="w-[7%] bg-[#eef1f6] px-1 py-2"><div className="flex items-center justify-center gap-0.5 text-center"> <span>Angsuran<br />Ke-</span> <SortIcon /></div></th><th className="w-[11%] px-2 py-2">Tanggal <SortIcon /></th><th className="px-2 py-2">Tipe Transaksi</th><th className="px-2 py-2">Nominal</th><th className="px-2 py-2">Angsuran<br />Pokok</th><th className="px-2 py-2">Angsuran<br />Bunga</th><th className="px-2 py-2">Hutang<br />Pokok</th><th className="px-2 py-2">Hutang<br />Bunga</th><th className="px-2 py-2">Sisa Pinjaman<br />Akhir</th></tr></thead><tbody>{visibleRows.map((row, index) => <tr key={`${row.tanggal}-${index}`} className="border-b border-[#c9d3e2]"><td className="px-2 py-1.5">{index + 1}</td><td className="bg-[#eef1f6] px-1 py-1.5 text-center">{row.angsuran}</td><td className="px-2 py-1.5">{row.tanggal}</td><td className="px-2 py-1.5">{row.tipe}</td><td className="px-2 py-1.5 text-right text-[#16a000]">{row.nominal}</td><td className="px-2 py-1.5 text-right text-[#16a000]">{row.pokok}</td><td className="px-2 py-1.5 text-right text-[#16a000]">{row.bunga}</td><td className="px-2 py-1.5 text-right text-[#16a000]">{row.hutangPokok}</td><td className="px-2 py-1.5 text-right text-[#16a000]">{row.hutangBunga}</td><td className="px-2 py-1.5 text-right text-[#16a000]">{row.sisa}</td></tr>)}</tbody></table></div>
          <div className="mt-5 flex flex-col items-start justify-between gap-3 text-[13px] text-[#333] sm:flex-row sm:items-center"><span>Showing {visibleRows.length ? 1 : 0} to {visibleRows.length} of {historyRows.length} entries</span><div className="inline-flex rounded-sm"><button type="button" disabled className="h-8 bg-[#eef1f6] px-3 text-[#cbd2dd]">Previous</button><span className="grid h-8 w-8 place-items-center bg-[#5745f6] font-semibold text-white">1</span><button type="button" disabled className="h-8 bg-[#eef1f6] px-3 text-[#cbd2dd]">Next</button></div></div>
        </div>

        <div className="flex justify-end border-t border-[#d2dbe8] px-6 py-4 sm:px-7"><Button type="button" onClick={() => onOpenChange(false)} className="h-8 rounded-md bg-[#7d8fac] px-4 text-[13px] font-semibold text-white hover:bg-[#687b9c]"><X className="mr-1 h-4 w-4 stroke-[4]" />Tutup</Button></div>
      </DialogContent>
    </Dialog>
  );
}
