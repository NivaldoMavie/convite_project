
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function GET() {
  try {
    // Verifica a sessao do casal
    const authenticated = await getSession();

    if (!authenticated) {
      return NextResponse.json(
        { message: "Acesso nao autorizado." },
        { status: 401 }
      );
    }

    // Identifica o casamento
    const { data: wedding, error: weddingError } = await supabaseAdmin
      .from("weddings")
      .select("couple_id")
      .limit(1)
      .maybeSingle();

    if (weddingError) throw weddingError;

    if (!wedding) {
      return NextResponse.json(
        { message: "Casamento nao encontrado." },
        { status: 404 }
      );
    }

    // Carrega os grupos de convidados
    const { data: guests, error: guestsError } = await supabaseAdmin
      .from("guests")
      .select("id, full_name, whatsapp, allowed_seats, status, created_at")
      .eq("couple_id", wedding.couple_id)
      .order("created_at", { ascending: false });

    if (guestsError) throw guestsError;

    if (!guests || guests.length === 0) {
      return NextResponse.json({
        success: true,
        stats: {
          total: 0,
          confirmed: 0,
          pending: 0,
          declined: 0,
          confirmedSeats: 0,
        },
        confirmations: [],
      });
    }

    const guestIds = guests.map((guest) => guest.id);

    // Carrega as respostas
    const { data: rsvps, error: rsvpsError } = await supabaseAdmin
      .from("rsvps")
      .select("*")
      .in("guest_id", guestIds);

    if (rsvpsError) throw rsvpsError;

    const confirmations = guests.map((guest) => {
      const rsvp =
        rsvps?.find((item) => item.guest_id === guest.id) ?? null;

      return {
        guest,
        rsvp,
      };
    });

    const stats = {
      total: guests.length,
      confirmed: guests.filter((guest) => guest.status === "confirmed").length,
      pending: guests.filter((guest) => guest.status === "pending").length,
      declined: guests.filter((guest) => guest.status === "declined").length,
      confirmedSeats: (rsvps ?? [])
        .filter((rsvp) => rsvp.status === "confirmed")
        .reduce((total, rsvp) => total + rsvp.seats_confirmed, 0),
    };

    return NextResponse.json({
      success: true,
      stats,
      confirmations,
    });
  } catch (error) {
    console.error("Erro ao carregar confirmacoes:", error);

    return NextResponse.json(
      { message: "Nao foi possivel carregar as confirmacoes." },
      { status: 500 }
    );
  }
}
