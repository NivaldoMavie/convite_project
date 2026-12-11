
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase/admin";
import InvitationExperience from "./components/InvitationExperience";

interface PageProps {
  params: Promise<{ token: string }>;
}

async function InvitationContent({ params }: PageProps) {
  const { token } = await params;

  if (!token || token.length > 100) notFound();

  // 1. Consultar o convite
  const { data: invitation, error: invitationError } = await supabaseAdmin
    .from("invitations")
    .select("guest_id, status")
    .eq("token", token)
    .maybeSingle();

  if (invitationError) {
    console.error("Erro ao consultar convite:", invitationError);
    throw new Error("Nao foi possivel carregar o convite.");
  }

  if (!invitation || invitation.status !== "active") notFound();

  // 2. Consultar o convidado
  const { data: guest, error: guestError } = await supabaseAdmin
    .from("guests")
    .select("id, full_name, allowed_seats, couple_id")
    .eq("id", invitation.guest_id)
    .maybeSingle();

  if (guestError) {
    console.error("Erro ao consultar convidado:", guestError);
    throw new Error("Nao foi possivel carregar os dados do convidado.");
  }

  if (!guest) notFound();

  // 3. Consultar os dados do casamento
  const { data: wedding, error: weddingError } = await supabaseAdmin
    .from("weddings")
    .select(
      "id, partner_one, partner_two, main_message, bible_verse, bible_reference, cover_image, music_url"
    )
    .eq("couple_id", guest.couple_id)
    .maybeSingle();

  if (weddingError) {
    console.error("Erro ao consultar dados do casamento:", weddingError);
    throw new Error("Nao foi possivel carregar os dados do casamento.");
  }

  // 4. Consultar o programa do casamento
  let events: {
    id: string;
    title: string;
    description: string | null;
    event_date: string;
    location: string | null;
  }[] = [];

  // 5. Consultar os locais da cerimonia e rececao
  let locations: {
    id: string;
    name: string;
    address: string;
    latitude: number | null;
    longitude: number | null;
    type: "ceremony" | "reception";
  }[] = [];

  // 6. Consultar o catalogo de presentes
  let gifts: {
    id: string;
    name: string;
    description: string | null;
    image_url: string | null;
    price: number | null;
    status: "available" | "reserved";
  }[] = [];

  if (wedding?.id) {
    const { data: weddingEvents, error: eventsError } = await supabaseAdmin
      .from("wedding_events")
      .select("id, title, description, event_date, location")
      .eq("wedding_id", wedding.id)
      .order("event_date", { ascending: true });

    if (eventsError) {
      console.error("Erro ao consultar programa do casamento:", eventsError);
      throw new Error("Nao foi possivel carregar o programa do casamento.");
    }

    events = weddingEvents ?? [];

    const { data: weddingLocations, error: locationsError } =
      await supabaseAdmin
        .from("wedding_locations")
        .select("id, name, address, latitude, longitude, type")
        .eq("wedding_id", wedding.id)
        .order("type", { ascending: true });

    if (locationsError) {
      console.error("Erro ao consultar locais do casamento:", locationsError);
      throw new Error("Nao foi possivel carregar os locais do casamento.");
    }

    locations = (weddingLocations ?? []).filter(
      (location) =>
        location.type === "ceremony" || location.type === "reception"
    ) as typeof locations;

    // Consultar os presentes associados ao casal
    const { data: weddingGifts, error: giftsError } = await supabaseAdmin
      .from("gifts")
      .select("id, name, description, image_url, price, status")
      .eq("couple_id", guest.couple_id)
      .order("name", { ascending: true });

    if (giftsError) {
      console.error("Erro ao consultar presentes:", giftsError);
      throw new Error("Nao foi possivel carregar os presentes.");
    }

    gifts = (weddingGifts ?? []).filter(
      (gift) => gift.status === "available" || gift.status === "reserved"
    ) as typeof gifts;
  }

  return (
    <InvitationExperience
      token={token}
      guest={{
        fullName: guest.full_name,
        allowedSeats: guest.allowed_seats,
      }}
      wedding={{
        partnerOne: wedding?.partner_one ?? "Os Noivos",
        partnerTwo: wedding?.partner_two ?? "",
        mainMessage: wedding?.main_message ?? null,
        bibleVerse: wedding?.bible_verse ?? null,
        bibleReference: wedding?.bible_reference ?? null,
        coverImage: wedding?.cover_image ?? null,
        musicUrl: wedding?.music_url ?? null,
      }}
      events={events}
      locations={locations}
      gifts={gifts}
    />
  );
}

function InvitationFallback() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7F2EC] p-6">
      <p className="text-sm tracking-wide text-[#424F3D]">
        A preparar o vosso convite...
      </p>
    </main>
  );
}

export default function Page({ params }: PageProps) {
  return (
    <Suspense fallback={<InvitationFallback />}>
      <InvitationContent params={params} />
    </Suspense>
  );
}
