
interface CoupleStoryProps {
  partnerOne: string;
  partnerTwo: string;
  mainMessage: string | null;
  bibleVerse: string | null;
  bibleReference: string | null;
}

export default function CoupleStory({
  partnerOne,
  partnerTwo,
  mainMessage,
  bibleVerse,
  bibleReference,
}: CoupleStoryProps) {
  return (
    <section
      id="apresentacao"
      className="relative overflow-hidden bg-[#F7F2EC] px-5 py-24 text-[#584439] sm:px-8 sm:py-32"
    >
      <div className="mx-auto max-w-6xl">

        {/* Introducao */}
        <div className="mx-auto mb-16 max-w-2xl text-center sm:mb-20">
          <span className="text-[10px] font-medium uppercase tracking-[0.38em] text-[#8A765D]">
            Duas vidas, um só caminho
          </span>

          <h2 className="mt-5 font-serif text-4xl font-normal leading-tight text-[#424F3D] sm:text-6xl">
            A nossa história
          </h2>

          <div className="mx-auto mt-7 flex items-center justify-center gap-3">
            <span className="h-px w-10 bg-[#B7BBA0]" />
            <span className="font-serif text-xl italic text-[#8A765D]">&</span>
            <span className="h-px w-10 bg-[#B7BBA0]" />
          </div>

          <p className="mx-auto mt-7 max-w-xl text-sm leading-8 text-[#584439]/75 sm:text-base sm:leading-9">
            Existem encontros que transformam caminhos e sentimentos que
            merecem ser celebrados. Hoje, partilhamos contigo a alegria de
            escrevermos um novo capítulo das nossas vidas.
          </p>
        </div>

        {/* Fotografias dos noivos */}
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-10">

          <article className="group">
            <div className="relative aspect-[4/5] overflow-hidden bg-[#DDC8B7]">
              <img
                src="/images/foto3.jpeg"
                alt={`Fotografia de ${partnerOne}`}
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              <div className="pointer-events-none absolute inset-0 border border-white/20" />
            </div>

            <div className="px-2 pt-6 text-center">
              <span className="text-[9px] uppercase tracking-[0.32em] text-[#8A765D]">
                Os noivos
              </span>
              <h3 className="mt-2 font-serif text-3xl italic text-[#424F3D] sm:text-4xl">
                {partnerOne}
              </h3>
            </div>
          </article>

          <article className="group sm:mt-16">
            <div className="relative aspect-[4/5] overflow-hidden bg-[#DDC8B7]">
              <img
                src="/images/foto4.jpeg"
                alt={`Fotografia de ${partnerTwo}`}
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              <div className="pointer-events-none absolute inset-0 border border-white/20" />
            </div>

            <div className="px-2 pt-6 text-center">
              <span className="text-[9px] uppercase tracking-[0.32em] text-[#8A765D]">
                Os noivos
              </span>
              <h3 className="mt-2 font-serif text-3xl italic text-[#424F3D] sm:text-4xl">
                {partnerTwo}
              </h3>
            </div>
          </article>
        </div>

        {/* Mensagem especial */}
        <div className="mx-auto mt-20 max-w-3xl text-center sm:mt-28">
          <span className="text-[10px] uppercase tracking-[0.35em] text-[#8A765D]">
            Um dia para recordar
          </span>

          <p className="mt-7 font-serif text-2xl italic leading-relaxed text-[#584439] sm:text-3xl sm:leading-relaxed">
            {mainMessage ||
              "Com alegria e gratidão, convidamos-te para celebrar connosco este momento tão especial das nossas vidas."}
          </p>
        </div>

        {/* Versiculo biblico */}
        {bibleVerse && (
          <div className="mx-auto mt-20 max-w-3xl border-y border-[#B7BBA0] px-6 py-10 text-center sm:mt-24 sm:px-12 sm:py-14">
            <span className="text-[9px] font-medium uppercase tracking-[0.35em] text-[#8A765D]">
              A nossa inspiração
            </span>

            <p className="mt-6 font-serif text-xl italic leading-9 text-[#424F3D] sm:text-2xl sm:leading-10">
              “{bibleVerse}”
            </p>

            {bibleReference && (
              <p className="mt-5 text-[10px] font-medium uppercase tracking-[0.28em] text-[#8A765D]">
                {bibleReference}
              </p>
            )}
          </div>
        )}

        {/* Assinatura */}
        <div className="mt-16 text-center">
          <p className="font-serif text-3xl italic text-[#424F3D] sm:text-4xl">
            {partnerOne} & {partnerTwo}
          </p>
          <div className="mx-auto mt-5 h-px w-12 bg-[#B7BBA0]" />
        </div>

      </div>
    </section>
  );
}
