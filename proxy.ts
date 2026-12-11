
import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken } from "@/lib/auth";

const COOKIE_NAME = "convite_session";

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Permite abrir a pagina de login
  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  // Verifica o cookie da sessao
  const token = request.cookies.get(COOKIE_NAME)?.value;

  if (!token) {
    return NextResponse.redirect(
      new URL("/admin/login", request.url)
    );
  }

  // Verifica se a sessao e valida
  const isValid = await verifySessionToken(token);

  if (!isValid) {
    const response = NextResponse.redirect(
      new URL("/admin/login", request.url)
    );

    response.cookies.delete(COOKIE_NAME);

    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
