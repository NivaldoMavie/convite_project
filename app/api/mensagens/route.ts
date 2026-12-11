
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

// Busca o convite e identifica o grupo de convidados.
async function getGuestFromToken(token: string) {
  const supabase = supabaseAdmin;

  const { data: invitation, error: invitationError } = await supabase
    .from("invitations")
    .select("id, guest_id, status")
    .eq("token", token)
    .maybeSingle();

  if (invitationError || !invitation || invitation.status === "cancelled") {
    return null;
  }

  const { data: guest, error: guestError } = await supabase
    .from("guests")
    .select("id, couple_id, full_name")
    .eq("id", invitation.guest_id)
    .maybeSingle();

  if (guestError || !guest) {
    return null;
  }

  return { supabase, guest };
}

// GET: apresenta apenas mensagens aprovadas.
export async function GET(request: NextRequest) {
  try {
    const token = request.nextUrl.searchParams.get("token");

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Token do convite nao informado." },
        { status: 400 }
      );
    }

    const result = await getGuestFromToken(token);

    if (!result) {
      return NextResponse.json(
        { success: false, message: "Convite invalido ou cancelado." },
        { status: 404 }
      );
    }

    const { supabase, guest } = result;

    const { data: messages, error } = await supabase
      .from("wedding_messages")
      .select("id, guest_name, content, created_at")
      .eq("couple_id", guest.couple_id)
      .eq("is_visible", true)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Erro ao carregar mensagens:", error);

      return NextResponse.json(
        { success: false, message: "Nao foi possivel carregar as mensagens." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      messages: messages ?? [],
    });
  } catch (error) {
    console.error("Erro na API de mensagens:", error);

    return NextResponse.json(
      { success: false, message: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}

// POST: recebe uma nova felicitacao.
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const token =
      typeof body.token === "string" ? body.token.trim() : "";

    const content =
      typeof body.content === "string" ? body.content.trim() : "";

    if (!token || !content) {
      return NextResponse.json(
        { success: false, message: "Preencha a mensagem." },
        { status: 400 }
      );
    }

    if (content.length > 500) {
      return NextResponse.json(
        {
          success: false,
          message: "A mensagem nao pode ultrapassar 500 caracteres.",
        },
        { status: 400 }
      );
    }

    const result = await getGuestFromToken(token);

    if (!result) {
      return NextResponse.json(
        { success: false, message: "Convite invalido ou cancelado." },
        { status: 404 }
      );
    }

    const { supabase, guest } = result;

    const { data: message, error } = await supabase
      .from("wedding_messages")
      .insert({
        couple_id: guest.couple_id,
        guest_name: guest.full_name,
        content,
        is_visible: false,
      })
      .select("id, guest_name, content, created_at")
      .single();

    if (error) {
      console.error("Erro ao guardar felicitacao:", error);

      return NextResponse.json(
        {
          success: false,
          message: "Nao foi possivel enviar a felicitacao.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Felicitacao enviada para aprovacao.",
      data: message,
    });
  } catch (error) {
    console.error("Erro ao enviar felicitacao:", error);

    return NextResponse.json(
      { success: false, message: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
