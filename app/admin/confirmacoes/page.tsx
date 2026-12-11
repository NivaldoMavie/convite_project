
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type RSVPStatus = "confirmed" | "declined";

interface Guest {
  id: string;
  full_name: string;
  whatsapp: string;
  allowed_seats: number;
  status: "pending" | RSVPStatus;
  created_at: string;
}

interface RSVP {
  id: string;
  guest_id: string;
  status: RSVPStatus;
  seats_confirmed: number;
  attendees: string[];
  message?: string | null;
  created_at: string;
}

interface Confirmation {
  guest: Guest;
  rsvp: RSVP | null;
}

interface DashboardStats {
  total: number;
  confirmed: number;
  pending: number;
  declined: number;
  confirmedSeats: number;
}

type FilterStatus = "all" | "confirmed" | "pending" | "declined";

const initialStats: DashboardStats = {
  total: 0,
  confirmed: 0,
  pending: 0,
  declined: 0,
  confirmedSeats: 0,
};

const filters: { label: string; value: FilterStatus }[] = [
  { label: "Todos", value: "all" },
  { label: "Confirmados", value: "confirmed" },
  { label: "Pendentes", value: "pending" },
  { label: "Recusados", value: "declined" },
];

function CheckIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round"
      strokeLinejoin="round">
      <path d="m5 12 4 4L19 6" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round"
      strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round"
      strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="10" cy="7" r="4" />
      <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round"
      strokeLinejoin="round">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

function getStatusLabel(status: Guest["status"]) {
  const labels = {
    confirmed: "Confirmado",
    pending: "Pendente",
    declined: "Recusado",
  };

  return labels[status];
}

function getStatusStyle(status: Guest["status"]) {
  const styles = {
    confirmed: "bg-[#E5EBDD] text-[#424F3D]",
    pending: "bg-[#F1E5D8] text-[#795C43]",
    declined: "bg-[#F0E1DB] text-[#87513F]",
  };

  return styles[status];
}

