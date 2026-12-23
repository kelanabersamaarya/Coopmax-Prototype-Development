"use client";

import * as React from "react";
import {
  Check,
  CheckSquare,
  Eye,
  FileText,
  History,
  Plus,
  Printer,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PaymentConfirmModal } from "@/components/anggota/PaymentConfirmModals";
import { cn } from "@/lib/utils";
import { makePenaltyContextKeyForInstallmentV2 } from "@/lib/penaltyContext";
import DaftarTagihanDialog, {
  type DaftarTagihanSavedTotals,
} from "@/components/loans/DaftarTagihanDialog";
import KhususDendaFieldWithInfo from "@/components/loans/KhususDendaFieldWithInfo";
import LoanAccountPickerDialog from "@/components/loans/LoanAccountPickerDialog";
import LoanPaymentTransactionHistoryDialog from "@/components/loans/LoanPaymentTransactionHistoryDialog";
import LoanTransactionSuccessModal from "@/components/loans/LoanTransactionSuccessModal";
import PinjamanBulananTransactionFields from "@/components/loans/PinjamanBulananTransactionFields";
import BorrowerMandatorySavingsInfo from "@/components/loans/BorrowerMandatorySavingsInfo";
import FormattedNominalInput from "@/components/loans/FormattedNominalInput";
import { saveLoanTransactions } from "@/lib/loanTransactionStore";
import { loanAccountRowsSeed } from "@/components/loans/accounts/loan-account-mock";

const PAYMENT_METHODS = [
  "Pembayaran Reguler",
  "Pembayaran Penurunan Baki Debet",
  "Pembayaran Khusus",
  "Pelunasan",
] as const;

type PaymentMethod = (typeof PAYMENT_METHODS)[number];

type BillTotals = {
  pokok: string;
  bunga: string;
  denda: string;
  total: string;
  periodeTagihan?: string;
};

type InfoItem = {
  label: string;
  value: string;
};

type LoanInfo = {
  nama: string;
  alamat: string;
  produk: string;
  isBilling: boolean;
  beforeFirstDividerItems: InfoItem[];
  afterFirstDividerItems: InfoItem[];
  afterSecondDividerItems: InfoItem[];
  showMonthlyInterestArrears?: boolean;
  monthlyInterestArrearsDefault?: string;
  monthlySettlementItems?: InfoItem[];
};

type TransactionRowState = {
  id: string;
  accountNo: string;
  paymentMethod: PaymentMethod;
  daftarTagihanOpen: boolean;
  savedBillTotals: BillTotals | null;
  nominalReguler: string;
  tabunganReguler: "Tanpa Tabungan";
  keteranganReguler: string;
  nominalPokokBakiDebet: string;
  tabunganBakiDebet: "Tanpa Tabungan";
  keteranganBakiDebet: string;
  nominalPokokKhusus: string;
  nominalBungaKhusus: string;
  nominalDendaKhusus: string;
  tabunganKhusus: "Tanpa Tabungan";
  keteranganKhusus: string;
  tabunganPelunasan: "Tanpa Tabungan";
  keteranganPelunasan: string;
  pinjamanBulananPeriode: string;
};

const REGULER_AUTO_BILL_ACCOUNTS = new Set([
  "12260006",
  "12260002",
  "12260001",
  "072260001",
]);

const REGULER_AUTO_BILL: BillTotals = {
  pokok: "833.333",
  bunga: "83.333",
  denda: "75.000",
  total: "991.666",
};

const EMPTY_TOTALS: BillTotals = {
  pokok: "0,00",
  bunga: "0,00",
  denda: "0,00",
  total: "0,00",
};

const nominalInfoLabels = [
  "total pinjaman",
  "jumlah pinjaman",
  "sisa pinjaman",
  "sisa pokok pinjaman",
  "sisa bunga pinjaman",
  "pokok",
  "bunga",
  "angsuran",
  "tagihan",
  "denda",
  "hutang pokok",
  "hutang bunga",
  "total bayar",
  "nominal",
  "bayar",
  "plafon",
];

const nonNominalInfoLabels = [
  "bunga per tahun",
  "bunga pertahun",
  "metode bunga",
  "angsuran ke",
  "angsuran lunas",
  "angsuran seharusnya",
  "jangka waktu",
  "periode",
  "tanggal",
  "selisih tanggal",
  "skema",
  "satuan",
  "durasi",
  "produk",
  "status",
];

function normalizeLabel(label: string) {
  return label.trim().toLowerCase();
}

function isNominalInfoLabel(label: string) {
  const normalized = normalizeLabel(label);

  if (nonNominalInfoLabels.some((item) => normalized.includes(item))) {
    return false;
  }

  return nominalInfoLabels.some((item) => normalized.includes(item));
}

function EmptyInfoValue({ label }: { label: string }) {
  if (isNominalInfoLabel(label)) {
    return <span>0,00</span>;
  }

  return <span aria-hidden="true">&nbsp;</span>;
}

function makeBillingBeforeDividerItems({
  skemaTagihan,
  satuanGracePeriod,
  durasiGracePeriod,
}: {
  skemaTagihan: string;
  satuanGracePeriod: string;
  durasiGracePeriod: string;
}): InfoItem[] {
  return [
    { label: "Produk Pinjaman", value: "Pinjaman Billing" },
    { label: "Skema Tagihan", value: skemaTagihan },
    { label: "Satuan Grace Period", value: satuanGracePeriod },
    { label: "Durasi Grace Period", value: durasiGracePeriod },
    { label: "Angsuran ke", value: "2" },
    { label: "Angsuran Lunas", value: "1" },
    { label: "Angsuran Seharusnya", value: "1" },
    { label: "Tanggal Realisasi", value: "01-03-2026" },
    { label: "Tanggal Jatuh Tempo", value: "16-03-2027" },
    { label: "Tanggal Transaksi Terakhir", value: "25 Maret 2026" },
    { label: "Bunga Per Tahun", value: "10.00%" },
    { label: "Metode Bunga", value: "Bunga Efektif" },
  ];
}

const monthlyBeforeDividerItems: InfoItem[] = [
  { label: "Produk", value: "Pinjaman Bulanan" },
  { label: "Skema Tagihan", value: "Tagihan Sesuai Jadwal Angsuran" },
  { label: "Satuan Grace Period", value: "Bulan" },
  { label: "Durasi Grace Period", value: "3" },
  { label: "Angsuran ke", value: "1" },
  { label: "Angsuran Lunas", value: "0" },
  { label: "Angsuran Seharusnya", value: "0" },
  { label: "Tanggal Realisasi", value: "02-06-2026" },
  { label: "Tanggal Jatuh Tempo", value: "27-05-2028" },
  { label: "Tanggal Transaksi Terakhir", value: "-" },
  { label: "Bunga Pertahun", value: "24,00%" },
  { label: "Metode Bunga", value: "Bunga Efektif" },
];

