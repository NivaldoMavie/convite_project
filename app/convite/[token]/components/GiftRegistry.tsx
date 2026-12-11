
interface Gift {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  price: number | null;
  status: "available" | "reserved";
}

interface GiftRegistryProps {
  gifts: Gift[];
}

export default function GiftRegistry({ gifts }: GiftRegistryProps) {
  const availableGifts = gifts.filter(
    (gift) => gift.status === "available"
  );

  const reservedGifts = gifts.filter(
    (gift) => gift.status === "reserved"
  );

  return (
    <section
      id="artigos"
      className="bg-[#F7F2EC] px-5 py-16 text-[#584439] sm:px-8 sm:py-20"
    >
      <div className="mx-auto max-w-6xl">
        {/* Cabecalho */}
        <header className="mx-auto mb-16 max-w-2xl text-center">
          <span className="text-xs uppercase tracking-[0.35em] text-[#8A765D]">
            Escolhe o teu presente
          </span>

          <h2 className="mt-5 font-serif text-4xl italic sm:text-6xl">
            Artigos
          </h2>

          <div className="mx-auto my-7 h-px w-20 bg-[#B7BBA0]" />

          <p className="text-sm leading-7 text-[#584439]/75 sm:text-base">
            Se preferires oferecer algo especial, preparámos
            esta seleção de artigos que poderão fazer parte
            da nossa nova vida a dois.
          </p>
        </header>

        {/* Contadores */}
        <div className="mb-10 flex flex-wrap justify-center gap-4">
          <div className="rounded-full border border-[#B7BBA0] px-5 py-2 text-xs text-[#424F3D]">
            {availableGifts.length} disponíveis
          </div>

          <div className="rounded-full border border-[#B7BBA0] px-5 py-2 text-xs text-[#8A765D]">
            {reservedGifts.length} reservados
          </div>
        </div>

        {/* Catalogo */}
        {gifts.length > 0 ? (
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {gifts.map((gift) => {
              const isReserved = gift.status === "reserved";

              return (
                <article
                  key={gift.id}
                  className="group overflow-hidden rounded-3xl border border-[#B7BBA0]/50 bg-white/70 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#584439]/10"
                >
                  {/* Imagem */}
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#B7BBA0]/20">
                    {gift.image_url ? (
                      <img
                        src={gift.image_url}
                        alt={gift.name}
                        className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${
                          isReserved ? "grayscale opacity-60" : ""
                        }`}
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#424F3D"
                          strokeWidth="1.2"
                          className="h-16 w-16 opacity-50"
                          aria-hidden="true"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M20 12v9H4v-9M2 7h20v5H2zM12 7v14M12 7H7.5a2.5 2.5 0 1 1 2.5-2.5V7ZM12 7h4.5A2.5 2.5 0 1 0 14 4.5V7Z"
                          />
                        </svg>
                      </div>
                    )}

                    {/* Estado */}
                    <span
                      className={`absolute right-4 top-4 rounded-full px-4 py-2 text-[10px] font-medium uppercase tracking-wider ${
                        isReserved
                          ? "bg-[#584439] text-[#F7F2EC]"
                          : "bg-[#424F3D] text-[#F7F2EC]"
                      }`}
                    >
                      {isReserved ? "Reservado" : "Disponível"}
                    </span>
                  </div>

                  {/* Informacoes */}
                  <div className="p-6">
                    <h3 className="font-serif text-2xl text-[#424F3D]">
                      {gift.name}
                    </h3>

                    {gift.description && (
                      <p className="mt-3 text-sm leading-6 text-[#584439]/70">
                        {gift.description}
                      </p>
                    )}

                    {gift.price != null && (
                      <p className="mt-5 font-medium text-[#8A765D]">
                        {new Intl.NumberFormat("pt-MZ", {
                          style: "currency",
                          currency: "MZN",
                          maximumFractionDigits: 2,
                        }).format(gift.price)}
                      </p>
                    )}

                    <div className="mt-6 border-t border-[#B7BBA0]/50 pt-5">
                      <p
                        className={`text-xs uppercase tracking-[0.15em] ${
                          isReserved
                            ? "text-[#8A765D]"
                            : "text-[#424F3D]"
                        }`}
                      >
                        {isReserved
                          ? "Este presente já foi escolhido"
                          : "Disponível para oferecer"}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-3xl border border-[#B7BBA0]/50 bg-white/50 px-6 py-14 text-center">
            <h3 className="font-serif text-2xl italic text-[#424F3D]">
              Presentes em preparação
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#584439]/70">
              A nossa lista de artigos será apresentada aqui
              brevemente. Obrigado pelo carinho!
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