export default function ConfirmationsPage() {
  const [confirmations, setConfirmations] = useState<Confirmation[]>([]);
  const [stats, setStats] = useState<DashboardStats>(initialStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [selected, setSelected] = useState<Confirmation | null>(null);

  const loadConfirmations = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/admin/confirmacoes", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Nao foi possivel carregar as confirmacoes."
        );
      }

      setConfirmations(data.confirmations ?? []);
      setStats(data.stats ?? initialStats);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocorreu um erro ao carregar os dados."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadConfirmations();
  }, [loadConfirmations]);

  const filteredConfirmations = useMemo(() => {
    const term = search.trim().toLowerCase();

    return confirmations.filter((item) => {
      const matchesSearch =
        !term ||
        item.guest.full_name.toLowerCase().includes(term) ||
        item.guest.whatsapp.toLowerCase().includes(term);

      const matchesFilter =
        filter === "all" || item.guest.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [confirmations, search, filter]);

  const statCards = [
    {
      label: "Grupos registados",
      value: stats.total,
      icon: <UsersIcon />,
      color: "bg-[#B7BBA0]/40",
    },
    {
      label: "Confirmados",
      value: stats.confirmed,
      icon: <CheckIcon />,
      color: "bg-[#E5EBDD]",
    },
    {
      label: "Pendentes",
      value: stats.pending,
      icon: <ClockIcon />,
      color: "bg-[#F1E5D8]",
    },
    {
      label: "Pessoas confirmadas",
      value: stats.confirmedSeats,
      icon: <UsersIcon />,
      color: "bg-[#DDC8B7]/60",
    },
  ];

  return (
    <main className="min-h-screen bg-[#DDC8B7] text-[#513529]">
      <div className="mx-auto max-w-7xl space-y-7 p-5 sm:p-8">

        {/* Cabecalho */}
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium tracking-widest text-[#584439]">
              AREA DE GESTAO
            </p>

            <h1 className="mt-1 font-serif text-3xl text-[#424F3D]">
              Confirmacoes de presenca
            </h1>

            <p className="mt-2 text-sm text-[#584439]">
              Acompanhem as respostas dos convidados ao convite.
            </p>
          </div>

          <button
            onClick={loadConfirmations}
            disabled={loading}
            className="rounded-xl bg-[#424F3D] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#584439] disabled:opacity-50"
          >
            {loading ? "A atualizar..." : "Atualizar dados"}
          </button>
        </header>

        {/* Estatisticas */}
        <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {statCards.map((item) => (
            <article
              key={item.label}
              className="rounded-2xl border border-[#B7BBA0] bg-[#F7F2EC] p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-[#584439]">{item.label}</p>

                <span className={`flex h-10 w-10 items-center justify-center rounded-xl text-[#424F3D] ${item.color}`}>
                  {item.icon}
                </span>
              </div>

              <p className="mt-4 font-serif text-3xl text-[#424F3D]">
                {loading ? "..." : item.value}
              </p>
            </article>
          ))}
        </section>

        {/* Indicador de confirmacoes */}
        <section className="rounded-2xl border border-[#B7BBA0] bg-[#F7F2EC] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-xl text-[#424F3D]">
                Panorama das respostas
              </h2>

              <p className="mt-1 text-xs text-[#584439]">
                Distribuicao dos grupos por estado.
              </p>
            </div>

            <p className="text-sm font-medium text-[#424F3D]">
              {loading || stats.total === 0
                ? "0%"
                : `${Math.round((stats.confirmed / stats.total) * 100)}% confirmados`}
            </p>
          </div>

          <div className="mt-5 flex h-3 w-full overflow-hidden rounded-full bg-[#DDC8B7]">
            {stats.total > 0 && (
              <>
                <div
                  className="bg-[#424F3D] transition-all"
                  style={{
                    width: `${(stats.confirmed / stats.total) * 100}%`,
                  }}
                />

                <div
                  className="bg-[#B7BBA0] transition-all"
                  style={{
                    width: `${(stats.pending / stats.total) * 100}%`,
                  }}
                />

                <div
                  className="bg-[#A66F58] transition-all"
                  style={{
                    width: `${(stats.declined / stats.total) * 100}%`,
                  }}
                />
              </>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-5 text-xs text-[#584439]">
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#424F3D]" />
              Confirmados
            </span>

            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#B7BBA0]" />
              Pendentes
            </span>

            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#A66F58]" />
              Recusados
            </span>
          </div>
        </section>

        {/* Lista de confirmacoes */}
        <section className="rounded-2xl border border-[#B7BBA0] bg-[#F7F2EC] p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="font-serif text-xl text-[#424F3D]">
                Lista de respostas
              </h2>

              <p className="mt-1 text-xs text-[#584439]">
                {filteredConfirmations.length} grupo(s) encontrado(s)
              </p>
            </div>

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Pesquisar nome ou WhatsApp..."
              className="w-full rounded-xl border border-[#B7BBA0] bg-white px-4 py-3 text-sm outline-none focus:border-[#424F3D] lg:max-w-xs"
            />
          </div>

          {/* Filtros */}
          <div className="mt-5 flex flex-wrap gap-2">
            {filters.map((item) => (
              <button
                key={item.value}
                onClick={() => setFilter(item.value)}
                className={`rounded-full px-4 py-2 text-xs font-medium transition ${
                  filter === item.value
                    ? "bg-[#424F3D] text-white"
                    : "border border-[#B7BBA0] text-[#584439] hover:bg-[#DDC8B7]"
                }`}
              >
                {item.label}
                {item.value === "all" && ` (${stats.total})`}
                {item.value === "confirmed" && ` (${stats.confirmed})`}
                {item.value === "pending" && ` (${stats.pending})`}
                {item.value === "declined" && ` (${stats.declined})`}
              </button>
            ))}
          </div>

          {error && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Conteudo */}
          {loading ? (
            <div className="py-16 text-center text-sm text-[#584439]">
              A carregar confirmacoes...
            </div>
          ) : filteredConfirmations.length === 0 ? (
            <div className="py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#B7BBA0]/50 text-[#424F3D]">
                <UsersIcon />
              </div>

              <h3 className="mt-4 font-serif text-xl text-[#424F3D]">
                Nenhuma resposta encontrada
              </h3>

              <p className="mt-2 text-sm text-[#584439]">
                Ainda nao existem respostas para este filtro.
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              {filteredConfirmations.map((item) => (
                <article
                  key={item.guest.id}
                  className="rounded-xl border border-[#B7BBA0] bg-white p-4 transition hover:border-[#424F3D] sm:p-5"
                >
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="font-medium text-[#424F3D]">
                          {item.guest.full_name}
                        </h3>

                        <span className={`rounded-full px-3 py-1 text-xs ${getStatusStyle(item.guest.status)}`}>
                          {getStatusLabel(item.guest.status)}
                        </span>
                      </div>

                      <p className="mt-1 text-sm text-[#584439]">
                        {item.guest.whatsapp}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <span className="rounded-full bg-[#B7BBA0]/40 px-3 py-1 text-xs text-[#424F3D]">
                          {item.guest.allowed_seats} lugar(es) autorizados
                        </span>

                        {item.rsvp?.status === "confirmed" && (
                          <span className="rounded-full bg-[#E5EBDD] px-3 py-1 text-xs text-[#424F3D]">
                            {item.rsvp.seats_confirmed} pessoa(s) confirmada(s)
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => setSelected(item)}
                      className="rounded-xl border border-[#B7BBA0] px-4 py-2.5 text-xs font-medium text-[#424F3D] transition hover:bg-[#DDC8B7]"
                    >
                      Ver detalhes
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Modal de detalhes */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#242B21]/65 p-4"
          onClick={() => setSelected(null)}
        >
          <section
            onClick={(event) => event.stopPropagation()}
            className="my-auto w-full max-w-lg rounded-3xl border border-[#B7BBA0] bg-[#F7F2EC] p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs tracking-widest text-[#584439]">
                  DETALHES DA RESPOSTA
                </p>

                <h2 className="mt-2 font-serif text-2xl text-[#424F3D]">
                  {selected.guest.full_name}
                </h2>
              </div>

              <button
                onClick={() => setSelected(null)}
                className="rounded-full bg-[#DDC8B7] p-2 text-[#513529]"
              >
                <XIcon />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[#B7BBA0] pb-4">
                <span className="text-sm text-[#584439]">Estado</span>

                <span className={`rounded-full px-3 py-1 text-xs ${getStatusStyle(selected.guest.status)}`}>
                  {getStatusLabel(selected.guest.status)}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-[#B7BBA0] pb-4">
                <span className="text-sm text-[#584439]">WhatsApp</span>

                <strong className="text-sm text-[#424F3D]">
                  {selected.guest.whatsapp}
                </strong>
              </div>

              <div className="flex items-center justify-between border-b border-[#B7BBA0] pb-4">
                <span className="text-sm text-[#584439]">
                  Lugares autorizados
                </span>

                <strong className="text-sm text-[#424F3D]">
                  {selected.guest.allowed_seats}
                </strong>
              </div>

              <div className="flex items-center justify-between border-b border-[#B7BBA0] pb-4">
                <span className="text-sm text-[#584439]">
                  Pessoas confirmadas
                </span>

                <strong className="text-sm text-[#424F3D]">
                  {selected.rsvp?.seats_confirmed ?? 0}
                </strong>
              </div>

              {selected.rsvp?.status === "confirmed" && (
                <div>
                  <h3 className="mb-3 text-sm font-semibold text-[#424F3D]">
                    Pessoas que estarão presentes
                  </h3>

                  <div className="space-y-2">
                    {selected.rsvp.attendees.map((name, index) => (
                      <div
                        key={`${index}-${name}`}
                        className="flex items-center gap-3 rounded-xl bg-[#E5EBDD] p-3"
                      >
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#424F3D] text-xs text-white">
                          {index + 1}
                        </span>

                        <span className="text-sm text-[#424F3D]">
                          {name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selected.rsvp?.message && (
                <div className="rounded-xl bg-[#DDC8B7]/60 p-4">
                  <p className="text-xs font-semibold text-[#584439]">
                    MENSAGEM DO CONVIDADO
                  </p>

                  <p className="mt-2 text-sm leading-6 text-[#513529]">
                    {selected.rsvp.message}
                  </p>
                </div>
              )}

              {selected.rsvp && (
                <p className="text-xs text-[#8A786A]">
                  Resposta registada em:{" "}
                  {new Date(selected.rsvp.created_at).toLocaleString("pt-MZ")}
                </p>
              )}

              {!selected.rsvp && (
                <div className="rounded-xl bg-[#F1E5D8] p-4 text-sm text-[#795C43]">
                  Este grupo ainda nao enviou uma resposta.
                </div>
              )}
            </div>

            <button
              onClick={() => setSelected(null)}
              className="mt-6 w-full rounded-xl bg-[#424F3D] py-3 text-sm font-medium text-white transition hover:bg-[#584439]"
            >
              Fechar
            </button>
          </section>
        </div>
      )}
    </main>
  );
}
