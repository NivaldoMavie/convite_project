
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

// Consulta os dados do convite e uma resposta anterior
export async function GET(request: NextRequest) {
  try {
    const token = request.nextUrl.searchParams.get("token")?.trim();

    if (!token || token.length > 100) {
      return NextResponse.json(
        { message: "Token do convite invalido." },
        { status: 400 }
      );
    }

    // Procura o convite
    const { data: invitation, error: invitationError } =
      await supabaseAdmin
        .from("invitations")
        .select("id, guest_id, status")
        .eq("token", token)
        .maybeSingle();

    if (invitationError) throw invitationError;

    if (!invitation) {
      return NextResponse.json(
        { message: "Convite nao encontrado." },
        { status: 404 }
      );
    }

    if (invitation.status === "cancelled") {
      return NextResponse.json(
        { message: "Este convite foi cancelado." },
        { status: 403 }
      );
    }

    if (invitation.status === "used") {
      return NextResponse.json(
        { message: "Este convite ja foi utilizado." },
        { status: 403 }
      );
    }

    // Procura os dados do grupo
    const { data: guest, error: guestError } = await supabaseAdmin
      .from("guests")
      .select("id, full_name, allowed_seats, status")
      .eq("id", invitation.guest_id)
      .maybeSingle();

    if (guestError) throw guestError;

    if (!guest) {
      return NextResponse.json(
        { message: "Grupo de convidados nao encontrado." },
        { status: 404 }
      );
    }

    // Verifica se ja existe uma resposta
    const { data: rsvp, error: rsvpError } = await supabaseAdmin
      .from("rsvps")
      .select("id, status, seats_confirmed, attendees, message, created_at")
      .eq("guest_id", guest.id)
      .maybeSingle();

    if (rsvpError) throw rsvpError;

    return NextResponse.json({
      success: true,
      invitation: {
        status: invitation.status,
      },
      guest: {
        id: guest.id,
        full_name: guest.full_name,
        allowed_seats: guest.allowed_seats,
        status: guest.status,
      },
      rsvp,
    });
  } catch (error) {
    console.error("Erro ao consultar convite:", error);

    return NextResponse.json(
      { message: "Nao foi possivel consultar o convite." },
      { status: 500 }
    );
  }
}

// Regista ou atualiza a confirmacao de presenca
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const token =
      typeof body.token === "string" ? body.token.trim() : "";

    const status = body.status;
    const attendees = body.attendees;
    const message =
      typeof body.message === "string" ? body.message.trim() : "";

    if (!token || token.length > 100) {
      return NextResponse.json(
        { message: "Convite invalido." },
        { status: 400 }
      );
    }

    if (status !== "confirmed" && status !== "declined") {
      return NextResponse.json(
        { message: "Estado da confirmacao invalido." },
        { status: 400 }
      );
    }

    if (message.length > 500) {
      return NextResponse.json(
        { message: "A mensagem nao pode ultrapassar 500 caracteres." },
        { status: 400 }
      );
    }

    // Procura o convite pelo token
    const { data: invitation, error: invitationError } =
      await supabaseAdmin
        .from("invitations")
        .select("id, guest_id, status")
        .eq("token", token)
        .maybeSingle();

    if (invitationError) throw invitationError;

    if (!invitation) {
      return NextResponse.json(
        { message: "Convite nao encontrado." },
        { status: 404 }
      );
    }

    if (invitation.status === "cancelled") {
      return NextResponse.json(
        { message: "Este convite foi cancelado." },
        { status: 403 }
      );
    }

    if (invitation.status === "used") {
      return NextResponse.json(
        { message: "Este convite ja foi utilizado." },
        { status: 403 }
      );
    }

    // Confirma os dados do grupo
    const { data: guest, error: guestError } = await supabaseAdmin
      .from("guests")
      .select("id, allowed_seats")
      .eq("id", invitation.guest_id)
      .maybeSingle();

    if (guestError) throw guestError;

    if (!guest) {
      return NextResponse.json(
        { message: "Grupo de convidados nao encontrado." },
        { status: 404 }
      );
    }

    let cleanAttendees: string[] = [];
    let seatsConfirmed = 0;

    if (status === "confirmed") {
      if (!Array.isArray(attendees)) {
        return NextResponse.json(
          { message: "Informe os nomes das pessoas presentes." },
          { status: 400 }
        );
      }

      cleanAttendees = attendees.map((name: unknown) =>
        typeof name === "string" ? name.trim() : ""
      );

      if (
        cleanAttendees.length === 0 ||
        cleanAttendees.some((name) => !name || name.length > 120)
      ) {
        return NextResponse.json(
          { message: "Informe nomes validos para todos os participantes." },
          { status: 400 }
        );
      }

      if (cleanAttendees.length > guest.allowed_seats) {
        return NextResponse.json(
          {
            message: `Este convite permite apenas ${guest.allowed_seats} lugar(es).`,
          },
          { status: 400 }
        );
      }

      // Impede nomes repetidos no mesmo grupo
      const normalizedNames = cleanAttendees.map((name) =>
        name.toLocaleLowerCase()
      );

      if (new Set(normalizedNames).size !== normalizedNames.length) {
        return NextResponse.json(
          { message: "Existem nomes repetidos na lista." },
          { status: 400 }
        );
      }

      seatsConfirmed = cleanAttendees.length;
    }

    // Guarda ou atualiza a resposta do grupo
    const { data: rsvp, error: rsvpError } = await supabaseAdmin
      .from("rsvps")
      .upsert(
        {
          guest_id: guest.id,
          status,
          seats_confirmed: seatsConfirmed,
          attendees: cleanAttendees,
          message: message || null,
        },
        { onConflict: "guest_id" }
      )
      .select()
      .single();

    if (rsvpError) throw rsvpError;

    // Mantem o estado do grupo sincronizado
    const { error: updateGuestError } = await supabaseAdmin
      .from("guests")
      .update({ status })
      .eq("id", guest.id);

    if (updateGuestError) throw updateGuestError;

    return NextResponse.json({
      success: true,
      message: "Confirmacao registada com sucesso.",
      rsvp,
    });
  } catch (error) {
    console.error("Erro ao registar confirmacao:", error);

    return NextResponse.json(
      { message: "Nao foi possivel registar a confirmacao." },
      { status: 500 }
    );
  }
}
