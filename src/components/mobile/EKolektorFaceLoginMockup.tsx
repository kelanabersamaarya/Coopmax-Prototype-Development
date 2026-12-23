"use client";

import * as React from "react";
import { Check, Eye, EyeOff, ScanFace } from "lucide-react";
import { toast } from "sonner";
import MobileMockupFrame from "@/components/mobile/MobileMockupFrame";
import EKolektorLoginHeader from "@/components/mobile/EKolektorLoginHeader";
import EKolektorHome from "@/components/mobile/EKolektorHome";
import EKolektorTransactions from "@/components/mobile/EKolektorTransactions";
import type { EKolektorTodayTransaction } from "@/components/mobile/e-kolektor-types";
import {
  getEKolektorTransactions,
  saveEKolektorTransactions,
} from "@/lib/eKolektorTransactionsStore";

export default function EKolektorFaceLoginMockup() {
  const [loggedIn, setLoggedIn] = React.useState(false);
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [rememberUsername, setRememberUsername] = React.useState(true);
  const [showConfirmation, setShowConfirmation] = React.useState(false);
  const [isScanning, setIsScanning] = React.useState(false);
  const [biometricEnabled, setBiometricEnabled] = React.useState(() => localStorage.getItem("dyad.e-kolektor.face-biometric-enabled") === "true");
  const [transactions, setTransactions] = React.useState<EKolektorTodayTransaction[]>(() => getEKolektorTransactions());
  const [showTransactions, setShowTransactions] = React.useState(false);

  React.useEffect(() => {
    saveEKolektorTransactions(transactions);
  }, [transactions]);

  React.useEffect(() => {
    localStorage.setItem("dyad.e-kolektor.face-biometric-enabled", String(biometricEnabled));
  }, [biometricEnabled]);

  React.useEffect(() => {
    if (!isScanning) return;
    const timer = window.setTimeout(() => {
      setIsScanning(false);
      setShowConfirmation(false);
      setLoggedIn(true);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [isScanning]);

  function login() {
    toast.success("Masuk E-Kolektor", {
      description: "Login berhasil menggunakan password.",
    });
    setLoggedIn(true);
  }

  if (loggedIn) {
    return (
      <MobileMockupFrame edgeToEdge>
        {showTransactions ? (
          <EKolektorTransactions
            onBackHome={() => setShowTransactions(false)}
            onTransactionSaved={(transaction) => {
              setTransactions((current) => {
                if (current.some((item) => item.id === transaction.id)) return current;
                return [transaction, ...current];
              });
            }}
          />
        ) : (
          <EKolektorHome
            transactions={transactions}
            onBiometricEnabled={() => setBiometricEnabled(true)}
            biometricEnabled={biometricEnabled}
            onBiometricChange={setBiometricEnabled}
            biometricType="face"
            onLogout={() => {
              setLoggedIn(false);
              setShowTransactions(false);
            }}
            onOpenTransactions={() => setShowTransactions(true)}
            onOpenReport={() => {}}
          />
        )}
      </MobileMockupFrame>
    );
  }

  return (
    <MobileMockupFrame edgeToEdge>
      <div className="h-full min-h-0 overflow-hidden bg-[#0754c9]">
        <div className="flex h-full min-h-0 flex-col overflow-hidden bg-[#0754c9]">
          <EKolektorLoginHeader />
          <div className="relative z-30 -mt-[66px] flex min-h-0 flex-1 flex-col overflow-hidden rounded-t-[30px] bg-white px-7 pb-8 pt-[42px]">
            <div>
              <h1 className="max-w-[360px] text-[25px] font-extrabold leading-[1.15] tracking-tight text-black">
                Selamat Datang I Ketut Pasek Jaya Artha
              </h1>
              <p className="mt-3 text-[14px] leading-relaxed text-[#8a8a8a]">
                Halo, silakan masuk untuk melanjutkan
              </p>
            </div>

            <div className="mt-8 grid w-full gap-2">
              <label className="text-[14px] font-normal leading-none text-[#B8B8B8]">Password</label>
              <div className="relative">
                <input
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  type={showPassword ? "text" : "password"}
                  placeholder="Masukkan Kata Sandi Anda"
                  className="h-[41px] w-full rounded-[9px] border-0 bg-[#F2F2F2] px-4 pr-12 text-[14px] outline-none placeholder:text-[#9A9A9A]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute right-2 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-[9px] text-[#7B7B7B]"
                  aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <label className="mt-5 flex w-fit items-center gap-3 text-[14px] font-normal text-[#727272]">
              <button
                type="button"
                onClick={() => setRememberUsername((current) => !current)}
                className={`inline-flex h-[18px] w-[18px] items-center justify-center rounded-[4px] border transition ${
                  rememberUsername ? "border-[#004FC7] bg-[#004FC7]" : "border-[#C9C9C9] bg-white"
                }`}
                aria-pressed={rememberUsername}
                aria-label="Simpan Username"
              >
                {rememberUsername ? <Check className="h-[15px] w-[15px] text-white" strokeWidth={3.4} /> : null}
              </button>
              Simpan Username
            </label>

            <div className="mt-6 flex w-full gap-3">
              <button
                type="button"
                onClick={login}
                className="h-[41px] flex-1 rounded-[9px] bg-[#004FC7] text-[14px] font-semibold text-white shadow-[0_3px_8px_rgba(0,79,199,0.22)] transition active:translate-y-px"
              >
                Masuk
              </button>
              {biometricEnabled ? (
                <button
                  type="button"
                  onClick={() => {
                    setShowConfirmation(true);
                    setIsScanning(true);
                  }}
                  className="inline-flex h-[41px] w-[52px] shrink-0 items-center justify-center rounded-[9px] bg-[#004FC7] text-white shadow-[0_3px_8px_rgba(0,79,199,0.22)]"
                  aria-label="Login dengan wajah"
                >
                  <ScanFace className="h-5 w-5" strokeWidth={2} />
                </button>
              ) : null}
            </div>

            <div className="mt-auto pt-6 text-center text-[11px] leading-relaxed text-[#9A9A9A]">
              <div>Dengan masuk, anda telah menyetujui</div>
              <div>Syarat Ketentuan dan Kebijakan Privasi</div>
              <div>Versi 1.5.9.105</div>
            </div>
          </div>

          {showConfirmation ? (
            <div className="absolute inset-0 z-40 flex items-end justify-center bg-[#10234A]/30 px-4 pb-6">
              <button
                type="button"
                onClick={() => {
                  setIsScanning(false);
                  setShowConfirmation(false);
                }}
                className="absolute inset-0 cursor-default"
                aria-label="Tutup konfirmasi pengenalan wajah"
              />
              <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="face-confirmation-title"
                className="relative w-full max-w-[390px] rounded-[20px] bg-white px-6 pb-6 pt-6 text-center shadow-[0_12px_34px_rgba(32,48,100,0.28)]"
              >
                <div className="mx-auto mb-5 h-1 w-12 rounded-full bg-[#D8E2F2]" />
                <h2 id="face-confirmation-title" className="text-[17px] font-extrabold leading-tight text-[#203064]">
                  Login dengan Biometrik
                </h2>
                <p className="mx-auto mt-2 max-w-[300px] text-[13px] leading-relaxed text-[#777F91]">
                  Sentuh sensor sidik jari atau arahkan wajah ke kamera depan.
                </p>
                <div className="mx-auto mt-5 grid h-[92px] w-[92px] place-items-center rounded-full bg-[#EAF2FF] text-[#004FC7]">
                  <ScanFace className="h-[56px] w-[56px]" strokeWidth={1.7} />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsScanning(false);
                    setShowConfirmation(false);
                  }}
                  className="mt-5 text-[14px] font-semibold text-[#777777]"
                >
                  Batal
                </button>
              </section>
            </div>
          ) : null}
        </div>
      </div>
    </MobileMockupFrame>
  );
}
