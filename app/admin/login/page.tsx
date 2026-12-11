
"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Nao foi possivel entrar.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Erro de ligacao. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F7EDE4] px-5 py-12">

      {/* Elementos decorativos */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-[#C8B1D6]/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-24 h-96 w-96 rounded-full bg-[#E8B4A3]/40 blur-3xl" />

      <div className="relative z-10 w-full max-w-md">

        {/* Identidade */}
        <div className="mb-9 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#5B2D4A] text-3xl text-white shadow-lg shadow-[#5B2D4A]/20">
            ♡
          </div>

          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-[#9A7189]">
            Área reservada
          </p>

          <h1 className="font-serif text-4xl text-[#5B2D4A]">
            Bem-vindos
          </h1>

          <p className="mt-3 text-sm text-[#78646D]">
            Entrem para gerir todos os detalhes do vosso casamento.
          </p>
        </div>

        {/* Cartao de login */}
        <div className="rounded-3xl border border-white/80 bg-white/85 p-7 shadow-xl shadow-[#5B2D4A]/10 backdrop-blur-xl sm:p-9">

          <div className="mb-7">
            <h2 className="text-xl font-semibold text-[#5B2D4A]">
              Aceder ao painel
            </h2>

            <p className="mt-1 text-sm text-[#8B7880]">
              Introduzam a vossa palavra-passe privada.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-[#5B2D4A]"
              >
                Palavra-passe
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Introduza a palavra-passe"
                  required
                  autoComplete="current-password"
                  className="h-12 w-full rounded-xl border border-[#E8DCE3] bg-[#FCF9F7] px-4 pr-14 text-sm text-[#5B2D4A] outline-none transition placeholder:text-[#B5A4AC] focus:border-[#5B2D4A] focus:ring-4 focus:ring-[#5B2D4A]/10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center px-4 text-xs font-medium text-[#8B7180] transition hover:text-[#5B2D4A]"
                >
                  {showPassword ? "Ocultar" : "Mostrar"}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !password.trim()}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#5B2D4A] px-5 text-sm font-semibold text-white shadow-lg shadow-[#5B2D4A]/20 transition duration-300 hover:-translate-y-0.5 hover:bg-[#482139] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  A verificar...
                </>
              ) : (
                "Entrar no dashboard"
              )}
            </button>

          </form>

          <div className="mt-7 border-t border-[#F0E5EB] pt-5 text-center">
            <p className="text-xs text-[#A18D97]">
              Acesso exclusivo aos noivos.
            </p>
          </div>
        </div>

        <p className="mt-8 text-center text-xs text-[#A18D97]">
          Feito com amor ♡
        </p>

      </div>
    </main>
  );
}