const monthlyAfterDividerItems: InfoItem[] = [
  { label: "Total Pinjaman", value: "20.000.000,00" },
  { label: "Sisa Pokok Pinjaman", value: "20.000.000,00" },
  { label: "Pokok", value: "833.400,00" },
  { label: "Selisih Tanggal Transaksi", value: "4 Hari" },
  { label: "Bunga", value: "400.000,00" },
  { label: "Angsuran", value: "1.233.400,00" },
];

function makeBillingInfo({
  nama,
  alamat,
  skemaTagihan,
  satuanGracePeriod,
  durasiGracePeriod,
  totalPinjaman,
  sisaPokok,
}: {
  nama: string;
  alamat: string;
  skemaTagihan: string;
  satuanGracePeriod: string;
  durasiGracePeriod: string;
  totalPinjaman: string;
  sisaPokok: string;
}): LoanInfo {
  return {
    nama,
    alamat,
    produk: "Pinjaman Billing",
    isBilling: true,
    beforeFirstDividerItems: makeBillingBeforeDividerItems({
      skemaTagihan,
      satuanGracePeriod,
      durasiGracePeriod,
    }),
    afterFirstDividerItems: [
      { label: "Total Pinjaman", value: totalPinjaman },
      { label: "Sisa Pokok Pinjaman", value: sisaPokok },
      { label: "Pokok", value: "0" },
      { label: "Selisih Tanggal Transaksi", value: "0" },
      { label: "Bunga", value: "0" },
      { label: "Angsuran", value: "0" },
    ],
    afterSecondDividerItems: [],
    showMonthlyInterestArrears: true,
    monthlyInterestArrearsDefault: "0,00",
    monthlySettlementItems: [
      { label: "Total Bayar Bunga", value: "0,00" },
      { label: "Nominal Pelunasan", value: "0,00" },
    ],
  };
}

function getLoanInfoByAccountNo(accountNo: string): LoanInfo | null {
  const map: Record<string, LoanInfo> = {
    "12260006": makeBillingInfo({
      nama: "Pangeran Sirait",
      alamat: "Gg. Basudewo No. 230, Gorontalo 27811, DIY",
      skemaTagihan: "Tagihan Sesuai Jadwal Angsuran",
      satuanGracePeriod: "Bulan",
      durasiGracePeriod: "3",
      totalPinjaman: "12.000.000,00",
      sisaPokok: "10.000.000,00",
    }),
    "12260002": makeBillingInfo({
      nama: "gaby",
      alamat: "Jl. Galang",
      skemaTagihan: "Jadwal Fleksibel dan Tagihan Berkala",
      satuanGracePeriod: "Bulan",
      durasiGracePeriod: "3",
      totalPinjaman: "12.000.000,00",
      sisaPokok: "10.000.000,00",
    }),
    "12260001": makeBillingInfo({
      nama: "Rika Wastuti",
      alamat: "Jl. Kenanga No. 12",
      skemaTagihan: "Tagihan Dihitung dari Sisa Saldo Pokok",
      satuanGracePeriod: "Bulan",
      durasiGracePeriod: "3",
      totalPinjaman: "12.000.000,00",
      sisaPokok: "10.000.000,00",
    }),
    "072260001": makeBillingInfo({
      nama: "Rika Wastuti",
      alamat: "Jl. Kenanga No. 12",
      skemaTagihan: "Tagihan Dihitung Dari Sisa Saldo Pokok",
      satuanGracePeriod: "Hari",
      durasiGracePeriod: "0",
      totalPinjaman: "22.000.000,00",
      sisaPokok: "22.000.000,00",
    }),
    "210260001": {
      nama: "Jenan Aditama",
      alamat: "Denpasar",
      produk: "Pinjaman Bulanan",
      isBilling: false,
      beforeFirstDividerItems: monthlyBeforeDividerItems,
      afterFirstDividerItems: monthlyAfterDividerItems,
      afterSecondDividerItems: [],
      showMonthlyInterestArrears: true,
      monthlyInterestArrearsDefault: "0,00",
      monthlySettlementItems: [
        { label: "Total Bayar Bunga", value: "400.000,00" },
        { label: "Nominal Pelunasan", value: "20.400.000,00" },
      ],
    },
  };

  return map[accountNo] ?? null;
}

function getDefaultTotalsForRow(accountNo: string, paymentMethod: PaymentMethod) {
  if (
    paymentMethod === "Pembayaran Reguler" &&
    REGULER_AUTO_BILL_ACCOUNTS.has(accountNo)
  ) {
    return REGULER_AUTO_BILL;
  }

  if (paymentMethod === "Pembayaran Khusus" || paymentMethod === "Pelunasan") {
    return {
      pokok: "5.333.334",
      bunga: "499.998",
      denda: "225.000",
      total: "6.058.332",
    };
  }

  return EMPTY_TOTALS;
}

function makeRow(seed?: Partial<TransactionRowState>): TransactionRowState {
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    accountNo: seed?.accountNo ?? "",
    paymentMethod: seed?.paymentMethod ?? "Pembayaran Reguler",
    daftarTagihanOpen: false,
    savedBillTotals: seed?.savedBillTotals ?? null,
    nominalReguler: seed?.nominalReguler ?? "",
    tabunganReguler: "Tanpa Tabungan",
    keteranganReguler: seed?.keteranganReguler ?? "",
    nominalPokokBakiDebet: seed?.nominalPokokBakiDebet ?? "0",
    tabunganBakiDebet: "Tanpa Tabungan",
    keteranganBakiDebet: seed?.keteranganBakiDebet ?? "",
    nominalPokokKhusus: seed?.nominalPokokKhusus ?? "0",
    nominalBungaKhusus: seed?.nominalBungaKhusus ?? "0,00",
    nominalDendaKhusus: seed?.nominalDendaKhusus ?? "0,00",
    tabunganKhusus: "Tanpa Tabungan",
    keteranganKhusus: seed?.keteranganKhusus ?? "",
    tabunganPelunasan: "Tanpa Tabungan",
    keteranganPelunasan: seed?.keteranganPelunasan ?? "",
    pinjamanBulananPeriode: seed?.pinjamanBulananPeriode ?? "June 2026",
  };
}

function EmptyNonNominal() {
  return <span aria-hidden="true">&nbsp;</span>;
}

function Th({
  children,
  className,
  align = "left",
}: {
  children: React.ReactNode;
  className?: string;
  align?: "left" | "right" | "center";
}) {
  return (
    <th
      className={cn(
        "border-b border-slate-300/70 px-4 py-3 text-[12px] font-extrabold uppercase tracking-wide text-[#64748B]",
        align === "right"
          ? "text-right"
          : align === "center"
            ? "text-center"
            : "text-left",
        className,
      )}
    >
      {children}
    </th>
  );
}

