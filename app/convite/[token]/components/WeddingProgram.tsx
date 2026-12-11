
interface WeddingEvent {
  id: string;
  title: string;
  description?: string | null;
  event_date: string;
  location?: string | null;
}

interface WeddingProgramProps {
  events: WeddingEvent[];
}

function formatEventDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return {
      day: "--:--",
      date: "Horário a confirmar",
    };
  }

  return {
    day: new Intl.DateTimeFormat("pt-MZ", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Africa/Maputo",
    }).format(date),

    date: new Intl.DateTimeFormat("pt-MZ", {
      day: "2-digit",
      month: "long",
      timeZone: "Africa/Maputo",
    }).format(date),
  };
}

export default function WeddingProgram({
  events,
}: WeddingProgramProps) {
  const orderedEvents = [...events].sort(
    (a, b) =>
      new Date(a.event_date).getTime() -
      new Date(b.event_date).getTime()
  );

  return (
    <section
      id="programa"
      className="relative overflow-hidden bg-[#424F3D] px-5 py-24 text-[#F7F2EC] sm:px-8 sm:py-32"
    >
      <div className="mx-auto max-w-5xl">
        {/* Cabecalho */}
        <header className="mx-auto mb-16 max-w-2xl text-center sm:mb-20">
          <span className="text-xs uppercase tracking-[0.35em] text-[#DDC8B7]">
            Um dia inesquecivel
          </span>

          <h2 className="mt-5 font-serif text-4xl italic sm:text-6xl">
            Programa do dia
          </h2>

          <div className="mx-auto my-7 h-px w-20 bg-[#B7BBA0]" />

          <p className="text-sm leading-7 text-[#F7F2EC]/75 sm:text-base">
            Cada momento foi preparado com carinho.
            Queremos partilhar contigo cada instante desta
            celebração especial.
          </p>
        </header>

        {/* Linha cronologica */}
        {orderedEvents.length > 0 ? (
          <div className="relative mx-auto max-w-3xl">
            <div className="absolute bottom-5 left-[23px] top-5 w-px bg-[#B7BBA0]/40 sm:left-[31px]" />

            <div className="space-y-8">
              {orderedEvents.map((event, index) => {
                const formatted = formatEventDate(event.event_date);

                return (
                  <article
                    key={event.id}
                    className="relative grid grid-cols-[48px_1fr] gap-4 sm:grid-cols-[64px_1fr] sm:gap-6"
                  >
                    {/* Marcador */}
                    <div className="relative z-10 flex justify-center pt-1">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#DDC8B7]/50 bg-[#424F3D] font-serif text-lg text-[#DDC8B7] sm:h-16 sm:w-16 sm:text-xl">
                        {String(index + 1).padStart(2, "0")}
                      </div>
                    </div>

                    {/* Conteudo */}
                    <div className="rounded-2xl border border-[#B7BBA0]/25 bg-[#F7F2EC]/[0.06] p-5 transition duration-300 hover:border-[#DDC8B7]/60 hover:bg-[#F7F2EC]/[0.10] sm:p-7">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="font-serif text-2xl text-[#DDC8B7] sm:text-3xl">
                          {formatted.day}
                        </span>

                        <span className="text-xs uppercase tracking-[0.18em] text-[#B7BBA0]">
                          {formatted.date}
                        </span>
                      </div>

                      <h3 className="mt-4 font-serif text-xl sm:text-2xl">
                        {event.title}
                      </h3>

                      {event.description && (
                        <p className="mt-3 text-sm leading-7 text-[#F7F2EC]/75">
                          {event.description}
                        </p>
                      )}

                      {event.location && (
                        <div className="mt-5 flex items-start gap-2 text-sm text-[#DDC8B7]">
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            className="mt-0.5 h-4 w-4 shrink-0"
                            aria-hidden="true"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"
                            />
                            <circle cx="12" cy="10" r="2.5" />
                          </svg>

                          <span>{event.location}</span>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-xl rounded-2xl border border-[#B7BBA0]/30 bg-[#F7F2EC]/[0.06] px-6 py-12 text-center">
            <p className="font-serif text-2xl italic text-[#DDC8B7]">
              Em breve...
            </p>

            <p className="mt-3 text-sm leading-7 text-[#F7F2EC]/70">
              Estamos a preparar os momentos especiais
              deste dia. A programação será apresentada aqui.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
