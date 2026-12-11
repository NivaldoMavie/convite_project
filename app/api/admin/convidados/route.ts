
import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { getSession } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";

// Lista os convidados e os respetivos convites
export async function GET() {
  try {
    const authenticated = await getSession();

    if (!authenticated) {
      return NextResponse.json(
        { message: "Acesso nao autorizado." },
        { status: 401 }
      );
    }

    const { data: guests, error: guestsError } = await supabaseAdmin
      .from("guests")
      .select("*")
      .order("created_at", { ascending: false });

    if (guestsError) throw guestsError;

    if (!guests || guests.length === 0) {
      return NextResponse.json({ success: true, guests: [] });
    }

    const guestIds = guests.map((guest) => guest.id);

    const { data: invitations, error: invitationsError } =
      await supabaseAdmin
        .from("invitations")
        .select("*")
        .in("guest_id", guestIds);

    if (invitationsError) throw invitationsError;

    const result = guests.map((guest) => ({
      ...guest,
      invitation:
        invitations?.find(
          (invitation) => invitation.guest_id === guest.id
        ) ?? null,
    }));

    return NextResponse.json({
      success: true,
      guests: result,
    });
  } catch (error) {
    console.error("Erro ao listar convidados:", error);

    return NextResponse.json(
      { message: "Nao foi possivel carregar os convidados." },
      { status: 500 }
    );
  }
}

// Regista um grupo e gera o seu convite
export async function POST(request: NextRequest) {
  try {
    const authenticated = await getSession();

    if (!authenticated) {
      return NextResponse.json(
        { message: "Acesso nao autorizado." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const fullName =
      typeof body.full_name === "string" ? body.full_name.trim() : "";

    const whatsapp =
      typeof body.whatsapp === "string" ? body.whatsapp.trim() : "";

    const allowedSeats = Number(body.allowed_seats);

    if (!fullName || fullName.length > 120) {
      return NextResponse.json(
        { message: "Introduza um nome valido." },
        { status: 400 }
      );
    }

    if (!whatsapp || whatsapp.length > 30) {
      return NextResponse.json(
        { message: "Introduza um numero de WhatsApp valido." },
        { status: 400 }
      );
    }

    if (
      !Number.isInteger(allowedSeats) ||
      allowedSeats < 1 ||
      allowedSeats > 100
    ) {
      return NextResponse.json(
        { message: "O numero de lugares deve estar entre 1 e 100." },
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

    // Cria o grupo de convidados
    const { data: guest, error: guestError } = await supabaseAdmin
      .from("guests")
      .insert({
        couple_id: wedding.couple_id,
        full_name: fullName,
        whatsapp,
        allowed_seats: allowedSeats,
        status: "pending",
      })
      .select()
      .single();

    if (guestError) throw guestError;

    // Regista o responsavel como primeiro membro do grupo
    const { error: memberError } = await supabaseAdmin
      .from("guest_members")
      .insert({
        guest_id: guest.id,
        full_name: fullName,
        is_primary: true,
      });

    if (memberError) {
      await supabaseAdmin.from("guests").delete().eq("id", guest.id);
      throw memberError;
    }

    // Gera identificadores unicos para o convite
    const token = randomBytes(24).toString("hex");
    const manualCode = randomBytes(4).toString("hex").toUpperCase();

    const { data: invitation, error: invitationError } =
      await supabaseAdmin
        .from("invitations")
        .insert({
          guest_id: guest.id,
          token,
          manual_code: manualCode,
          status: "active",
        })
        .select()
        .single();

    if (invitationError) {
      await supabaseAdmin.from("guests").delete().eq("id", guest.id);
      throw invitationError;
    }

    const invitationUrl = `${request.nextUrl.origin}/convite/${token}`;

    return NextResponse.json(
      {
        success: true,
        message: "Convidado registado com sucesso.",
        guest,
        invitation,
        invitationUrl,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Erro ao registar convidado:", error);

    return NextResponse.json(
      { message: "Nao foi possivel registar o convidado." },
      { status: 500 }
    );
  }
}