function Td({
  children,
  className,
  align = "left",
}: {
  children: React.ReactNode;
  className?: string;
  align?: "left" | "right" | "center";
}) {
  return (
    <td
      className={cn(
        "px-4 py-5 align-top text-[13px] font-medium text-slate-900",
        align === "right"
          ? "text-right tabular-nums"
          : align === "center"
            ? "text-center"
            : "text-left",
        className,
      )}
    >
      {children}
    </td>
  );
}

function InfoStack({
  label,
  value,
  strong = false,
  layout = "stack",
}: {
  label: string;
  value: React.ReactNode;
  strong?: boolean;
  layout?: "stack" | "inline";
}) {
  if (layout === "inline") {
    return (
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(92px,auto)] items-start gap-3">
        <div className="min-w-0 whitespace-nowrap text-[13px] font-normal leading-snug text-[#002060]">
          {label} :
        </div>
        <div
          className={cn(
            "min-w-0 whitespace-nowrap text-right text-[13px] font-normal leading-snug text-slate-700",
            strong ? "font-bold text-slate-900" : "",
          )}
        >
          {value}
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-1">
      <div className="text-[12px] font-normal leading-[18px] text-black">
        {label}
      </div>
      <div
        className={cn(
          "break-words text-[14px] font-bold leading-snug text-slate-900",
          strong ? "font-extrabold" : "",
        )}
      >
        {value}
      </div>
    </div>
  );
}

function BaseDivider({ className }: { className?: string }) {
  return <div className={cn("my-4 h-px w-full bg-slate-200", className)} />;
}

function InfoGroup({
  items,
  empty = false,
  layout = "stack",
}: {
  items: InfoItem[];
  empty?: boolean;
  layout?: "stack" | "inline";
}) {
  return (
    <div className="grid gap-4">
      {items.map((item) => (
        <InfoStack
          key={item.label}
          label={item.label}
          value={empty ? <EmptyInfoValue label={item.label} /> : item.value}
          layout={layout}
        />
      ))}
    </div>
  );
}

function NasabahRow({
  accountNo,
  onAccountNoChange,
  onSearchClick,
}: {
  accountNo: string;
  onAccountNoChange: (v: string) => void;
  onSearchClick: () => void;
}) {
  return (
    <div className="grid gap-1.5">
      <div className="grid grid-cols-[84px_minmax(0,1fr)] items-center gap-3">
        <div className="text-[12px] font-normal leading-[18px] text-[#002060]">No Rek :</div>
        <div className="flex min-w-0 items-stretch">
          <Input
              value={accountNo}
              onChange={(e) => onAccountNoChange(e.target.value)}
              placeholder="Cari nasabah"
            className={cn(
              "h-[30px] min-w-0 rounded-l-[5px] rounded-r-none border-slate-300",
              "bg-white text-[14px] font-medium text-slate-900 shadow-none",
              "placeholder:text-slate-500 focus-visible:ring-0 focus-visible:ring-offset-0",
            )}
          />
          <button
            type="button"
            onClick={onSearchClick}
            className={cn(
              "inline-flex h-[30px] w-10 shrink-0 items-center justify-center",
              "rounded-l-none rounded-r-[5px] bg-[#6B7A90] text-white",
              "ring-1 ring-[#6B7A90]/20 transition hover:bg-[#5f6d82]",
            )}
            aria-label="Cari"
            title="Cari"
          >
            <Search className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

function SelectedNasabahInfo({ accountNo }: { accountNo: string }) {
  const displayAccountNo = accountNo.trim();
  const account = React.useMemo(
    () => loanAccountRowsSeed.find((row) => row.noRekening === displayAccountNo),
    [displayAccountNo],
  );
  const info = React.useMemo(
    () => (displayAccountNo ? getLoanInfoByAccountNo(displayAccountNo) : undefined),
    [displayAccountNo],
  );
  const addressByAccount: Record<string, string> = {
    "09260003": "Jl. Sri Rama No. 49",
    "09260002": "Jl. Sri Rama No. 49",
    "12250002": "Jl. Sri Rama No. 49",
    "12250001": "Jl. Sri Rama No. 49",
    "12250004": "Gg. Basudewo No. 230",
  };

  return (
    <div className="mt-3 grid gap-1 bg-white text-[12px] text-[#002060]">
      <div className="grid grid-cols-[84px_minmax(0,1fr)] gap-3 leading-[18px]">
        <span>Nama :</span>
        <span className="min-w-0 break-words">{account?.namaNasabah || info?.nama || ""}</span>
      </div>
      <div className="grid grid-cols-[84px_minmax(0,1fr)] gap-3 leading-[18px]">
        <span>Alamat :</span>
        <span className="min-w-0 break-words">
          {addressByAccount[displayAccountNo] || info?.alamat || ""}
        </span>
      </div>
      <div className="grid grid-cols-[84px_minmax(0,1fr)] gap-3 leading-[18px]">
        <span>Produk :</span>
        <span className="min-w-0 break-words">
          {account?.produkPinjaman || info?.produk || ""}
        </span>
      </div>
    </div>
  );
}

function LoanActionButton({
  icon: Icon,
  label,
  onClick,
  disabled = false,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex h-10 w-full items-center justify-center gap-2 rounded-[5px] px-2",
        "bg-[#1aa0b5] text-[12px] font-semibold text-white ring-1 ring-[#1aa0b5]/25",
        "transition hover:bg-[#168ea0]",
        disabled ? "pointer-events-none opacity-60" : "",
      )}
    >
      <Icon className="h-5 w-5 shrink-0" />
      <span className="whitespace-normal text-center leading-tight">{label}</span>
    </button>
  );
}

