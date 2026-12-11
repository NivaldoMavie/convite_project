
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";

interface Invitation {
  id: string;
  token: string;
  manual_code: string;
  status: "active" | "used" | "cancelled";
}

interface Guest {
  id: string;
  full_name: string;
  whatsapp: string;
  allowed_seats: number;
  status: "pending" | "confirmed" | "declined";
  created_at: string;
  invitation: Invitation | null;
}

interface GuestForm {
  full_name: string;
  whatsapp: string;
  allowed_seats: number;
}

function ShareIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="m8.7 10.7 6.6-4.4M8.7 13.3l6.6 4.4" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
      <path d="M20.5 3.5A11.8 11.8 0 0 0 12.1 0C5.5 0 .1 5.4.1 12c0 2.1.6 4.2 1.6 6L0 24l6.2-1.6a12 12 0 0 0 5.9 1.5h.1c6.6 0 12-5.4 12-12a11.8 11.8 0 0 0-3.7-8.4ZM12.1 22a10 10 0 0 1-5.1-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A10 10 0 1 1 12.1 22Zm5.5-7.5c-.3-.2-1.7-.8-2-.9-.3-.1-.5-.2-.7.2-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-1.6-.8-2.7-1.5-3.8-3.4-.3-.5.3-.5.8-1.5.1-.2 0-.4 0-.5l-.9-2.1c-.2-.5-.5-.4-.7-.4h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.3s1 2.6 1.2 2.8c.1.2 2 3.1 4.8 4.2 1.8.8 2.5.9 3.4.7.5-.1 1.7-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.4Z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
      <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2v-2c0-.9.3-1.5 1.6-1.5h1.7V3.2c-.3 0-1.4-.2-2.6-.2-2.6 0-4.3 1.6-4.3 4.5v2.1H7v3.2h2.9V21h3.6Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="8" y="8" width="13" height="13" rx="2" />
      <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
    </svg>
  );
}

