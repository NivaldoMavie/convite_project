
interface WeddingLocation {
  id: string;
  name: string;
  address: string;
  latitude?: number | null;
  longitude?: number | null;
  type: "ceremony" | "reception";
}

interface WeddingLocationsProps {
  locations: WeddingLocation[];
}

function getMapsUrl(location: WeddingLocation) {
  if (
    location.latitude != null &&
    location.longitude != null
  ) {
    return `https://www.google.com/maps/search/?api=1&query=${location.latitude},${location.longitude}`;
  }

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${location.name}, ${location.address}`
  )}`;
}

export default function WeddingLocations({
  locations,
}: WeddingLocationsProps) {
  const ceremony = locations.filter(
    (location) => location.type === "ceremony"
  );

  const reception = locations.filter(
    (location) => location.type === "reception"
  );

  const sections = [
    {
      type: "ceremony",
      label: "Cerimónia",
      description: "Onde começa a nossa história como família.",
      locations: ceremony,
    },
    {
      type: "reception",
      label: "Receção",
      description: "Onde vamos celebrar este momento especial.",
      locations: reception,
    },
  ];

  return (
    <section
      id="locais"
      className="bg-[#F7F2EC] px-5 py-24 text-[#584439] sm:px-8 sm:py-32"
    >
      <div className="mx-auto max-w-6xl">
        {/* Cabecalho */}
        <header className="mx-auto mb-16 max-w-2xl text-center">
          <span className="text-xs uppercase tracking-[0.35em] text-[#8A765D]">
            Queremos celebrar contigo
          </span>

          <h2 className="mt-5 font-serif text-4xl italic sm:text-6xl">
            Onde nos encontrar
          </h2>

          <div className="mx-auto my-7 h-px w-20 bg-[#B7BBA0]" />

          <p className="text-sm leading-7 text-[#584439]/75 sm:text-base">
            Preparamos cada detalhe com carinho.
            Aqui encontrarás os locais onde iremos
            partilhar este dia tão especial.
          </p>
        </header>

        {/* Locais */}
        <div className="grid gap-7 md:grid-cols-2">
          {sections.map((section) => (
            <article
              key={section.type}
              className="group overflow-hidden rounded-3xl border border-[#B7BBA0]/50 bg-white/60 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#584439]/10"
            >
              <div className="h-2 bg-[#424F3D]" />

              <div className="p-7 sm:p-9">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#B7BBA0]/30 text-[#424F3D]">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    className="h-7 w-7"
                    aria-hidden="true"
                  >
                    {section.type === "ceremony" ? (
                      <>
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 3v18M5 8h14M7 8v10h10V8M9 5h6"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M4 21h16"
                        />
                      </>
                    ) : (
                      <>
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6M9 10h.01M15 10h.01"
                        />
                      </>
                    )}
                  </svg>
                </div>

                <p className="mt-7 text-xs uppercase tracking-[0.25em] text-[#8A765D]">
                  {section.label}
                </p>

                <h3 className="mt-2 font-serif text-3xl text-[#424F3D]">
                  {section.type === "ceremony"
                    ? "O início da celebração"
                    : "A festa e a celebração"}
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#584439]/70">
                  {section.description}
                </p>

                <div className="mt-8 space-y-5">
                  {section.locations.length > 0 ? (
                    section.locations.map((location) => (
                      <div
                        key={location.id}
                        className="border-t border-[#B7BBA0]/60 pt-5"
                      >
                        <h4 className="font-serif text-xl">
                          {location.name}
                        </h4>

                        <p className="mt-2 text-sm leading-6 text-[#584439]/75">
                          {location.address}
                        </p>

                        <a
                          href={getMapsUrl(location)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#424F3D] px-5 py-3 text-xs font-medium uppercase tracking-wider text-[#F7F2EC] transition hover:bg-[#584439]"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            className="h-4 w-4"
                            aria-hidden="true"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"
                            />
                            <circle cx="12" cy="10" r="2.5" />
                          </svg>

                          Ver direções
                        </a>
                      </div>
                    ))
                  ) : (
                    <p className="border-t border-[#B7BBA0]/60 pt-5 text-sm italic text-[#584439]/60">
                      Local a anunciar brevemente.
                    </p>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
