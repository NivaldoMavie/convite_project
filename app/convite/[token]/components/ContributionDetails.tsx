
"use client";

import { useState } from "react";

export interface PaymentDetail {
  id: string;
  method: "mpesa" | "emola" | "bank";
  account_name: string;
  account_number: string;
  bank_name: string | null;
}

interface ContributionDetailsProps {
  paymentDetails: PaymentDetail[];
}

const methodLabels: Record<PaymentDetail["method"], string> = {
  mpesa: "M-Pesa",
  emola: "e-Mola",
  bank: "Transferência bancária",
};

export default function ContributionDetails({
  paymentDetails,
}: ContributionDetailsProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function copyDetails(payment: PaymentDetail) {
    const value = [
      methodLabels[payment.method],
      payment.bank_name,
      `Nome: ${payment.account_name}`,
      `Conta: ${payment.account_number}`,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(payment.id);

      window.setTimeout(() => {
        setCopiedId((current) => (current === payment.id ? null : current));
      }, 2000);
    } catch {
      setCopiedId(null);
    }
  }

  return (
    <div id="dados-bancarios" className="mt-16 scroll-mt-10">
      <header className="mx-auto mb-9 max-w-xl text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-[#8A765D]">
          Uma forma de carinho
        </p>

        <h3 className="mt-3 font-serif text-3xl italic text-[#424F3D] sm:text-4xl">
          Dados Bancários
        </h3>

        <div className="mx-auto my-5 h-px w-16 bg-[#B7BBA0]" />

        <p className="text-sm leading-7 text-[#584439]/75">
          Para quem desejar oferecer uma contribuição em dinheiro,
          disponibilizamos os seguintes dados.
        </p>
      </header>

      {paymentDetails.length > 0 ? (
        <div className="mx-auto grid max-w-4xl gap-5 md:grid-cols-2">
          {paymentDetails.map((payment) => (
            <article
              key={payment.id}
              className="rounded-3xl border border-[#B7BBA0]/60 bg-white/80 p-6 shadow-sm"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E5EBDD] font-serif text-xl text-[#424F3D]">
                  {payment.method === "mpesa"
                    ? "M"
                    : payment.method === "emola"
                      ? "e"
                      : "B"}
                </div>

                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#8A765D]">
                    Transferência por
                  </p>
                  <h4 className="mt-1 font-serif text-xl text-[#424F3D]">
                    {methodLabels[payment.method]}
                  </h4>
                </div>
              </div>

              {payment.bank_name && (
                <div className="mt-6">
                  <p className="text-xs text-[#8A765D]">Banco</p>
                  <p className="mt-1 font-medium text-[#584439]">
                    {payment.bank_name}
                  </p>
                </div>
              )}

              <div className="mt-6">
                <p className="text-xs text-[#8A765D]">Nome da conta</p>
                <p className="mt-1 font-medium text-[#584439]">
                  {payment.account_name}
                </p>
              </div>

              <div className="mt-4 rounded-2xl bg-[#F7F2EC] p-4">
                <p className="text-xs text-[#8A765D]">
                  {payment.method === "bank" ? "Número da conta" : "Número"}
                </p>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                  <p className="break-all font-semibold tracking-wide text-[#424F3D]">
                    {payment.account_number}
                  </p>

                  <button
                    type="button"
                    onClick={() => copyDetails(payment)}
                    className="shrink-0 rounded-xl bg-[#424F3D] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#584439]"
                  >
                    {copiedId === payment.id ? "Copiado!" : "Copiar dados"}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="mx-auto max-w-xl rounded-2xl border border-[#B7BBA0]/50 bg-white/60 p-6 text-center text-sm text-[#584439]/70">
          Os dados bancários serão disponibilizados em breve.
        </p>
      )}
    </div>
  );
}
