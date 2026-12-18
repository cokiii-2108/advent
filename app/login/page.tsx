"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Gift,
  LockKeyhole,
  Mail,
  Eye,
  EyeOff,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        throw error;
      }

      router.replace("/dashboard");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No pudimos iniciar sesión. Revisá tus datos e intentá nuevamente.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <Link href="/" className="auth-back">
        <ArrowLeft size={16} /> Volver al inicio
      </Link>

      <section className="auth-card">
        <Link href="/" className="brand auth-brand">
          <span className="brand-icon">
            <Gift size={22} />
          </span>
          <span>
            advent<span className="brand-dot">.</span>
          </span>
        </Link>

        <div className="auth-heading">
          <span className="section-kicker">QUÉ LINDO TENERTE DE VUELTA</span>
          <h1>
            Bienvenido
            <br />
            <em>nuevamente.</em>
          </h1>
          <p>Ingresá a tu cuenta y seguí creando momentos especiales.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="email">Correo electrónico</label>
          <div className="auth-input-wrap">
            <Mail size={17} />
            <input
              id="email"
              type="email"
              placeholder="tu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <label htmlFor="password">Contraseña</label>
          <div className="auth-input-wrap">
            <LockKeyhole size={17} />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Tu contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={
                showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
              }
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>

          {error && (
            <p role="alert" className="auth-message auth-error">
              {error}
            </p>
          )}

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? (
              "Ingresando..."
            ) : (
              <>
                Iniciar sesión <ArrowRight size={17} />
              </>
            )}
          </button>
        </form>

        <div className="auth-switch">
          ¿Todavía no tenés una cuenta?
          <Link href="/register">Crear una cuenta</Link>
        </div>

        <div className="auth-decoration">
          <Gift size={17} />
          <span>Cada detalle merece un lugar especial.</span>
        </div>
      </section>

      <p className="auth-footer">ADVENT · CREADO PARA REGALAR MOMENTOS</p>
    </main>
  );
}
