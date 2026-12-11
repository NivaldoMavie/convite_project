
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function GET() {
  try {
    // Verifica se o casal tem uma sessao ativa
    const isAuthenticated = await getSession();

    if (!isAuthenticated) {
      return NextResponse.json(
        { message: "Acesso nao autorizado." },
        { status: 401 }
      );
    }

    // Obtem o casal associado ao casamento
    const { data: wedding, error: weddingError } = await supabaseAdmin
      .from("weddings")
      .select("couple_id")
      .limit(1)
      .maybeSingle();

    if (weddingError) {
      throw weddingError;
    }

    if (!wedding) {
      return NextResponse.json(
        { message: "Casamento nao encontrado." },
        { status: 404 }
      );
    }

    const coupleId = wedding.couple_id;

    // Consulta as estatisticas em paralelo
    const [
      guests,
      confirmedGuests,
      pendingGuests,
      declinedGuests,
      gifts,
      reservedGifts,
      messages,
      pendingMessages,
    ] = await Promise.all([
      supabaseAdmin
        .from("guests")
        .select("id", { count: "exact", head: true })
        .eq("couple_id", coupleId),

      supabaseAdmin
        .from("guests")
        .select("id", { count: "exact", head: true })
        .eq("couple_id", coupleId)
        .eq("status", "confirmed"),

      supabaseAdmin
        .from("guests")
        .select("id", { count: "exact", head: true })
        .eq("couple_id", coupleId)
        .eq("status", "pending"),

      supabaseAdmin
        .from("guests")
        .select("id", { count: "exact", head: true })
        .eq("couple_id", coupleId)
        .eq("status", "declined"),

      supabaseAdmin
        .from("gifts")
        .select("id", { count: "exact", head: true })
        .eq("couple_id", coupleId),

      supabaseAdmin
        .from("gifts")
        .select("id", { count: "exact", head: true })
        .eq("couple_id", coupleId)
        .eq("status", "reserved"),

      supabaseAdmin
        .from("wedding_messages")
        .select("id", { count: "exact", head: true })
        .eq("couple_id", coupleId),

      supabaseAdmin
        .from("wedding_messages")
        .select("id", { count: "exact", head: true })
        .eq("couple_id", coupleId)
        .eq("is_visible", false),
    ]);

    const results = [
      guests,
      confirmedGuests,
      pendingGuests,
      declinedGuests,
      gifts,
      reservedGifts,
      messages,
      pendingMessages,
    ];

    const failedQuery = results.find((result) => result.error);

    if (failedQuery?.error) {
      throw failedQuery.error;
    }

    return NextResponse.json({
      success: true,
      stats: {
        totalGuests: guests.count ?? 0,
        confirmedGuests: confirmedGuests.count ?? 0,
        pendingGuests: pendingGuests.count ?? 0,
        declinedGuests: declinedGuests.count ?? 0,
        totalGifts: gifts.count ?? 0,
        reservedGifts: reservedGifts.count ?? 0,
        totalMessages: messages.count ?? 0,
        pendingMessages: pendingMessages.count ?? 0,
      },
    });
  } catch (error) {
    console.error("Erro ao carregar estatisticas:", error);

    return NextResponse.json(
      { message: "Nao foi possivel carregar as estatisticas." },
      { status: 500 }
    );
  }
}
