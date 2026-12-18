"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Gift,
  Mail,
  LockKeyhole,
  UserRound,
  Eye,
  EyeOff,
  Heart,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function RegisterPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const supabase = createClient();

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            name: name.trim(),
          },
          emailRedirectTo: `${window.location.origin}/login`,
        },
      });

      if (error) {
        throw error;
      }

      if (data.session) {
        router.replace("/dashboard");
        router.refresh();
        return;
      }

      setSuccess(
        "¡Tu cuenta fue creada! Revisá tu correo electrónico para confirmar tu dirección antes de iniciar sesión.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No pudimos crear tu cuenta. Intentá nuevamente.",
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

      <section className="auth-card register-card">
        <Link href="/" className="brand auth-brand">
          <span className="brand-icon">
            <Gift size={22} />
          </span>
          <span>
            advent<span className="brand-dot">.</span>
          </span>
        </Link>

        <div className="auth-heading">
          <span className="section-kicker">TODO EMPIEZA CON UNA IDEA</span>
          <h1>
            Creá algo
            <br />
            <em>inolvidable.</em>
          </h1>
          <p>Registrate y empezá a diseñar calendarios llenos de sorpresas.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="name">Tu nombre</label>
          <div className="auth-input-wrap">
            <UserRound size={17} />
            <input
              id="name"
              type="text"
              placeholder="¿Cómo te llamás?"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoComplete="name"
            />
          </div>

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
              placeholder="Mínimo 8 caracteres"
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="new-password"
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

          {success && (
            <p role="status" className="auth-message auth-success">
              {success}
            </p>
          )}

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? (
              "Creando cuenta..."
            ) : (
              <>
                Crear mi cuenta <ArrowRight size={17} />
              </>
            )}
          </button>
        </form>

        <div className="auth-switch">
          ¿Ya tenés una cuenta?
          <Link href="/login">Iniciar sesión</Link>
        </div>

        <div className="auth-decoration">
          <Heart size={16} />
          <span>Un espacio para crear momentos únicos.</span>
        </div>
      </section>

      <p className="auth-footer">ADVENT · CREADO PARA REGALAR MOMENTOS</p>
    </main>
  );
}
