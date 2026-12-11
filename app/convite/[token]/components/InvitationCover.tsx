
"use client";

interface InvitationCoverProps {
  partnerOne: string;
  partnerTwo: string;
  coverImage: string | null;
  onContinue: () => void;
}

export default function InvitationCover({
  partnerOne,
  partnerTwo,
  coverImage,
  onContinue,
}: InvitationCoverProps) {
  const coupleNames = [partnerOne, partnerTwo]
    .filter(Boolean)
    .join(" & ");

  const photo = coverImage || "/images/foto2.jpeg";

  return (
    <section className="relative isolate flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#424F3D] px-5 py-20 text-center text-[#F7F2EC]">

      {/* Fotografia principal */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-cover bg-[center_45%] sm:bg-center"
        style={{ backgroundImage: `url("${photo}")` }}
      />

      {/* Camada cinematografica */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-b from-[#20271F]/25 via-[#20271F]/35 to-[#171C18]/80"
      />

      {/* Moldura exterior */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 border border-white/25 sm:inset-6"
      />

      <div className="mx-auto flex w-full max-w-4xl flex-col items-center">

        {/* Identidade da cerimónia */}
        <div className="flex items-center gap-4 text-[#DDC8B7]">
          <span className="h-px w-9 bg-current/80 sm:w-14" />
          <p className="text-[10px] font-medium uppercase tracking-[0.38em] sm:text-xs">
            União matrimonial
          </p>
          <span className="h-px w-9 bg-current/80 sm:w-14" />
        </div>

        {/* Nomes dos noivos */}
        <h1 className="mt-16 max-w-full break-words font-serif text-5xl font-normal italic leading-[1.15] tracking-wide text-white [text-shadow:0_3px_25px_rgba(0,0,0,0.35)] sm:mt-20 sm:text-7xl md:text-8xl">
          {coupleNames}
        </h1>

        {/* Separador */}
        <div className="my-9 flex items-center gap-4">
          <span className="h-px w-8 bg-[#DDC8B7]/80 sm:w-12" />
          <span className="font-serif text-xl italic text-[#DDC8B7]">
            &amp;
          </span>
          <span className="h-px w-8 bg-[#DDC8B7]/80 sm:w-12" />
        </div>

        {/* Data provisoria */}
        <div className="flex flex-col items-center gap-2">
          <p className="text-[10px] uppercase tracking-[0.38em] text-white/80 sm:text-xs">
            Reservem esta data
          </p>

          <p className="font-serif text-2xl tracking-[0.12em] text-[#F7F2EC] sm:text-3xl">
            30 de maio
          </p>

          <span className="text-[9px] uppercase tracking-[0.25em] text-white/65">
            Data provisória
          </span>
        </div>

        {/* Continuar */}
        <button
          type="button"
          onClick={onContinue}
          className="group mt-14 inline-flex min-h-[54px] items-center justify-center gap-4 rounded-full border border-[#F7F2EC]/70 bg-[#DDC8B7] px-10 py-4 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#424F3D] shadow-[0_12px_35px_rgba(0,0,0,0.22)] transition duration-300 hover:-translate-y-1 hover:bg-[#F7F2EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-[#424F3D]"
        >
          <span>Descobrir o convite</span>

          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-1"
          >
            <path
              d="M10 3.5v12m0 0 4.5-4.5M10 15.5 5.5 11"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

      </div>

      {/* Indicador de continuidade */}
      <div
        aria-hidden="true"
        className="absolute bottom-7 left-1/2 -translate-x-1/2"
      >
        <span className="block h-8 w-[17px] rounded-full border border-white/65 p-[3px]">
          <span className="block h-2 w-full animate-bounce rounded-full bg-white/90" />
        </span>
      </div>
    </section>
  );
}
