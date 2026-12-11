
import { NextResponse } from "next/server";
import { deleteSession } from "@/lib/auth";

export async function POST() {
  try {
    await deleteSession();

    return NextResponse.json({
      success: true,
      message: "Sessao terminada com sucesso.",
    });
  } catch (error) {
    console.error("Erro no logout:", error);

    return NextResponse.json(
      { message: "Nao foi possivel terminar a sessao." },
      { status: 500 }
    );
  }
}