function SelectedPinjamanInfo({
  accountNo,
  disabled,
  onOpenHistory,
  hideBillingDetails = false,
}: {
  accountNo: string;
  disabled: boolean;
  onOpenHistory: () => void;
  hideBillingDetails?: boolean;
}) {
  const isEmptyInitialLayout = accountNo.trim().length === 0;
  const info = React.useMemo(() => getLoanInfoByAccountNo(accountNo), [accountNo]);

  const displayInfo =
    info ??
    ({
      nama: "",
      alamat: "",
      produk: "Pinjaman Bulanan",
      isBilling: false,
      beforeFirstDividerItems: monthlyBeforeDividerItems,
      afterFirstDividerItems: monthlyAfterDividerItems,
      afterSecondDividerItems: [],
      showMonthlyInterestArrears: true,
      monthlyInterestArrearsDefault: "0,00",
      monthlySettlementItems: [
        { label: "Total Bayar Bunga", value: "400.000,00" },
        { label: "Nominal Pelunasan", value: "20.400.000,00" },
      ],
    } satisfies LoanInfo);
  const isBilling = !hideBillingDetails && displayInfo.isBilling;

  const [interestArrears, setInterestArrears] = React.useState("0,00");

  React.useEffect(() => {
    setInterestArrears(
      isEmptyInitialLayout
        ? "0,00"
        : displayInfo.monthlyInterestArrearsDefault ?? "0,00",
    );
  }, [
    accountNo,
    displayInfo.monthlyInterestArrearsDefault,
    isEmptyInitialLayout,
  ]);

  const beforeFirstDivider = (
    <InfoGroup
      items={displayInfo.beforeFirstDividerItems.filter((item) => {
        if (["Produk", "Produk Pinjaman", "Angsuran Lunas", "Angsuran Seharusnya"].includes(item.label)) {
          return false;
        }

        if (
          hideBillingDetails &&
          [
            "Skema Tagihan",
            "Satuan Grace Period",
            "Durasi Grace Period",
          ].includes(item.label)
        ) {
          return false;
        }

        return true;
      })}
      empty={isEmptyInitialLayout}
      layout="inline"
    />
  );

  return (
    <div
      className={cn(
        "bg-white",
        isBilling
          ? "loan-installment-v2-pinjaman-billing"
          : "loan-installment-v2-pinjaman-monthly",
        isEmptyInitialLayout ? "loan-installment-v2-empty" : "",
      )}
    >
      {isBilling ? (
        <div className="loan-installment-v2-billing-top">
          {beforeFirstDivider}
        </div>
      ) : (
        beforeFirstDivider
      )}

      <BaseDivider />

      {displayInfo.afterFirstDividerItems.length > 0 ? (
        <InfoGroup
          items={displayInfo.afterFirstDividerItems}
          empty={isEmptyInitialLayout}
          layout="inline"
        />
      ) : null}

      {displayInfo.afterSecondDividerItems.length > 0 ? (
        <>
          <BaseDivider />
          <InfoGroup
            items={displayInfo.afterSecondDividerItems}
            empty={isEmptyInitialLayout}
            layout="inline"
          />
        </>
      ) : null}

      {displayInfo.showMonthlyInterestArrears ||
      (displayInfo.monthlySettlementItems?.length ?? 0) > 0 ? (
        <>
          <BaseDivider />

          <div className="grid gap-4">
            {["Tunggakan Pokok", "Jumlah Tunggakan Pokok"].map((label) => (
              <InfoStack
                key={label}
                label={label}
                value={
                  isEmptyInitialLayout ? (
                    <EmptyInfoValue label={label} />
                  ) : (
                    "0,00"
                  )
                }
                layout="inline"
              />
            ))}

            {displayInfo.showMonthlyInterestArrears ? (
              <div className="grid grid-cols-[minmax(0,1fr)_minmax(116px,150px)] items-center gap-3">
                <div className="min-w-0 text-[14px] font-normal leading-snug text-[#002060]">
                  Tunggakan Bunga :
                </div>
                <FormattedNominalInput
                  value={interestArrears}
                  onChange={setInterestArrears}
                  className={cn(
                    "h-[30px] text-right text-[14px] font-normal",
                    disabled ? "pointer-events-none opacity-60" : "",
                  )}
                  placeholder="0,00"
                  disabled={disabled}
                />
              </div>
            ) : null}

            <InfoStack
              label="Tunggakan Angsuran"
              value={
                isEmptyInitialLayout ? (
                  <EmptyInfoValue label="Tunggakan Angsuran" />
                ) : (
                  "0,00"
                )
              }
              layout="inline"
            />

            {(displayInfo.monthlySettlementItems ?? []).length > 0 ? (
              <BaseDivider className="mb-1 mt-2" />
            ) : null}

            {(displayInfo.monthlySettlementItems ?? []).map((item) => (
              <InfoStack
                key={item.label}
                label={item.label}
                value={
                  isEmptyInitialLayout ? (
                    <EmptyInfoValue label={item.label} />
                  ) : (
                    item.value
                  )
                }
                layout="inline"
              />
            ))}
          </div>
        </>
      ) : null}

      <BaseDivider />

      <div className="grid grid-cols-2 gap-2.5">
        <LoanActionButton
          icon={History}
          label="Riwayat Transaksi"
          disabled={disabled}
          onClick={onOpenHistory}
        />
        <LoanActionButton
          icon={Printer}
          label="Simulasi Tunggakan"
          disabled={disabled}
          onClick={() =>
            toast("Simulasi Tunggakan (prototype)", {
              description: `Rekening: ${accountNo || ""}`,
            })
          }
        />
      </div>
    </div>
  );
}

function DaftarTagihanTopButton({
  disabled,
  onClick,
}: {
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] items-center gap-2">
      <div className="text-[12px] font-normal leading-tight text-slate-900">
        Daftar Tagihan dan Denda :
      </div>

      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={cn(
          "inline-flex h-10 w-full items-center justify-center gap-2 rounded-[5px] px-2",
          "bg-[#0b5bd3] text-[13px] font-semibold text-white",
          "ring-1 ring-[#0b5bd3]/25 transition hover:bg-[#0a52bf]",
          disabled ? "pointer-events-none opacity-60" : "",
        )}
      >
        <Eye className="h-4 w-4" />
        <span className="whitespace-nowrap">Lihat Tagihan & Denda</span>
      </button>
    </div>
  );
}

