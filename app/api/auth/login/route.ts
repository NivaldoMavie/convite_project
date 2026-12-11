
import { NextRequest, NextResponse } from "next/server";
import { createSession, verifyPassword } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const { password } = await request.json();

    if (!password || typeof password !== "string") {
      return NextResponse.json(
        { message: "Introduza a palavra-passe." },
        { status: 400 }
      );
    }

    const isValid = await verifyPassword(password);

    if (!isValid) {
      return NextResponse.json(
        { message: "Palavra-passe incorrecta." },
        { status: 401 }
      );
    }

    await createSession();

    return NextResponse.json({
      success: true,
      message: "Sessao iniciada com sucesso.",
    });
  } catch (error) {
    console.error("Erro no login:", error);

    return NextResponse.json(
      { message: "Nao foi possivel iniciar a sessao." },
      { status: 500 }
    );
  }
}