export default function GuestsPage() {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState("");
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);
  const [editForm, setEditForm] = useState<GuestForm>({
    full_name: "",
    whatsapp: "",
    allowed_seats: 1,
  });
  const [actionLoading, setActionLoading] = useState(false);
  const [pendingInvitationAction, setPendingInvitationAction] = useState<{ guest: Guest; status: "active" | "cancelled" } | null>(null);

  const [form, setForm] = useState<GuestForm>({
    full_name: "",
    whatsapp: "",
    allowed_seats: 1,
  });

  const loadGuests = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/admin/convidados", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erro ao carregar convidados.");
      }

      setGuests(data.guests ?? []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Nao foi possivel carregar os convidados."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGuests();
  }, [loadGuests]);

  const filteredGuests = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return guests;

    return guests.filter(
      (guest) =>
        guest.full_name.toLowerCase().includes(term) ||
        guest.whatsapp.toLowerCase().includes(term)
    );
  }, [guests, search]);

  const stats = useMemo(
    () => ({
      total: guests.length,
      confirmed: guests.filter((guest) => guest.status === "confirmed").length,
      pending: guests.filter((guest) => guest.status === "pending").length,
      seats: guests.reduce((total, guest) => total + guest.allowed_seats, 0),
    }),
    [guests]
  );

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/admin/convidados", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Nao foi possivel registar.");
      }

      setForm({
        full_name: "",
        whatsapp: "",
        allowed_seats: 1,
      });

      setShowForm(false);
      await loadGuests();

      if (data.guest) {
        setSelectedGuest({
          ...data.guest,
          invitation: data.invitation,
        });
        setShareOpen(false);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocorreu um erro ao registar."
      );
    } finally {
      setSaving(false);
    }
  }

  async function copyText(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopyFeedback("Copiado com sucesso!");

      window.setTimeout(() => {
        setCopyFeedback("");
      }, 2500);
    } catch {
      setCopyFeedback("Nao foi possivel copiar o link.");
    }
  }

  function getInvitationUrl(guest: Guest) {
    if (!guest.invitation) return "";
    return `${window.location.origin}/convite/${guest.invitation.token}`;
  }

  function getWhatsAppNumber(phone: string) {
    let number = phone.replace(/\D/g, "");

    // Adiciona o indicativo de Mocambique quando necessario
    if (number.startsWith("00")) {
      number = number.slice(2);
    }

    if (number.startsWith("258")) {
      return number;
    }

    if (number.length === 9) {
      return `258${number}`;
    }

    return number;
  }

  function shareOnWhatsApp(guest: Guest) {
    const url = getInvitationUrl(guest);

    const message =
      `Ola, ${guest.full_name}! Temos um convite especial para ti. ` +
      `Acede ao teu convite personalizado aqui: ${url}`;

    const number = getWhatsAppNumber(guest.whatsapp);

    window.open(
      `https://wa.me/${number}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  function shareOnFacebook(guest: Guest) {
    const url = getInvitationUrl(guest);

    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  async function shareOnInstagram(guest: Guest) {
    await copyText(getInvitationUrl(guest));

    window.open(
      "https://www.instagram.com/",
      "_blank",
      "noopener,noreferrer"
    );
  }

  function statusLabel(status: Guest["status"]) {
    const labels = {
      pending: "Pendente",
      confirmed: "Confirmado",
      declined: "Recusado",
    };

    return labels[status];
  }

  function invitationLabel(status?: Invitation["status"]) {
    if (status === "used") return "Utilizado";
    if (status === "cancelled") return "Cancelado";
    return "Ativo";
  }

  function closeInvitation() {
    setSelectedGuest(null);
    setShareOpen(false);
    setCopyFeedback("");
  }

  function openEditGuest(guest: Guest) {
    setEditingGuest(guest);
    setEditForm({
      full_name: guest.full_name,
      whatsapp: guest.whatsapp,
      allowed_seats: guest.allowed_seats,
    });
    setError("");
  }

  async function saveGuestChanges(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingGuest) return;

    setActionLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/admin/convidados/${editingGuest.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Nao foi possivel atualizar o convidado.");
      }

      setEditingGuest(null);
      await loadGuests();

      if (selectedGuest?.id === editingGuest.id) {
        setSelectedGuest((current) =>
          current ? { ...current, ...data.guest } : current
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao atualizar convidado.");
    } finally {
      setActionLoading(false);
    }
  }

  function changeInvitationStatus(
    guest: Guest,
    status: "active" | "cancelled"
  ) {
    if (!guest.invitation) return;

    if (guest.invitation.status === "used" && status === "active") {
      setError("Um convite utilizado nao pode ser reativado.");
      return;
    }

    setError("");
    setPendingInvitationAction({ guest, status });
  }

  async function confirmInvitationStatus() {
    if (!pendingInvitationAction) return;

    const { guest, status } = pendingInvitationAction;
    setActionLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/admin/convidados/${guest.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Nao foi possivel alterar o convite.");
      }

      setGuests((current) =>
        current.map((item) =>
          item.id === guest.id
            ? { ...item, invitation: data.invitation }
            : item
        )
      );

      setSelectedGuest((current) =>
        current?.id === guest.id
          ? { ...current, invitation: data.invitation }
          : current
      );

      setPendingInvitationAction(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao alterar convite.");
      setPendingInvitationAction(null);
    } finally {
      setActionLoading(false);
    }
  }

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
              Convidados
            </h1>

            <p className="mt-2 text-sm text-[#584439]">
              Organizem os grupos e preparem os convites personalizados.
            </p>
          </div>

          <button
            onClick={() => {
              setShowForm(!showForm);
              setError("");
            }}
            className="rounded-xl bg-[#424F3D] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#584439]"
          >
            {showForm ? "Fechar formulario" : "+ Adicionar convidado"}
          </button>
        </header>

        {/* Estatisticas */}
        <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {[
            { label: "Grupos registados", value: stats.total },
            { label: "Confirmados", value: stats.confirmed },
            { label: "Pendentes", value: stats.pending },
            { label: "Lugares autorizados", value: stats.seats },
          ].map((item, index) => (
            <div
              key={item.label}
              className="rounded-2xl border border-[#B7BBA0] bg-[#F7F2EC] p-5"
            >
              <p className="text-xs text-[#584439]">{item.label}</p>

              <p className="mt-3 font-serif text-3xl text-[#424F3D]">
                {loading ? "..." : item.value}
              </p>

              <div
                className={`mt-4 h-1 w-10 rounded-full ${
                  index % 2 === 0 ? "bg-[#424F3D]" : "bg-[#B7BBA0]"
                }`}
              />
            </div>
          ))}
        </section>

        {/* Formulario */}
        {showForm && (
          <section className="rounded-2xl border border-[#B7BBA0] bg-[#F7F2EC] p-5 sm:p-7">
            <div className="mb-6">
              <h2 className="font-serif text-2xl text-[#424F3D]">
                Novo grupo de convidados
              </h2>

              <p className="mt-1 text-sm text-[#584439]">
                Preencha os dados para gerar o convite personalizado.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#424F3D]">
                    Nome do responsavel
                  </label>

                  <input
                    required
                    maxLength={120}
                    value={form.full_name}
                    onChange={(event) =>
                      setForm({ ...form, full_name: event.target.value })
                    }
                    placeholder="Ex.: Joao Manuel"
                    className="w-full rounded-xl border border-[#B7BBA0] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#424F3D]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[#424F3D]">
                    WhatsApp
                  </label>

                  <input
                    required
                    maxLength={30}
                    value={form.whatsapp}
                    onChange={(event) =>
                      setForm({ ...form, whatsapp: event.target.value })
                    }
                    placeholder="Ex.: +258 84 000 0000"
                    className="w-full rounded-xl border border-[#B7BBA0] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#424F3D]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[#424F3D]">
                    Lugares autorizados
                  </label>

                  <input
                    required
                    type="number"
                    min={1}
                    max={100}
                    value={form.allowed_seats}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        allowed_seats: Number(event.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-[#B7BBA0] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#424F3D]"
                  />

                  <p className="mt-2 text-xs text-[#584439]">
                    Inclui o responsavel pelo convite.
                  </p>
                </div>
              </div>

              {error && (
                <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </p>
              )}

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#424F3D] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#584439] disabled:opacity-50"
                >
                  {saving ? "A registar..." : "Registar e gerar convite"}
                </button>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl border border-[#B7BBA0] px-6 py-3 text-sm text-[#584439] transition hover:bg-[#DDC8B7]"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Lista de convidados */}
        <section className="rounded-2xl border border-[#B7BBA0] bg-[#F7F2EC] p-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-serif text-xl text-[#424F3D]">
                Lista de convidados
              </h2>

              <p className="mt-1 text-xs text-[#584439]">
                {filteredGuests.length} grupo(s) encontrado(s)
              </p>
            </div>

            <div className="flex gap-2">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Pesquisar nome ou WhatsApp..."
                className="w-full rounded-xl border border-[#B7BBA0] bg-white px-4 py-3 text-sm outline-none focus:border-[#424F3D] sm:w-72"
              />

              <button
                onClick={loadGuests}
                className="rounded-xl border border-[#B7BBA0] px-4 text-sm text-[#424F3D] transition hover:bg-[#DDC8B7]"
              >
                Atualizar
              </button>
            </div>
          </div>

          {error && (
            <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {loading ? (
            <div className="py-16 text-center text-sm text-[#584439]">
              A carregar convidados...
            </div>
          ) : filteredGuests.length === 0 ? (
            <div className="py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#B7BBA0]/50 text-xl font-semibold text-[#424F3D]">
                CO
              </div>

              <h3 className="mt-4 font-serif text-xl text-[#424F3D]">
                {search ? "Nenhum resultado encontrado" : "Ainda sem convidados"}
              </h3>

              <p className="mt-2 text-sm text-[#584439]">
                {search
                  ? "Experimente pesquisar por outro nome ou contacto."
                  : "Comece por adicionar o primeiro grupo de convidados."}
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              {filteredGuests.map((guest) => (
                <article
                  key={guest.id}
                  className="rounded-xl border border-[#B7BBA0] bg-white p-4 transition hover:border-[#424F3D] sm:p-5"
                >
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                    <div className="min-w-0">
                      <h3 className="font-medium text-[#424F3D]">
                        {guest.full_name}
                      </h3>

                      <p className="mt-1 text-sm text-[#584439]">
                        {guest.whatsapp}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <span className="rounded-full bg-[#B7BBA0]/40 px-3 py-1 text-xs text-[#424F3D]">
                          {guest.allowed_seats} lugar(es)
                        </span>

                        <span className="rounded-full bg-[#DDC8B7]/60 px-3 py-1 text-xs text-[#584439]">
                          {statusLabel(guest.status)}
                        </span>

                        {guest.invitation && (
                          <span className="rounded-full bg-[#E7EEE1] px-3 py-1 text-xs text-[#424F3D]">
                            Convite {invitationLabel(guest.invitation.status)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => openEditGuest(guest)}
                        className="rounded-xl border border-[#B7BBA0] px-4 py-2.5 text-xs text-[#424F3D] transition hover:bg-[#DDC8B7]"
                      >
                        Editar
                      </button>

                      <button
                        onClick={() => {
                          setSelectedGuest(guest);
                          setShareOpen(false);
                          setCopyFeedback("");
                        }}
                        disabled={!guest.invitation}
                        className="rounded-xl bg-[#424F3D] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#584439] disabled:opacity-40"
                      >
                        Ver convite
                      </button>

                      {guest.invitation && guest.invitation.status === "active" && (
                        <>
                          <button
                            onClick={() => copyText(getInvitationUrl(guest))}
                            className="rounded-xl border border-[#B7BBA0] px-4 py-2.5 text-xs text-[#424F3D] transition hover:bg-[#DDC8B7]"
                          >
                            Copiar link
                          </button>
                          <button
                            onClick={() => changeInvitationStatus(guest, "cancelled")}
                            disabled={actionLoading}
                            className="rounded-xl border border-red-200 px-4 py-2.5 text-xs text-red-700 transition hover:bg-red-50 disabled:opacity-50"
                          >
                            Cancelar convite
                          </button>
                        </>
                      )}

                      {guest.invitation && guest.invitation.status === "cancelled" && (
                        <button
                          onClick={() => changeInvitationStatus(guest, "active")}
                          disabled={actionLoading}
                          className="rounded-xl bg-[#B7BBA0] px-4 py-2.5 text-xs text-[#424F3D] transition hover:bg-[#A5AA8D] disabled:opacity-50"
                        >
                          Reativar convite
                        </button>
                      )}

                      {guest.invitation && guest.invitation.status === "used" && (
                        <span className="rounded-xl bg-[#E8E1D9] px-4 py-2.5 text-xs text-[#584439]">
                          Convite utilizado
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Dialog interno para confirmar acoes */}
      {pendingInvitationAction && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#242B21]/60 p-4 backdrop-blur-sm"
          onClick={() => {
            if (!actionLoading) setPendingInvitationAction(null);
          }}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="invitation-confirm-title"
            aria-describedby="invitation-confirm-description"
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-[#B7BBA0] bg-[#F7F2EC] p-6 shadow-2xl sm:p-7"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#B7BBA0]/40 text-[#424F3D]">
              <svg
                viewBox="0 0 24 24"
                width="24"
                height="24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 9v4" />
                <path d="M12 17h.01" />
                <path d="M10.3 3.9 2.6 17.2A2 2 0 0 0 4.3 20h15.4a2 2 0 0 0 1.7-2.8L13.7 3.9a2 2 0 0 0-3.4 0Z" />
              </svg>
            </div>

            <h2
              id="invitation-confirm-title"
              className="mt-5 font-serif text-2xl text-[#424F3D]"
            >
              {pendingInvitationAction.status === "cancelled"
                ? "Cancelar convite?"
                : "Reativar convite?"}
            </h2>

            <p
              id="invitation-confirm-description"
              className="mt-3 text-sm leading-6 text-[#584439]"
            >
              {pendingInvitationAction.status === "cancelled"
                ? `Tem a certeza de que deseja cancelar o convite de ${pendingInvitationAction.guest.full_name}? O link deixara de estar disponivel para o convidado.`
                : `Deseja voltar a ativar o convite de ${pendingInvitationAction.guest.full_name}? O link personalizado voltara a estar disponivel.`}
            </p>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => setPendingInvitationAction(null)}
                className="rounded-xl border border-[#B7BBA0] px-5 py-3 text-sm font-medium text-[#584439] transition hover:bg-[#DDC8B7] disabled:opacity-50"
              >
                Voltar
              </button>

              <button
                type="button"
                disabled={actionLoading}
                onClick={confirmInvitationStatus}
                className={`rounded-xl px-5 py-3 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  pendingInvitationAction.status === "cancelled"
                    ? "bg-[#9B4A43] hover:bg-[#803B36]"
                    : "bg-[#424F3D] hover:bg-[#584439]"
                }`}
              >
                {actionLoading
                  ? "A processar..."
                  : pendingInvitationAction.status === "cancelled"
                    ? "Sim, cancelar convite"
                    : "Sim, reativar convite"}
              </button>
            </div>
          </section>
        </div>
      )}

      {/* Modal de edicao */}
      {editingGuest && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#242B21]/65 p-4"
          onClick={() => setEditingGuest(null)}
        >
          <section
            onClick={(event) => event.stopPropagation()}
            className="my-auto w-full max-w-lg rounded-3xl border border-[#B7BBA0] bg-[#F7F2EC] p-6 shadow-2xl sm:p-8"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-xs tracking-widest text-[#584439]">
                  GESTAO DE CONVIDADOS
                </p>
                <h2 className="mt-2 font-serif text-2xl text-[#424F3D]">
                  Editar convidado
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingGuest(null)}
                className="rounded-full bg-[#DDC8B7] px-3 py-2 text-[#513529]"
                aria-label="Fechar formulario"
              >
                ✕
              </button>
            </div>

            <form onSubmit={saveGuestChanges} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-[#424F3D]">
                  Nome do responsavel
                </label>
                <input
                  required
                  maxLength={120}
                  value={editForm.full_name}
                  onChange={(event) =>
                    setEditForm({ ...editForm, full_name: event.target.value })
                  }
                  className="w-full rounded-xl border border-[#B7BBA0] bg-white px-4 py-3 text-sm outline-none focus:border-[#424F3D]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#424F3D]">
                  WhatsApp
                </label>
                <input
                  required
                  maxLength={30}
                  value={editForm.whatsapp}
                  onChange={(event) =>
                    setEditForm({ ...editForm, whatsapp: event.target.value })
                  }
                  className="w-full rounded-xl border border-[#B7BBA0] bg-white px-4 py-3 text-sm outline-none focus:border-[#424F3D]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#424F3D]">
                  Lugares autorizados
                </label>
                <input
                  required
                  type="number"
                  min={1}
                  max={100}
                  value={editForm.allowed_seats}
                  onChange={(event) =>
                    setEditForm({
                      ...editForm,
                      allowed_seats: Number(event.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-[#B7BBA0] bg-white px-4 py-3 text-sm outline-none focus:border-[#424F3D]"
                />
                <p className="mt-2 text-xs text-[#584439]">
                  Inclui o responsavel pelo convite.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="flex-1 rounded-xl bg-[#424F3D] py-3 text-sm font-medium text-white transition hover:bg-[#584439] disabled:opacity-50"
                >
                  {actionLoading ? "A guardar..." : "Guardar alteracoes"}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingGuest(null)}
                  disabled={actionLoading}
                  className="rounded-xl border border-[#B7BBA0] px-5 py-3 text-sm text-[#584439] disabled:opacity-50"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

            {/* Modal do convite */}
      {selectedGuest?.invitation && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#242B21]/65 p-4"
          onClick={closeInvitation}
        >
          <section
            onClick={(event) => event.stopPropagation()}
            className="my-auto w-full max-w-md rounded-3xl border border-[#B7BBA0] bg-[#F7F2EC] p-6 shadow-2xl sm:p-8"
          >
            {/* Cabecalho */}
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs tracking-widest text-[#584439]">
                  CONVITE PERSONALIZADO
                </p>

                <h2 className="mt-2 font-serif text-2xl text-[#424F3D]">
                  {selectedGuest.full_name}
                </h2>
              </div>

              <button
                onClick={closeInvitation}
                className="rounded-full bg-[#DDC8B7] px-3 py-2 text-sm text-[#513529] transition hover:bg-[#B7BBA0]"
              >
                ✕
              </button>
            </div>

            {selectedGuest.invitation.status !== "active" && (
              <p className="mt-5 rounded-xl bg-[#E8E1D9] p-3 text-center text-sm text-[#584439]">
                Este convite esta {invitationLabel(selectedGuest.invitation.status).toLowerCase()} e nao deve ser partilhado.
              </p>
            )}

            {/* QR Code */}
            <div className="mt-6 flex justify-center rounded-2xl bg-[#DDC8B7]/50 p-6">
              <QRCodeSVG
                value={getInvitationUrl(selectedGuest)}
                size={190}
                level="H"
                includeMargin
                bgColor="#DDC8B7"
                fgColor="#424F3D"
              />
            </div>

            {/* Botao de partilha */}
            <div className="mt-5">
              <button
                onClick={() => setShareOpen(!shareOpen)}
                disabled={selectedGuest.invitation.status !== "active"}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#424F3D] py-3.5 text-sm font-medium text-white transition hover:bg-[#584439] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ShareIcon />
                {shareOpen ? "Fechar opcoes de partilha" : "Partilhar convite"}
              </button>

              {shareOpen && selectedGuest.invitation.status === "active" && (
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <button
                    onClick={() => shareOnWhatsApp(selectedGuest)}
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#E4EEE1] p-3 text-sm text-[#315D3B] transition hover:bg-[#B7BBA0]/50"
                  >
                    <WhatsAppIcon />
                    WhatsApp
                  </button>

                  <button
                    onClick={() => shareOnFacebook(selectedGuest)}
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#E7EDF7] p-3 text-sm text-[#1877F2] transition hover:bg-[#D4DFEF]"
                  >
                    <FacebookIcon />
                    Facebook
                  </button>

                  <button
                    onClick={() => shareOnInstagram(selectedGuest)}
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#F5E5E8] p-3 text-sm text-[#C13584] transition hover:bg-[#EED5DD]"
                  >
                    <InstagramIcon />
                    Instagram
                  </button>

                  <button
                    onClick={() => copyText(getInvitationUrl(selectedGuest))}
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#E8E1D9] p-3 text-sm text-[#584439] transition hover:bg-[#DDC8B7]"
                  >
                    <CopyIcon />
                    Copiar link
                  </button>
                </div>
              )}

              {copyFeedback && (
                <p className="mt-3 text-center text-xs text-[#424F3D]">
                  {copyFeedback}
                </p>
              )}
            </div>

            {/* Link personalizado */}
            <div className="mt-5 space-y-4">
              <div>
                <p className="text-xs text-[#584439]">
                  LINK PERSONALIZADO
                </p>

                <p className="mt-1 break-all text-sm text-[#513529]">
                  {getInvitationUrl(selectedGuest)}
                </p>

                <button
                  onClick={() => copyText(getInvitationUrl(selectedGuest))}
                  disabled={selectedGuest.invitation.status !== "active"}
                  className="mt-2 text-xs font-semibold text-[#424F3D] hover:underline disabled:opacity-40"
                >
                  Copiar link
                </button>
              </div>

              {/* Codigo manual */}
              <div className="rounded-xl bg-[#DDC8B7]/60 p-4">
                <p className="text-xs text-[#584439]">
                  CODIGO MANUAL
                </p>

                <p className="mt-2 font-mono text-2xl font-bold tracking-[0.2em] text-[#424F3D]">
                  {selectedGuest.invitation.manual_code}
                </p>

                <button
                  onClick={() =>
                    copyText(selectedGuest.invitation!.manual_code)
                  }
                  className="mt-2 text-xs font-semibold text-[#424F3D] hover:underline"
                >
                  Copiar codigo
                </button>
              </div>

              {/* Lugares autorizados */}
              <div className="flex justify-between border-t border-[#B7BBA0] pt-4 text-sm">
                <span className="text-[#584439]">
                  Lugares autorizados
                </span>

                <strong className="text-[#424F3D]">
                  {selectedGuest.allowed_seats}
                </strong>
              </div>
            </div>

            <button
              onClick={closeInvitation}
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