function TransactionPaymentMethodField({
  value,
  onChange,
  disabled = false,
}: {
  value: PaymentMethod;
  onChange: (v: PaymentMethod) => void;
  disabled?: boolean;
}) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] items-center gap-2">
      <div className="text-[12px] font-normal leading-tight text-slate-900">
        Metode Pembayaran :
      </div>

      <Select
        value={value}
        onValueChange={(v) => onChange(v as PaymentMethod)}
        disabled={disabled}
      >
        <SelectTrigger
          className={cn(
            "h-[30px] w-full justify-between rounded-[5px] border border-slate-300",
            "bg-white px-3 text-[14px] font-medium text-slate-900 shadow-none",
            "focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0",
            "[&>svg]:text-slate-400",
            disabled ? "pointer-events-none opacity-60" : "",
          )}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="rounded-[10px] border-slate-200">
          {PAYMENT_METHODS.map((method) => (
            <SelectItem key={method} value={method} className="rounded-[8px]">
              {method}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function TabunganField({
  value,
  onChange,
  disabled,
}: {
  value: "Tanpa Tabungan";
  onChange: (v: "Tanpa Tabungan") => void;
  disabled: boolean;
}) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] items-center gap-2">
      <div className="text-[12px] font-normal leading-tight text-slate-900">
        Tabungan :
      </div>

      <Select
        value={value}
        onValueChange={(v) => onChange(v as "Tanpa Tabungan")}
        disabled={disabled}
      >
        <SelectTrigger
          className={cn(
            "h-[30px] w-full justify-between rounded-[5px] border border-slate-300",
            "bg-white px-3 text-[14px] font-medium text-slate-900 shadow-none",
            "focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0",
            disabled ? "pointer-events-none opacity-60" : "",
          )}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="rounded-[10px] border-slate-200">
          <SelectItem value="Tanpa Tabungan" className="rounded-[8px]">
            Tanpa Tabungan
          </SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}

const LOCKED_BILL_TOTALS: BillTotals = {
  pokok: "833.333",
  bunga: "83.333",
  denda: "75.000",
  total: "991.666",
};

function BillTotalsBlock({
  totals,
  totalLabel = "Total Tagihan",
}: {
  totals: BillTotals;
  totalLabel?: string;
}) {
  const displayTotals =
    totals.pokok === "0,00" &&
    totals.bunga === "0,00" &&
    totals.denda === "0,00" &&
    totals.total === "0,00"
      ? LOCKED_BILL_TOTALS
      : totals;

  return (
    <div className="grid gap-4">
      <InfoStack layout="inline" label="Tagihan Pokok" value={displayTotals.pokok} />
      <InfoStack layout="inline" label="Tagihan Bunga" value={displayTotals.bunga} />
      <InfoStack layout="inline" label="Tagihan Denda" value={displayTotals.denda} />
      <InfoStack layout="inline" label={totalLabel} value={displayTotals.total} strong />
    </div>
  );
}

function BillTotalsTitlesOnly({
  totalLabel = "Total Tagihan",
  totals = LOCKED_BILL_TOTALS,
}: {
  totalLabel?: string;
  totals?: BillTotals;
}) {
  return (
    <div className="grid gap-4">
      <InfoStack layout="inline" label="Tagihan Pokok" value={totals.pokok} />
      <InfoStack layout="inline" label="Tagihan Bunga" value={totals.bunga} />
      <InfoStack layout="inline" label="Tagihan Denda" value={totals.denda} />
      <InfoStack layout="inline" label={totalLabel} value={totals.total} strong />
    </div>
  );
}

function RemainingLoanBlock({ sisaPinjaman }: { sisaPinjaman: string }) {
  return (
    <div className="grid gap-4">
      <InfoStack layout="inline" label="Sisa Pinjaman" value={sisaPinjaman} strong />
    </div>
  );
}

function RemainingLoanTitlesOnly() {
  return (
    <div className="grid gap-4">
      <InfoStack layout="inline" label="Sisa Pinjaman" value="0,00" strong />
    </div>
  );
}

function PaymentTextInput({
  label,
  value,
  onChange,
  className,
  placeholder,
  inputMode,
  disabled,
  formatNominal = false,
}: {
  label: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
  className: string;
  placeholder?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  disabled?: boolean;
  formatNominal?: boolean;
}) {
  const isCatatan = label === "Catatan";

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] items-center gap-2">
      <div className="whitespace-nowrap text-[12px] font-normal leading-tight text-slate-900">
        {label} :
      </div>

      {isCatatan ? (
        <div className="flex min-w-0 items-stretch">
          <Input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={cn(className, "min-w-0 flex-1 rounded-r-none")}
            placeholder={placeholder}
            inputMode={inputMode}
            disabled={disabled}
          />
          <button
            type="button"
            disabled={disabled}
            className={cn(
              "inline-flex h-[30px] w-[31px] shrink-0 items-center justify-center",
              "rounded-l-none rounded-r-[5px] bg-[#7B8BA4] text-white",
              "transition hover:bg-[#6D7D96]",
              disabled ? "pointer-events-none opacity-60" : "",
            )}
            aria-label="Catatan"
            title="Catatan"
          >
            <FileText className="h-4 w-4" />
          </button>
        </div>
      ) : formatNominal ? (
        <FormattedNominalInput
          value={value}
          onChange={onChange}
          className={className}
          placeholder={placeholder}
          inputMode={inputMode}
          disabled={disabled}
        />
      ) : (
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={className}
          placeholder={placeholder}
          inputMode={inputMode}
          disabled={disabled}
        />
      )}
    </div>
  );
}

