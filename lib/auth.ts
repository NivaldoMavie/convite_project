
import "server-only";

import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const COOKIE_NAME = "convite_session";
const SESSION_DURATION = 60 * 60 * 24 * 7;

// Obtem a chave utilizada para assinar as sessoes
function getSessionSecret() {
  const secret = process.env.SESSION_SECRET;

  if (!secret) {
    throw new Error("SESSION_SECRET nao configurada.");
  }

  return new TextEncoder().encode(secret);
}

// Verifica a palavra-passe do casal
export async function verifyPassword(password: string): Promise<boolean> {
  const encodedHash = process.env.DASHBOARD_PASSWORD_HASH_BASE64;

  if (!encodedHash) {
    throw new Error("DASHBOARD_PASSWORD_HASH_BASE64 nao configurada.");
  }

  try {
    const passwordHash = Buffer.from(encodedHash, "base64").toString("utf8");

    if (!/^\$2[aby]\$\d{2}\$/.test(passwordHash) || passwordHash.length !== 60) {
      throw new Error("Hash da palavra-passe invalido.");
    }

    return await bcrypt.compare(password, passwordHash);
  } catch (error) {
    console.error("Erro ao verificar palavra-passe:", error);
    return false;
  }
}

// Cria uma sessao segura
export async function createSession() {
  const token = await new SignJWT({
    role: "couple",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject("couple")
    .setIssuedAt()
    .setIssuer("convite-project")
    .setAudience("couple-dashboard")
    .setExpirationTime("7d")
    .sign(getSessionSecret());

  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION,
  });
}

// Verifica se uma sessao continua valida
export async function verifySessionToken(token: string): Promise<boolean> {
  try {
    const { payload } = await jwtVerify(token, getSessionSecret(), {
      issuer: "convite-project",
      audience: "couple-dashboard",
    });

    return payload.sub === "couple" && payload.role === "couple";
  } catch {
    return false;
  }
}

// Consulta a sessao atual
export async function getSession(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) {
    return false;
  }

  return verifySessionToken(token);
}

// Termina a sessao
export async function deleteSession() {
  const cookieStore = await cookies();

  cookieStore.delete(COOKIE_NAME);
}
