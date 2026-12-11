
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface DashboardStats {
  totalGuests: number;
  confirmedGuests: number;
  pendingGuests: number;
  declinedGuests: number;
  totalGifts: number;
  reservedGifts: number;
  totalMessages: number;
  pendingMessages: number;
}

const initialStats: DashboardStats = {
  totalGuests: 0,
  confirmedGuests: 0,
  pendingGuests: 0,
  declinedGuests: 0,
  totalGifts: 0,
  reservedGifts: 0,
  totalMessages: 0,
  pendingMessages: 0,
};

const menuItems = [
  { label: "Visao geral", href: "/admin", icon: "VG" },
  { label: "Convidados", href: "/admin/convidados", icon: "CO" },
  { label: "Confirmacoes", href: "/admin/confirmacoes", icon: "CF" },
  { label: "Presentes", href: "/admin/presentes", icon: "PR" },
];

export default function AdminDashboardPage() {
  const router = useRouter();

  const [loggingOut, setLoggingOut] = useState(false);
  const [stats, setStats] = useState<DashboardStats>(initialStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/admin/dashboard", {
          method: "GET",
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Nao foi possivel carregar os dados."
          );
        }

        setStats(data.stats);
      } catch (err) {
        console.error("Erro ao carregar dashboard:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Ocorreu um erro inesperado."
        );
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  async function handleLogout() {
    setLoggingOut(true);

    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/admin/login");
      router.refresh();
    } catch {
      setLoggingOut(false);
    }
  }

  const cards = [
    {
      title: "Convidados",
      value: stats.totalGuests,
      description: "Grupos registados",
      icon: "CO",
      color: "bg-[#C8B1D6]/40",
    },
    {
      title: "Confirmacoes",
      value: stats.confirmedGuests,
      description: `${stats.pendingGuests} pendentes`,
      icon: "CF",
      color: "bg-[#E8B4A3]/40",
    },
    {
      title: "Presentes",
      value: stats.totalGifts,
      description: `${stats.reservedGifts} reservados`,
      icon: "PR",
      color: "bg-[#C8B1D6]/40",
    },
    {
      title: "Mensagens",
      value: stats.totalMessages,
      description: `${stats.pendingMessages} por aprovar`,
      icon: "MS",
      color: "bg-[#E8B4A3]/40",
    },
  ];

  return (
    <main className="min-h-screen bg-[#F7EDE4] text-[#493B35] md:flex">

      {/* Menu lateral */}
      <aside className="flex w-full flex-col bg-[#5B2D4A] text-white md:min-h-screen md:w-64">
        <div className="border-b border-white/10 px-6 py-7">
          <p className="font-serif text-2xl">Wedding</p>
          <p className="mt-1 text-xs tracking-widest text-white/60">
            PAINEL DO CASAL
          </p>
        </div>

        <nav className="flex gap-2 overflow-x-auto p-3 md:flex-1 md:flex-col md:overflow-visible">
          {menuItems.map((item, index) => (
            <a
              key={item.href}
              href={item.href}
              className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                index === 0
                  ? "bg-white/15 text-white"
                  : "text-white/70 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-[10px] font-semibold">
                {item.icon}
              </span>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden border-t border-white/10 p-5 md:block">
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full rounded-xl px-4 py-3 text-left text-sm text-white/70 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
          >
            {loggingOut ? "A terminar sessao..." : "Terminar sessao"}
          </button>
        </div>
      </aside>

      {/* Conteudo principal */}
      <section className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b border-[#E8D9D0] bg-white/60 px-5 py-5 sm:px-8">
          <div>
            <p className="text-xs text-[#9A7189]">AREA DE GESTAO</p>
            <h1 className="mt-1 font-serif text-2xl text-[#5B2D4A] sm:text-3xl">
              Visao geral
            </h1>
          </div>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="rounded-xl border border-[#E8D9D0] px-3 py-2 text-xs font-medium text-[#5B2D4A] transition hover:bg-[#F7EDE4] md:hidden"
          >
            Sair
          </button>
        </header>

        <div className="mx-auto max-w-7xl space-y-7 p-5 sm:p-8">

          {/* Boas-vindas */}
          <div className="relative overflow-hidden rounded-3xl bg-[#5B2D4A] p-6 text-white sm:p-9">
            <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full border-[30px] border-white/5" />

            <p className="text-xs font-medium uppercase tracking-[0.25em] text-[#E8B4A3]">
              O vosso grande dia
            </p>

            <h2 className="relative mt-3 max-w-xl font-serif text-3xl sm:text-4xl">
              Romario e Ginacina
            </h2>

            <p className="relative mt-3 max-w-lg text-sm leading-6 text-white/70">
              Cada detalhe merece ser especial. Aqui podem organizar os
              convidados, acompanhar as confirmacoes e preparar todos os
              detalhes do vosso casamento.
            </p>
          </div>

          {/* Indicadores */}
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-serif text-xl text-[#5B2D4A]">
                Resumo do casamento
              </h3>

              <span className="text-xs text-[#9A7189]">
                {loading ? "A atualizar..." : "Dados do Supabase"}
              </span>
            </div>

            {error && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {cards.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#EADDD5] bg-white p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#5B2D4A]/5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-[#78646D]">
                      {item.title}
                    </span>

                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-xl text-xs font-bold text-[#5B2D4A] ${item.color}`}
                    >
                      {item.icon}
                    </span>
                  </div>

                  <p className="mt-5 font-serif text-3xl text-[#5B2D4A]">
                    {loading ? "..." : item.value}
                  </p>

                  <p className="mt-1 text-xs text-[#A18D97]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Resumo das confirmacoes */}
          <div className="rounded-2xl border border-[#EADDD5] bg-white p-5 sm:p-6">
            <h3 className="font-serif text-xl text-[#5B2D4A]">
              Estado das confirmacoes
            </h3>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                {
                  label: "Confirmados",
                  value: stats.confirmedGuests,
                  color: "bg-[#5B2D4A]",
                },
                {
                  label: "Pendentes",
                  value: stats.pendingGuests,
                  color: "bg-[#C8B1D6]",
                },
                {
                  label: "Recusados",
                  value: stats.declinedGuests,
                  color: "bg-[#E8B4A3]",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl bg-[#F7EDE4]/60 p-4"
                >
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />
                    <span className="text-sm text-[#78646D]">
                      {item.label}
                    </span>
                  </div>

                  <p className="mt-3 font-serif text-2xl text-[#5B2D4A]">
                    {loading ? "..." : item.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Acessos rapidos */}
          <div>
            <h3 className="mb-4 font-serif text-xl text-[#5B2D4A]">
              Gestao rapida
            </h3>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {[
                {
                  title: "Gerir convidados",
                  description: "Adicionar grupos e gerar convites personalizados.",
                  href: "/admin/convidados",
                },
                {
                  title: "Confirmacoes",
                  description: "Acompanhar as respostas dos convidados.",
                  href: "/admin/confirmacoes",
                },
                {
                  title: "Lista de presentes",
                  description: "Organizar os presentes disponibilizados.",
                  href: "/admin/presentes",
                },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="group rounded-2xl border border-[#EADDD5] bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-[#C8B1D6] hover:shadow-lg hover:shadow-[#5B2D4A]/5"
                >
                  <h4 className="font-semibold text-[#5B2D4A]">
                    {item.title}
                    <span className="ml-2 transition group-hover:translate-x-1">
                      →
                    </span>
                  </h4>

                  <p className="mt-2 text-sm leading-6 text-[#8B7880]">
                    {item.description}
                  </p>
                </a>
              ))}
            </div>
          </div>

          <footer className="border-t border-[#E8D9D0] py-5 text-center text-xs text-[#A18D97]">
            Preparado com amor
          </footer>
        </div>
      </section>
    </main>
  );
}