function PaymentInputBlock({
  row,
  accountNo,
  disabled,
  onChange,
}: {
  row: TransactionRowState;
  accountNo: string;
  disabled: boolean;
  onChange: (next: Partial<TransactionRowState>) => void;
}) {
  if (!accountNo || accountNo === "210260001") {
    return (
      <PinjamanBulananTransactionFields
        disabled={disabled}
        nominal={row.nominalReguler || "0,00"}
        onNominalChange={(value) => onChange({ nominalReguler: value })}
        bayarBunga={row.nominalBungaKhusus || "0,00"}
        onBayarBungaChange={(value) => onChange({ nominalBungaKhusus: value })}
        denda={row.nominalDendaKhusus || "0,00"}
        onDendaChange={(value) => onChange({ nominalDendaKhusus: value })}
        tabungan={row.tabunganReguler}
        onTabunganChange={(value) => onChange({ tabunganReguler: value })}
        keterangan={row.keteranganReguler}
        onKeteranganChange={(value) => onChange({ keteranganReguler: value })}
        periode={row.pinjamanBulananPeriode}
        onPeriodeChange={(value) => onChange({ pinjamanBulananPeriode: value })}
        showPeriodInfo={Boolean(accountNo)}
      />
    );
  }

  const inputCls = cn(
    "h-[30px] w-full rounded-[5px] border border-slate-300 bg-white px-3",
    "text-[14px] font-medium text-slate-900 shadow-none",
    "placeholder:text-slate-500 focus-visible:ring-0 focus-visible:ring-offset-0",
    disabled ? "pointer-events-none opacity-60" : "",
  );
  const required = <span className="text-rose-600"> *</span>;

  if (row.paymentMethod === "Pelunasan") {
    return (
      <div className="grid gap-4">
        <PaymentTextInput
          label={<>Nominal Pelunasan{required}</>}
          value="5.500.002"
          onChange={() => {}}
          className={cn(inputCls, "bg-slate-100")}
          disabled={disabled}
          formatNominal
        />

        <TabunganField
          value={row.tabunganPelunasan}
          onChange={(v) => onChange({ tabunganPelunasan: v })}
          disabled={disabled}
        />

        <PaymentTextInput
          label="Catatan"
          value={row.keteranganPelunasan}
          onChange={(v) => onChange({ keteranganPelunasan: v })}
          className={inputCls}
          disabled={disabled}
        />
      </div>
    );
  }

  if (row.paymentMethod === "Pembayaran Penurunan Baki Debet") {
    return (
      <div className="grid gap-4">
        <PaymentTextInput
          label={<>Nominal Pokok{required}</>}
          value={row.nominalPokokBakiDebet}
          onChange={(v) => onChange({ nominalPokokBakiDebet: v })}
          className={cn(inputCls, "text-right tabular-nums")}
          inputMode="decimal"
          disabled={disabled}
          formatNominal
        />

        <TabunganField
          value={row.tabunganBakiDebet}
          onChange={(v) => onChange({ tabunganBakiDebet: v })}
          disabled={disabled}
        />

        <PaymentTextInput
          label="Catatan"
          value={row.keteranganBakiDebet}
          onChange={(v) => onChange({ keteranganBakiDebet: v })}
          className={inputCls}
          disabled={disabled}
        />
      </div>
    );
  }

  if (row.paymentMethod === "Pembayaran Khusus") {
    return (
      <div className="grid gap-4">
        <PaymentTextInput
          label={<>Nominal Pokok{required}</>}
          value={row.nominalPokokKhusus}
          onChange={(v) => onChange({ nominalPokokKhusus: v })}
          className={cn(inputCls, "text-right tabular-nums")}
          inputMode="decimal"
          disabled={disabled}
          formatNominal
        />

        <PaymentTextInput
          label={<>Nominal Bunga{required}</>}
          value={row.nominalBungaKhusus}
          onChange={(v) => onChange({ nominalBungaKhusus: v })}
          className={cn(inputCls, "text-right tabular-nums")}
          inputMode="decimal"
          disabled={disabled}
          formatNominal
        />

        <div className="grid gap-1.5">
          <div className="h-[18px] text-[12px] font-normal leading-[18px] text-slate-900">
            Nominal Denda{required} :
          </div>
          <KhususDendaFieldWithInfo
            value={row.nominalDendaKhusus}
            onChange={(v) => onChange({ nominalDendaKhusus: v })}
            disabled={disabled}
            inputClassName={cn(inputCls, "text-right tabular-nums")}
          />
        </div>

        <TabunganField
          value={row.tabunganKhusus}
          onChange={(v) => onChange({ tabunganKhusus: v })}
          disabled={disabled}
        />

        <PaymentTextInput
          label="Catatan"
          value={row.keteranganKhusus}
          onChange={(v) => onChange({ keteranganKhusus: v })}
          className={inputCls}
          disabled={disabled}
        />
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <PaymentTextInput
        label={<>Nominal Pembayaran{required}</>}
        value={row.nominalReguler || "916.666"}
        onChange={(v) => onChange({ nominalReguler: v })}
        className={cn(inputCls, "text-right tabular-nums")}
        placeholder="0"
        inputMode="decimal"
        disabled={disabled}
        formatNominal
      />

      <TabunganField
        value={row.tabunganReguler}
        onChange={(v) => onChange({ tabunganReguler: v })}
        disabled={disabled}
      />

      <PaymentTextInput
        label="Catatan"
        value={row.keteranganReguler}
        onChange={(v) => onChange({ keteranganReguler: v })}
        className={inputCls}
        disabled={disabled}
      />
    </div>
  );
}

function TransactionStatusBadge() {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] items-center gap-2">
      <div className="text-[12px] font-normal leading-tight text-slate-900">
        Status Transaksi :
      </div>
      <div>
        <span className="inline-flex items-center rounded-[5px] bg-[#DC3545] px-3 py-1 text-[13px] font-semibold text-white ring-1 ring-[#DC3545]/25">
          Belum diproses
        </span>
      </div>
    </div>
  );
}

function RowActionButtons({
  onAdd,
  onDelete,
  disableDelete,
}: {
  onAdd: () => void;
  onDelete: () => void;
  disableDelete: boolean;
}) {
  return (
    <div className="grid place-items-center gap-2">
      <button
        type="button"
        onClick={onAdd}
        className="inline-flex h-10 w-10 items-center justify-center rounded-[5px] bg-[#6B7A90] text-white ring-1 ring-[#6B7A90]/20 transition hover:bg-[#5f6d82]"
        aria-label="Tambah transaksi"
        title="Tambah transaksi"
      >
        <Plus className="h-5.5 w-5.5" />
      </button>

      <button
        type="button"
        onClick={onDelete}
        disabled={disableDelete}
        className={cn(
          "inline-flex h-10 w-10 items-center justify-center rounded-[5px]",
          "bg-[#DC3545] text-white ring-1 ring-[#DC3545]/20 transition hover:bg-[#c72f3d]",
          disableDelete ? "pointer-events-none opacity-60" : "",
        )}
        aria-label="Hapus transaksi"
        title="Hapus transaksi"
      >
        <Trash2 className="h-5.5 w-5.5" />
      </button>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="text-[14px] font-normal text-slate-900">{label} :</div>
      <div className="text-[14px] font-normal text-slate-900 tabular-nums">
        {value}
      </div>
    </div>
  );
}

