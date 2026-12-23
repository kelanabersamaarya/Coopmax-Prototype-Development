import * as React from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import DatePickerDmyField from "@/components/loans/DatePickerDmyField";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import LoanInstallmentPaymentV2Table from "@/components/loans/LoanInstallmentPaymentV2Table";

const R = "rounded-[5px]";
const H = "h-[30px]";
const GAP = "gap-[15px]";

const TX_TYPES = ["Bayar Angsuran"] as const;
const COLLECTORS = [
  "Pilih Kolektor",
  "Dinda Sudiati",
  "Kolektor A",
  "Kolektor B",
] as const;

function toDmyFromIso(iso: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((iso ?? "").trim());
  if (!m) return "";
  return `${m[3]}-${m[2]}-${m[1]}`;
}

function FieldRow({
  label,
  required = false,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-[220px_minmax(0,1fr)] sm:items-center">
      <div className="text-[14px] font-normal text-slate-900">
        {label}
        {required ? <span className="text-rose-600">*</span> : null}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export default function LoanInstallmentPaymentV2({
  hideBillingDetails = false,
}: {
  hideBillingDetails?: boolean;
}) {
  const [tanggal, setTanggal] = React.useState(() => {
    const todayIso = new Date().toISOString().slice(0, 10);
    return toDmyFromIso(todayIso) || "07-05-2026";
  });

  const [jenis, setJenis] = React.useState<(typeof TX_TYPES)[number]>(
    "Bayar Angsuran",
  );
  const [kolektor, setKolektor] = React.useState<(typeof COLLECTORS)[number]>(
    "Pilih Kolektor",
  );

  const selectTriggerCls = cn(
    H,
    R,
    "w-full border border-slate-200 bg-white px-3 text-[14px] font-medium text-slate-900 shadow-sm",
    "justify-between",
    "[&>svg]:text-slate-400",
  );

  return (
    <div className="min-h-screen bg-[hsl(var(--app-bg))]">
      <div className="w-full px-2 py-6 md:px-3 md:py-8">
        <div className="flex items-baseline gap-2">
          <h1 className="text-2xl font-semibold tracking-tight text-black">
            Transaksi Pinjaman
          </h1>
          <div className="text-base font-normal tracking-tight text-black">
            Pembayaran
          </div>
        </div>

        <Card className="mx-auto mt-6 max-w-[920px] overflow-hidden rounded-3xl border-slate-200/70 bg-white/90 p-0 shadow-sm backdrop-blur">
          {/* Default halaman 12px, tapi TIDAK memaksa semua child */}
          <div className="text-[12px]">
            <div className="px-6 py-6 sm:px-8">
              <div className={cn("grid", GAP)}>
                <FieldRow label="Tanggal" required>
                  <DatePickerDmyField
                    value={tanggal}
                    onChange={setTanggal}
                    inputClassName={cn(H, R, "border-slate-200 bg-white pr-11")}
                    popoverAlign="end"
                    placeholder="DD-MM-YYYY"
                  />
                </FieldRow>

                <FieldRow label="Jenis Transaksi" required>
                  <Select value={jenis} onValueChange={(v) => setJenis(v as any)}>
                    <SelectTrigger className={cn(selectTriggerCls, "text-[12px]")}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-slate-200">
                      {TX_TYPES.map((t) => (
                        <SelectItem key={t} value={t} className="rounded-lg">
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FieldRow>

                <FieldRow label="Kolektor" required>
                  <Select
                    value={kolektor}
                    onValueChange={(v) => setKolektor(v as any)}
                  >
                    <SelectTrigger className={cn(selectTriggerCls, "text-[12px]")}>
                      <SelectValue placeholder="Pilih Kolektor" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-slate-200">
                      {COLLECTORS.map((k) => (
                        <SelectItem key={k} value={k} className="rounded-lg">
                          {k}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FieldRow>

                <LoanInstallmentPaymentV2Table
                  hideBillingDetails={hideBillingDetails}
                  tanggal={tanggal}
                  jenisTransaksi={jenis}
                  namaKolektor={kolektor === "Pilih Kolektor" ? "-" : kolektor}
                />
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}