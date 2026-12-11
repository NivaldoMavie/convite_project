
"use client";

interface InvitationOpeningProps {
  guestName: string;
  coupleNames: string;
  onOpen: () => void;
}

export default function InvitationOpening({
  guestName,
  coupleNames,
  onOpen,
}: InvitationOpeningProps) {
  return (
    <section
      aria-label="Abertura do convite de casamento"
      className="relative isolate flex min-h-[100svh] items-end justify-center overflow-hidden bg-[#424F3D] px-5 pb-20 pt-16 text-center text-[#F7F2EC] sm:items-center sm:px-8 sm:py-20"
    >
      {/* Fotografia de abertura */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-30 bg-cover bg-[center_38%] sm:bg-center"
        style={{ backgroundImage: 'url("/images/foto1.jpeg")' }}
      />

      {/* Sobreposicao para contraste */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-[linear-gradient(180deg,rgba(24,30,24,0.04)_0%,rgba(24,30,24,0.12)_35%,rgba(20,26,21,0.82)_100%)] sm:bg-[linear-gradient(180deg,rgba(24,30,24,0.08)_0%,rgba(24,30,24,0.18)_45%,rgba(20,26,21,0.78)_100%)]"
      />

      {/* Moldura subtil */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 rounded-[1.6rem] border border-white/25 sm:inset-6 sm:rounded-[2rem]"
      />

      <div className="mx-auto flex w-full max-w-2xl flex-col items-center">
        <div className="mb-7 flex items-center gap-3 text-[#E7D4C3] sm:mb-9">
          <span className="h-px w-8 bg-current/70 sm:w-12" />
          <span className="text-[9px] font-medium uppercase tracking-[0.34em] sm:text-[10px]">
            Um convite feito com amor
          </span>
          <span className="h-px w-8 bg-current/70 sm:w-12" />
        </div>

        {/* Icone de envelope */}
        <div className="mb-6 flex h-[66px] w-[66px] items-center justify-center rounded-full border border-white/65 bg-white/[0.09] text-[#F7F2EC] shadow-lg backdrop-blur-sm sm:mb-8 sm:h-[74px] sm:w-[74px]">
          <svg
            aria-hidden="true"
            viewBox="0 0 48 48"
            fill="none"
            className="h-8 w-8 sm:h-9 sm:w-9"
          >
            <rect
              x="6.75"
              y="14.25"
              width="34.5"
              height="27"
              rx="1.5"
              stroke="currentColor"
              strokeWidth="1.35"
            />
            <path
              d="m8 16 16 12 16-12M8 39l11-10m21 10L29 29"
              stroke="currentColor"
              strokeWidth="1.35"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M15.5 9.5h17M18.5 5.5h11"
              stroke="currentColor"
              strokeWidth="1.35"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <p className="text-base font-light tracking-[0.16em] text-white/90 sm:text-lg">
          Bem-vindo/a
        </p>

        <h1 className="mt-2 max-w-full break-words font-serif text-[2.65rem] font-normal leading-[1.08] text-white [text-shadow:0_3px_24px_rgba(0,0,0,0.28)] sm:mt-3 sm:text-6xl md:text-7xl">
          {guestName}
        </h1>

        <p className="mt-5 max-w-[330px] text-[13px] font-light leading-7 text-white/85 sm:mt-6 sm:max-w-md sm:text-base sm:leading-8">
          Há momentos que ganham ainda mais significado quando partilhados.
          Será uma alegria ter-te connosco neste dia tão especial.
        </p>

        <button
          type="button"
          onClick={onOpen}
          className="group mt-8 inline-flex min-h-[54px] items-center justify-center gap-4 rounded-full border border-[#F7F2EC]/75 bg-[#DDC8B7] px-9 py-4 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#424F3D] shadow-[0_12px_32px_rgba(0,0,0,0.2)] transition duration-300 ease-out hover:-translate-y-1 hover:border-[#F7F2EC] hover:bg-[#F7F2EC] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-[#424F3D] sm:mt-10 sm:px-11"
        >
          <span>Abrir convite</span>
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

        <div className="mt-9 flex flex-col items-center gap-2 sm:mt-11">
          <span className="text-[9px] uppercase tracking-[0.3em] text-white/65">
            Com carinho
          </span>
          <span className="font-serif text-xl italic tracking-wide text-[#F7F2EC] sm:text-2xl">
            {coupleNames}
          </span>
        </div>
      </div>

      {/* Indicador de scroll */}
      <div
        aria-hidden="true"
        className="absolute bottom-5 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-white/75 sm:bottom-7"
      >
        <span className="h-7 w-[16px] rounded-full border border-white/70 p-[3px]">
          <span className="block h-2 w-full animate-bounce rounded-full bg-white/90" />
        </span>
      </div>
    </section>
  );
}
