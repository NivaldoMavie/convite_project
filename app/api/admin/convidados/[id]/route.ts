
import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  try {
    // Verifica a sessao do casal
    const authenticated = await getSession();

    if (!authenticated) {
      return NextResponse.json(
        { message: "Acesso nao autorizado." },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const body = await request.json();

    const fullName =
      typeof body.full_name === "string"
        ? body.full_name.trim()
        : "";

    const whatsapp =
      typeof body.whatsapp === "string"
        ? body.whatsapp.trim()
        : "";

    const allowedSeats = Number(body.allowed_seats);

    if (!fullName || fullName.length > 120) {
      return NextResponse.json(
        { message: "Introduza um nome valido." },
        { status: 400 }
      );
    }

    if (!whatsapp || whatsapp.length > 30) {
      return NextResponse.json(
        { message: "Introduza um WhatsApp valido." },
        { status: 400 }
      );
    }

    if (
      !Number.isInteger(allowedSeats) ||
      allowedSeats < 1 ||
      allowedSeats > 100
    ) {
      return NextResponse.json(
        { message: "Os lugares devem estar entre 1 e 100." },
        { status: 400 }
      );
    }

    // Identifica o casal associado ao casamento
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

    // Verifica se o convidado pertence ao casal
    const { data: guest, error: guestError } = await supabaseAdmin
      .from("guests")
      .select("id, allowed_seats")
      .eq("id", id)
      .eq("couple_id", wedding.couple_id)
      .maybeSingle();

    if (guestError) throw guestError;

    if (!guest) {
      return NextResponse.json(
        { message: "Convidado nao encontrado." },
        { status: 404 }
      );
    }

    // Verifica se os novos lugares respeitam os membros ja registados
    const { count: memberCount, error: memberError } =
      await supabaseAdmin
        .from("guest_members")
        .select("id", { count: "exact", head: true })
        .eq("guest_id", id);

    if (memberError) throw memberError;

    if (allowedSeats < (memberCount ?? 0)) {
      return NextResponse.json(
        {
          message:
            "Os lugares nao podem ser inferiores ao numero de membros ja registados.",
        },
        { status: 400 }
      );
    }

    // Atualiza os dados do convidado
    const { data: updatedGuest, error: updateError } =
      await supabaseAdmin
        .from("guests")
        .update({
          full_name: fullName,
          whatsapp,
          allowed_seats: allowedSeats,
        })
        .eq("id", id)
        .eq("couple_id", wedding.couple_id)
        .select()
        .single();

    if (updateError) throw updateError;

    // Atualiza o nome do responsavel no grupo
    const { error: memberUpdateError } = await supabaseAdmin
      .from("guest_members")
      .update({ full_name: fullName })
      .eq("guest_id", id)
      .eq("is_primary", true);

    if (memberUpdateError) throw memberUpdateError;

    return NextResponse.json({
      success: true,
      message: "Convidado atualizado com sucesso.",
      guest: updatedGuest,
    });
  } catch (error) {
    console.error("Erro ao atualizar convidado:", error);

    return NextResponse.json(
      { message: "Nao foi possivel atualizar o convidado." },
      { status: 500 }
    );
  }
}

// Cancela ou reativa um convite
export async function POST(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const authenticated = await getSession();

    if (!authenticated) {
      return NextResponse.json(
        { message: "Acesso nao autorizado." },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const body = await request.json();

    const status = body.status;

    if (status !== "active" && status !== "cancelled") {
      return NextResponse.json(
        { message: "Estado do convite invalido." },
        { status: 400 }
      );
    }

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

    const { data: guest, error: guestError } = await supabaseAdmin
      .from("guests")
      .select("id")
      .eq("id", id)
      .eq("couple_id", wedding.couple_id)
      .maybeSingle();

    if (guestError) throw guestError;

    if (!guest) {
      return NextResponse.json(
        { message: "Convidado nao encontrado." },
        { status: 404 }
      );
    }

    const { data: invitation, error: invitationError } =
      await supabaseAdmin
        .from("invitations")
        .update({ status })
        .eq("guest_id", id)
        .select()
        .single();

    if (invitationError) throw invitationError;

    return NextResponse.json({
      success: true,
      message:
        status === "active"
          ? "Convite reativado com sucesso."
          : "Convite cancelado com sucesso.",
      invitation,
    });
  } catch (error) {
    console.error("Erro ao alterar convite:", error);

    return NextResponse.json(
      { message: "Nao foi possivel alterar o convite." },
      { status: 500 }
    );
  }
}
