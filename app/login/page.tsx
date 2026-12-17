"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Gift,
  LockKeyhole,
  Mail,
  Eye,
  EyeOff,
} from "lucide-react";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    alert("La conexión con Supabase estará disponible en la siguiente etapa.");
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

          <button type="submit" className="auth-submit">
            Iniciar sesión <ArrowRight size={17} />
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