function SummaryBlock({
  onCancel,
  onSave,
}: {
  onCancel: () => void;
  onSave: () => void;
}) {
  return (
    <div className="pt-[150px]">
      <div className="grid gap-4">
        <SummaryRow label="Total Nominal" value="916.666" />
        <SummaryRow label="Total Denda" value="75.000" />
        <SummaryRow label="Grand Total" value="991.666" />
      </div>

      <div className="mt-6 flex items-center justify-end gap-4">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex h-[28px] w-[90px] items-center justify-center gap-2 rounded-[6px] bg-[#6B7A90] text-[11px] font-bold tracking-tight text-white ring-1 ring-[#6B7A90]/25 transition hover:bg-[#5f6d82]"
        >
          <X className="h-4 w-4" strokeWidth={3} />
          Batalkan
        </button>

        <button
          type="button"
          onClick={onSave}
          className="inline-flex h-[28px] w-[90px] items-center justify-center gap-2 rounded-[6px] bg-[#2fb300] text-[11px] font-bold tracking-tight text-white ring-1 ring-[#2fb300]/25 transition hover:bg-[#279800]"
        >
          <CheckSquare className="h-4 w-4" strokeWidth={3} />
          Simpan
        </button>
      </div>
    </div>
  );
}

function InlineTableHeaderRow() {
  return (
    <tr className="bg-white">
      <Th className="px-3">
        <div className="text-left">NO</div>
      </Th>
      <Th className="pl-3 pr-4">NASABAH</Th>
      <Th>PINJAMAN</Th>
      <Th>TAGIHAN & TRANSAKSI</Th>
      <Th align="center">AKSI</Th>
    </tr>
  );
}

function showPaymentInstallmentSavedToast() {
  toast.custom((t) => (
    <div className="pointer-events-none bg-transparent p-0">
      <div className="pointer-events-auto ml-auto mr-4 mt-4 w-[min(520px,calc(100vw-1rem))]">
        <div className="rounded-[10px] bg-emerald-600 px-4 py-3 text-[12px] text-white shadow-xl ring-1 ring-emerald-700/40">
          <div className="flex items-center gap-3">
            <Check className="h-6 w-6 text-white" strokeWidth={3} />
            <div className="min-w-0 flex-1">
              <div className="break-words font-semibold leading-snug">
                Transaksi Pembayaran Angsuran Berhasil Tersimpan
              </div>
            </div>
            <button
              type="button"
              onClick={() => toast.dismiss(t)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/20 transition hover:bg-white/20"
              aria-label="Tutup"
              title="Tutup"
            >
              <X className="h-4.5 w-4.5 text-white" />
            </button>
          </div>
        </div>
      </div>
    </div>
  ));
}

function showAccountPickedToast() {
  toast.custom((t) => (
    <div className="pointer-events-none bg-transparent p-0">
      <div className="pointer-events-auto ml-auto mr-4 mt-4 w-[min(520px,calc(100vw-1rem))]">
        <div className="rounded-[10px] bg-emerald-600 px-4 py-3 text-white shadow-xl ring-1 ring-emerald-700/40">
          <div className="flex items-center gap-3">
            <Check className="h-6 w-6 text-white" strokeWidth={3} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-[15px] font-semibold leading-none">
                Data Berhasil Ditampilkan
              </div>
            </div>
            <button
              type="button"
              onClick={() => toast.dismiss(t)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/20 transition hover:bg-white/20"
              aria-label="Tutup"
              title="Tutup"
            >
              <X className="h-4.5 w-4.5 text-white" />
            </button>
          </div>
        </div>
      </div>
    </div>
  ));
}

export default function LoanInstallmentPaymentV2Table({
  className,
  hideBillingDetails = false,
  tanggal,
  jenisTransaksi,
  namaKolektor,
}: {
  className?: string;
  hideBillingDetails?: boolean;
  tanggal: string;
  jenisTransaksi: string;
  namaKolektor: string;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [successOpen, setSuccessOpen] = React.useState(false);
  const [pickerOpen, setPickerOpen] = React.useState(false);
  const [pickerTargetRowId, setPickerTargetRowId] = React.useState<string | null>(
    null,
  );
  const [historyOpen, setHistoryOpen] = React.useState(false);
  const [historyAccountNo, setHistoryAccountNo] = React.useState("");
  const [rows, setRows] = React.useState<TransactionRowState[]>(() => [makeRow()]);

  const lastRowId = rows[rows.length - 1]?.id;
  const [transactionNo] = React.useState(
    () => `BA/${new Date().toLocaleDateString("id-ID").replace(/\//g, "").slice(0, 6)}/${Date.now().toString().slice(-6)}`,
  );

  function persistTransactions() {
    const validRows = rows.filter((row) => row.accountNo.trim());
    saveLoanTransactions(
      validRows.map((row, index) => {
        const loanInfo = getLoanInfoByAccountNo(row.accountNo);
        const account =
          loanAccountRowsSeed.find((item) => item.noRekening === row.accountNo) ||
          loanAccountRowsSeed.find((item) => item.namaNasabah === loanInfo?.nama);

        return {
          transactionNo: validRows.length > 1 ? `${transactionNo}-${index + 1}` : transactionNo,
          accountNo: row.accountNo,
          rekTabungan: "-",
          idNasabah: account?.idNasabah || "-",
          namaNasabah: account?.namaNasabah || loanInfo?.nama || "-",
          namaKolektor,
          tanggal,
          jenisTransaksi,
          nominal:
            row.nominalReguler ||
            row.nominalPokokBakiDebet ||
            row.nominalPokokKhusus ||
            "0,00",
          denda: row.nominalDendaKhusus || "0,00",
          periodeTagihan: row.savedBillTotals?.periodeTagihan ?? "06-2026",
          keterangan:
            row.paymentMethod === "Pembayaran Khusus"
              ? row.keteranganKhusus
              : row.paymentMethod === "Pembayaran Penurunan Baki Debet"
                ? row.keteranganBakiDebet
                : row.paymentMethod === "Pelunasan"
                  ? row.keteranganPelunasan
                    : row.keteranganReguler,
          };
        }),
      );
    }
  
    function patchRow(rowId: string, patch: Partial<TransactionRowState>) {
    setRows((prev) =>
      prev.map((row) => (row.id === rowId ? { ...row, ...patch } : row)),
    );
  }

  function openPickerForRow(rowId: string) {
    setPickerTargetRowId(rowId);
    setPickerOpen(true);
  }

  function onPick(nextAccountNo: string) {
    if (!pickerTargetRowId) return;

    let didChange = false;

    setRows((prev) =>
      prev.map((row) => {
        if (row.id !== pickerTargetRowId) return row;
        didChange = row.accountNo !== nextAccountNo;

        return {
          ...row,
          accountNo: nextAccountNo,
          savedBillTotals: getDefaultTotalsForRow(nextAccountNo, row.paymentMethod),
        };
      }),
    );

    setPickerOpen(false);
    setPickerTargetRowId(null);

    if (didChange) showAccountPickedToast();
  }

  function addRow(afterRowId: string) {
    setRows((prev) => {
      const idx = prev.findIndex((row) => row.id === afterRowId);
      const next = makeRow();

      if (idx < 0) return [...prev, next];
      return [...prev.slice(0, idx + 1), next, ...prev.slice(idx + 1)];
    });
  }

  function deleteRow(rowId: string) {
    setRows((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((row) => row.id !== rowId);
    });
  }

  return (
    <div className={cn("mt-5 overflow-hidden rounded-2xl bg-white", className)}>
      <PaymentConfirmModal
        open={confirmOpen}
        onCancel={() => setConfirmOpen(false)}
        onYes={() => {
          persistTransactions();
          setConfirmOpen(false);
          setSuccessOpen(true);
        }}
      />

      <LoanTransactionSuccessModal
        open={successOpen}
        onOpenChange={setSuccessOpen}
        onBackToList={() => {
          setSuccessOpen(false);
          showPaymentInstallmentSavedToast();
          navigate(
            location.pathname.startsWith("/astiti-dana-lestari")
              ? "/astiti-dana-lestari/pinjaman/transaksi"
              : "/loans/transactions",
          );
        }}
        onViewDetail={() => {
          persistTransactions();
          setSuccessOpen(false);
          toast.success("Transaksi tersimpan (prototype)", {
            description: `No. Transaksi: ${transactionNo}`,
          });
          navigate(
            location.pathname.startsWith("/astiti-dana-lestari")
              ? "/astiti-dana-lestari/pinjaman/transaksi"
              : "/loans/transactions",
            {
              state: { openDetailTransactionNo: transactionNo },
            },
          );
        }}
      />

      <LoanAccountPickerDialog
        open={pickerOpen}
        onOpenChange={(open) => {
          setPickerOpen(open);
          if (!open) setPickerTargetRowId(null);
        }}
        query=""
        onPick={onPick}
      />

      <LoanPaymentTransactionHistoryDialog
        open={historyOpen}
        onOpenChange={setHistoryOpen}
        accountNo={historyAccountNo || ""}
      />

      <table className="w-full table-fixed border-collapse bg-white">
        <colgroup>
          <col style={{ width: 20, minWidth: 20, maxWidth: 20 }} />
          <col style={{ width: 70, minWidth: 70, maxWidth: 70 }} />
          <col style={{ width: `calc((100% - 210px) * 0.42)` }} />
          <col style={{ width: 120, minWidth: 120, maxWidth: 120 }} />
          <col style={{ width: 20, minWidth: 20, maxWidth: 20 }} />
        </colgroup>

        <thead className="bg-white">
          <tr>
            <Th className="px-3">
              <div className="text-left">NO</div>
            </Th>
            <Th className="pl-3 pr-4">NASABAH</Th>
            <Th>PINJAMAN</Th>
            <Th>TAGIHAN & TRANSAKSI</Th>
            <Th align="center">AKSI</Th>
          </tr>
        </thead>

        <tbody>
          {rows.map((row, idx) => {
            const accountNo = row.accountNo.trim();
            const hasPicked = accountNo.length > 0;
            const lockRowUi = !hasPicked;
            const isPinjamanBulanan = !hasPicked || accountNo === "210260001";
            const isBakiDebet =
              row.paymentMethod === "Pembayaran Penurunan Baki Debet";
            const isKhusus = row.paymentMethod === "Pembayaran Khusus";
            const isPelunasan = row.paymentMethod === "Pelunasan";
            const canOpenDaftarTagihan = hasPicked;
            const totalsLabel = isPelunasan ? "Total Pelunasan" : "Total Tagihan";
            const totals =
              row.savedBillTotals ?? getDefaultTotalsForRow(accountNo, row.paymentMethod);
            const penaltyContextKey = accountNo
              ? makePenaltyContextKeyForInstallmentV2(accountNo)
              : undefined;

            const contentRow = (
              <tr key={row.id} className={idx === 0 ? "" : "border-t border-slate-200"}>
                <Td className="px-3">
                  <span className="tabular-nums">{idx + 1}.</span>
                </Td>

                <Td className="px-1 align-top">
                  <NasabahRow
                    accountNo={row.accountNo}
                    onAccountNoChange={(value) =>
                      patchRow(row.id, {
                        accountNo: value,
                        savedBillTotals: getDefaultTotalsForRow(
                          value.trim(),
                          row.paymentMethod,
                        ),
                      })
                    }
                    onSearchClick={() => openPickerForRow(row.id)}
                  />
                  <SelectedNasabahInfo accountNo={row.accountNo} />
                </Td>

                <Td className="bg-white align-top">
                  <SelectedPinjamanInfo
                    accountNo={row.accountNo}
                    disabled={lockRowUi}
                    hideBillingDetails={hideBillingDetails}
                    onOpenHistory={() => {
                      if (!accountNo) return;
                      setHistoryAccountNo(accountNo);
                      setHistoryOpen(true);
                    }}
                  />
                </Td>

                <Td className="bg-white align-top">
                  {!isPinjamanBulanan && !hideBillingDetails ? (
                    <>
                      <DaftarTagihanDialog
                        open={row.daftarTagihanOpen}
                        onOpenChange={(open) =>
                          patchRow(row.id, { daftarTagihanOpen: open })
                        }
                        paymentMethod={row.paymentMethod}
                        accountNo={row.accountNo}
                        contextKey={penaltyContextKey}
                        onSaveTotals={(nextTotals: DaftarTagihanSavedTotals) => {
                          patchRow(row.id, {
                            savedBillTotals: nextTotals,
                            nominalPokokKhusus: isKhusus
                              ? nextTotals.pokok
                              : row.nominalPokokKhusus,
                            nominalBungaKhusus: isKhusus
                              ? nextTotals.bunga
                              : row.nominalBungaKhusus,
                            nominalDendaKhusus: isKhusus
                              ? nextTotals.denda
                              : row.nominalDendaKhusus,
                            nominalPokokBakiDebet: isBakiDebet
                              ? nextTotals.pokok
                              : row.nominalPokokBakiDebet,
                          });
                        }}
                      />

                      <DaftarTagihanTopButton
                        disabled={!canOpenDaftarTagihan}
                        onClick={() => {
                          if (!canOpenDaftarTagihan) {
                            toast("Rekening belum dipilih", {
                              description: "Silakan pilih rekening terlebih dahulu.",
                            });
                            return;
                          }

                          patchRow(row.id, { daftarTagihanOpen: true });
                        }}
                      />

                      <BaseDivider />

                      <TransactionPaymentMethodField
                        value={row.paymentMethod}
                        onChange={(paymentMethod) =>
                          patchRow(row.id, {
                            paymentMethod,
                            savedBillTotals: getDefaultTotalsForRow(
                              accountNo,
                              paymentMethod,
                            ),
                          })
                        }
                        disabled={lockRowUi}
                      />

                      <BaseDivider />

                      {lockRowUi ? (
                        isBakiDebet ? (
                          <RemainingLoanTitlesOnly />
                        ) : (
                          <BillTotalsTitlesOnly
                            totalLabel={totalsLabel}
                            totals={LOCKED_BILL_TOTALS}
                          />
                        )
                      ) : isBakiDebet ? (
                        <RemainingLoanBlock sisaPinjaman="9.116.000,00" />
                      ) : (
                        <BillTotalsBlock totals={totals} totalLabel={totalsLabel} />
                      )}

                      <BaseDivider />
                    </>
                  ) : null}

                  <PaymentInputBlock
                    row={row}
                    accountNo={accountNo}
                    disabled={lockRowUi}
                    onChange={(patch) => patchRow(row.id, patch)}
                  />

                  <div className="mt-4" />

                  <TransactionStatusBadge />

                  {row.id === lastRowId ? (
                    <SummaryBlock
                        onCancel={() =>
                          navigate(
                            location.pathname.startsWith("/astiti-dana-lestari")
                              ? "/astiti-dana-lestari/pinjaman/transaksi"
                              : "/loans/transactions",
                          )
                        }
                        onSave={() => setConfirmOpen(true)}
                      />
                  ) : null}
                </Td>

                <Td align="center" className="px-0 align-top">
                  <div className="pt-1">
                    <RowActionButtons
                      onAdd={() => addRow(row.id)}
                      onDelete={() => deleteRow(row.id)}
                      disableDelete={rows.length <= 1}
                    />
                  </div>
                </Td>
              </tr>
            );

            if (idx === 0) return contentRow;

            return (
              <React.Fragment key={row.id}>
                <InlineTableHeaderRow />
                {contentRow}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>

      <div className="sr-only">
        <EmptyNonNominal />
      </div>
    </div>
  );
}