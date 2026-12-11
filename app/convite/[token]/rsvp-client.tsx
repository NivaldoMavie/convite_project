
"use client";

import { useCallback, useEffect, useState } from "react";

type RSVPStatus = "confirmed" | "declined";

interface Guest {
  id: string;
  full_name: string;
  allowed_seats: number;
  status: "pending" | RSVPStatus;
}

interface RSVP {
  id: string;
  status: RSVPStatus;
  seats_confirmed: number;
  attendees: string[];
  message: string | null;
  created_at: string;
}

interface InvitationData {
  success: boolean;
  guest: Guest;
  rsvp: RSVP | null;
}

interface RSVPPageProps {
  token: string;
}

export default function RSVPPage({ token }: RSVPPageProps) {

  const [guest, setGuest] = useState<Guest | null>(null);
  const [rsvp, setRsvp] = useState<RSVP | null>(null);
  const [status, setStatus] = useState<RSVPStatus>("confirmed");
  const [attendees, setAttendees] = useState<string[]>([]);
  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const loadInvitation = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `/api/rsvp?token=${encodeURIComponent(token)}`,
        { cache: "no-store" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Nao foi possivel consultar o convite.");
      }

      const invitation = data as InvitationData;

      setGuest(invitation.guest);
      setRsvp(data.rsvp);

      if (data.rsvp) {
        setStatus(data.rsvp.status);
        setAttendees(data.rsvp.attendees ?? []);
        setMessage(data.rsvp.message ?? "");
      } else {
        setStatus("confirmed");
        setAttendees([invitation.guest.full_name]);
        setMessage("");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocorreu um erro ao consultar o convite."
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) loadInvitation();
  }, [token, loadInvitation]);

  function updateAttendee(index: number, value: string) {
    setAttendees((current) =>
      current.map((name, i) => (i === index ? value : name))
    );
  }

  function addAttendee() {
    if (!guest || attendees.length >= guest.allowed_seats) return;

    setAttendees((current) => [...current, ""]);
  }

  function removeAttendee(index: number) {
    if (index === 0) return;

    setAttendees((current) =>
      current.filter((_, i) => i !== index)
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!guest) return;

    setSubmitting(true);
    setError("");
    setSuccess(false);

    try {
      const cleanAttendees =
        status === "confirmed"
          ? attendees.map((name) => name.trim())
          : [];

      if (
        status === "confirmed" &&
        (cleanAttendees.length === 0 ||
          cleanAttendees.some((name) => !name))
      ) {
        throw new Error("Preencha o nome de todas as pessoas presentes.");
      }

      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token,
          status,
          attendees: cleanAttendees,
          message: message.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Nao foi possivel guardar a resposta.");
      }

      setRsvp(data.rsvp);
      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocorreu um erro ao enviar a resposta."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#DDC8B7] p-5">
        <p className="text-sm text-[#424F3D]">
          A preparar o vosso convite...
        </p>
      </main>
    );
  }

  if (error && !guest) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#DDC8B7] p-5">
        <div className="w-full max-w-md rounded-3xl bg-[#F7F2EC] p-8 text-center shadow-lg">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F0E1DB] text-2xl text-[#87513F]">
            !
          </div>

          <h1 className="mt-5 font-serif text-2xl text-[#424F3D]">
            Convite indisponivel
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#584439]">
            {error}
          </p>
        </div>
      </main>
    );
  }

  if (!guest) return null;

  return (
    <main className="min-h-screen bg-[#DDC8B7] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-2xl">

        {/* Identidade do convite */}
        <header className="mb-8 text-center">
          <p className="text-xs font-medium tracking-[0.3em] text-[#584439]">
            CONVITE ESPECIAL
          </p>

          <div className="mx-auto my-5 h-px w-20 bg-[#424F3D]/40" />

          <h1 className="font-serif text-3xl text-[#424F3D] sm:text-4xl">
            Romario & Ginacina
          </h1>

          <p className="mt-3 text-sm text-[#584439]">
            A vossa presenca tornara este dia ainda mais especial.
          </p>
        </header>

        {/* Cartao principal */}
        <section className="overflow-hidden rounded-3xl border border-[#B7BBA0] bg-[#F7F2EC] shadow-xl shadow-[#584439]/10">

          <div className="bg-[#424F3D] px-6 py-8 text-center text-white sm:px-10">
            <p className="text-xs tracking-[0.25em] text-[#DDC8B7]">
              CONFIRMACAO DE PRESENCA
            </p>

            <h2 className="mt-4 font-serif text-3xl sm:text-4xl">
              Bem-vindo(a), {guest.full_name}!
            </h2>

            <p className="mt-3 text-sm leading-6 text-white/75">
              Recebemos a alegria de poder partilhar este momento convosco.
              Gostariamos de saber se podera estar presente.
            </p>
          </div>

          <div className="p-6 sm:p-10">

            {/* Informacao dos lugares */}
            <div className="mb-7 flex items-center justify-between gap-4 rounded-2xl bg-[#DDC8B7]/50 p-4">
              <div>
                <p className="text-xs text-[#584439]">
                  LUGARES DISPONIBILIZADOS
                </p>

                <p className="mt-1 font-serif text-2xl text-[#424F3D]">
                  {guest.allowed_seats}
                  <span className="ml-2 text-sm font-normal">
                    {guest.allowed_seats === 1 ? "lugar" : "lugares"}
                  </span>
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#B7BBA0]/50 text-xl text-[#424F3D]">
                ♡
              </div>
            </div>

            {success ? (
              <div className="rounded-2xl border border-[#B7BBA0] bg-[#E5EBDD] p-6 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#424F3D] text-2xl text-white">
                  ✓
                </div>

                <h3 className="mt-4 font-serif text-2xl text-[#424F3D]">
                  Resposta recebida!
                </h3>

                <p className="mt-3 text-sm leading-6 text-[#584439]">
                  {status === "confirmed"
                    ? "Obrigado por confirmarem a vossa presenca. Estamos muito felizes por partilhar este momento convosco!"
                    : "Obrigado por nos informarem. Compreendemos e agradecemos a vossa resposta."}
                </p>

                <p className="mt-4 text-xs text-[#584439]">
                  A vossa resposta foi guardada com sucesso.
                </p>

                <button
                  onClick={() => setSuccess(false)}
                  className="mt-6 rounded-xl border border-[#424F3D] px-5 py-3 text-sm font-medium text-[#424F3D] transition hover:bg-[#B7BBA0]/40"
                >
                  Alterar resposta
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-7">

                {/* Escolha da resposta */}
                <div>
                  <h3 className="font-serif text-xl text-[#424F3D]">
                    Vais estar presente?
                  </h3>

                  <p className="mt-1 text-sm text-[#584439]">
                    Escolhe uma das opcoes abaixo.
                  </p>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => {
                        setStatus("confirmed");
                        if (attendees.length === 0) {
                          setAttendees([guest.full_name]);
                        }
                      }}
                      className={`rounded-2xl border p-4 text-left transition ${
                        status === "confirmed"
                          ? "border-[#424F3D] bg-[#E5EBDD]"
                          : "border-[#B7BBA0] bg-white hover:bg-[#E5EBDD]/50"
                      }`}
                    >
                      <span className="text-xl text-[#424F3D]">✓</span>

                      <p className="mt-2 text-sm font-semibold text-[#424F3D]">
                        Sim, estarei presente
                      </p>

                      <p className="mt-1 text-xs text-[#584439]">
                        Confirmar a minha presenca.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setStatus("declined")}
                      className={`rounded-2xl border p-4 text-left transition ${
                        status === "declined"
                          ? "border-[#A66F58] bg-[#F0E1DB]"
                          : "border-[#B7BBA0] bg-white hover:bg-[#F0E1DB]/50"
                      }`}
                    >
                      <span className="text-xl text-[#87513F]">×</span>

                      <p className="mt-2 text-sm font-semibold text-[#513529]">
                        Nao poderei estar presente
                      </p>

                      <p className="mt-1 text-xs text-[#584439]">
                        Informar que nao poderei comparecer.
                      </p>
                    </button>
                  </div>
                </div>

                {/* Participantes */}
                {status === "confirmed" && (
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="font-serif text-xl text-[#424F3D]">
                          Quem estara presente?
                        </h3>

                        <p className="mt-1 text-xs text-[#584439]">
                          Indica os nomes de todos os participantes.
                        </p>
                      </div>

                      <span className="rounded-full bg-[#B7BBA0]/50 px-3 py-1 text-xs text-[#424F3D]">
                        {attendees.length}/{guest.allowed_seats} lugares
                      </span>
                    </div>

                    <div className="mt-4 space-y-3">
                      {attendees.map((name, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-2"
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#B7BBA0]/40 text-sm font-medium text-[#424F3D]">
                            {index + 1}
                          </span>

                          <input
                            required
                            maxLength={120}
                            value={name}
                            onChange={(event) =>
                              updateAttendee(index, event.target.value)
                            }
                            placeholder={
                              index === 0
                                ? "Nome do convidado principal"
                                : `Nome do acompanhante ${index}`
                            }
                            className="min-w-0 flex-1 rounded-xl border border-[#B7BBA0] bg-white px-4 py-3 text-sm text-[#513529] outline-none transition focus:border-[#424F3D]"
                          />

                          {index > 0 && (
                            <button
                              type="button"
                              onClick={() => removeAttendee(index)}
                              aria-label="Remover acompanhante"
                              className="rounded-lg px-3 py-2 text-lg text-[#87513F] hover:bg-[#F0E1DB]"
                            >
                              ×
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    {attendees.length < guest.allowed_seats && (
                      <button
                        type="button"
                        onClick={addAttendee}
                        className="mt-4 rounded-xl border border-dashed border-[#424F3D] px-4 py-3 text-sm font-medium text-[#424F3D] transition hover:bg-[#E5EBDD]"
                      >
                        + Adicionar acompanhante
                      </button>
                    )}
                  </div>
                )}

                {/* Mensagem */}
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-serif text-xl text-[#424F3D]">
                      Mensagem aos noivos
                    </h3>

                    <span className="text-xs text-[#8A786A]">
                      Opcional
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-[#584439]">
                    Deixa uma mensagem especial para Romario e Ginacina.
                  </p>

                  <textarea
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    maxLength={500}
                    rows={4}
                    placeholder="Escreve aqui a tua mensagem..."
                    className="mt-4 w-full resize-none rounded-xl border border-[#B7BBA0] bg-white px-4 py-3 text-sm text-[#513529] outline-none transition focus:border-[#424F3D]"
                  />

                  <p className="mt-1 text-right text-xs text-[#8A786A]">
                    {message.length}/500
                  </p>
                </div>

                {/* Erros */}
                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                  </div>
                )}

                {/* Envio */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-[#424F3D] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#584439] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting
                    ? "A enviar resposta..."
                    : "Enviar confirmacao"}
                </button>

                <p className="text-center text-xs leading-5 text-[#8A786A]">
                  Agradecemos por fazerem parte deste momento especial.
                </p>
              </form>
            )}
          </div>
        </section>

        <footer className="mt-7 text-center">
          <p className="font-serif text-lg text-[#424F3D]">
            Romario & Ginacina
          </p>

          <p className="mt-2 text-xs text-[#584439]">
            Feito com amor
          </p>
        </footer>
      </div>
    </main>
  );
}
