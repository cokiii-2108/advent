"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Gift,
  Sparkles,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function CreateCalendarPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [theme, setTheme] = useState("christmas");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleCreateCalendar(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("El calendario necesita un nombre.");
      return;
    }

    setLoading(true);

    const supabase = createClient();

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        router.push("/login");
        return;
      }

      // 1. Crear el calendario.
      const { data: calendar, error: calendarError } = await supabase
        .from("calendars")
        .insert({
          owner_id: user.id,
          title: title.trim(),
          description: description.trim() || null,
          status: "draft",
          starts_at: startsAt
            ? new Date(`${startsAt}T00:00:00`).toISOString()
            : null,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          theme: {
            preset: theme,
          },
        })
        .select("id")
        .single();

      if (calendarError) {
        throw calendarError;
      }

      // 2. Generar automáticamente las casillas del 1 al 24.
      const days = Array.from({ length: 24 }, (_, index) => ({
        calendar_id: calendar.id,
        day_number: index + 1,
      }));

      const { error: daysError } = await supabase
        .from("calendar_days")
        .insert(days);

      // 3. Si falla la generación, intentar eliminar el calendario
      // para no dejar una creación incompleta.
      if (daysError) {
        console.error("Error al crear las casillas:", daysError);

        const { error: cleanupError } = await supabase
          .from("calendars")
          .delete()
          .eq("id", calendar.id)
          .eq("owner_id", user.id);

        if (cleanupError) {
          console.error(
            "No se pudo revertir el calendario incompleto:",
            cleanupError,
          );
        }

        throw new Error(
          "El calendario se creó, pero no se pudieron generar sus 24 casillas. Revisá Supabase antes de volver a intentarlo.",
        );
      }

      // 4. Redirigir a la página de gestión.
      router.push(`/dashboard/calendars/${calendar.id}`);
      router.refresh();
    } catch (err) {
      console.error("Error al crear calendario:", err);

      setError(
        err instanceof Error
          ? err.message
          : "No se pudo crear el calendario. Intentá nuevamente.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="create-page">
      <header className="create-header">
        <Link href="/dashboard" className="create-back">
          <ArrowLeft size={18} />
          Volver al dashboard
        </Link>

        <div className="create-brand">
          <Gift size={21} />
          <span>ADVENT</span>
        </div>
      </header>

      <section className="create-content">
        <div className="create-heading">
          <span className="create-eyebrow">
            <Sparkles size={15} />
            UN NUEVO COMIENZO
          </span>

          <h1>Creá tu calendario.</h1>

          <p>
            Cada día puede guardar una sorpresa, un recuerdo o un momento
            especial. Empecemos a crear el tuyo.
          </p>
        </div>

        <form onSubmit={handleCreateCalendar} className="create-form">
          <div className="create-field">
            <label htmlFor="calendar-title">Nombre del calendario</label>
            <input
              id="calendar-title"
              type="text"
              placeholder="Ej. Nuestra Navidad juntos"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={80}
              required
            />
          </div>

          <div className="create-field">
            <label htmlFor="calendar-description">
              Descripción <span>(opcional)</span>
            </label>
            <textarea
              id="calendar-description"
              placeholder="Contá brevemente qué van a encontrar..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              maxLength={500}
            />
          </div>

          <div className="create-field">
            <label htmlFor="calendar-date">
              Fecha de inicio <span>(opcional)</span>
            </label>

            <div className="create-date-wrapper">
              <CalendarDays size={18} />
              <input
                id="calendar-date"
                type="date"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
              />
            </div>

            <small>
              Podrás configurar cuándo se abre cada casilla más adelante.
            </small>
          </div>

          <div className="create-field">
            <label>Elegí una temática inicial</label>

            <div className="theme-options">
              <button
                type="button"
                className={`theme-option theme-christmas ${
                  theme === "christmas" ? "selected" : ""
                }`}
                onClick={() => setTheme("christmas")}
              >
                <span className="theme-preview">✦</span>
                <span>Navidad clásica</span>
                <small>Verde, bordó y dorado</small>
              </button>

              <button
                type="button"
                className={`theme-option theme-romantic ${
                  theme === "romantic" ? "selected" : ""
                }`}
                onClick={() => setTheme("romantic")}
              >
                <span className="theme-preview">♡</span>
                <span>Romántica</span>
                <small>Rosa, crema y delicadeza</small>
              </button>

              <button
                type="button"
                className={`theme-option theme-minimal ${
                  theme === "minimal" ? "selected" : ""
                }`}
                onClick={() => setTheme("minimal")}
              >
                <span className="theme-preview">✧</span>
                <span>Minimalista</span>
                <small>Simple y elegante</small>
              </button>
            </div>
          </div>

          {error && (
            <div className="create-error" role="alert">
              {error}
            </div>
          )}

          <button type="submit" className="create-submit" disabled={loading}>
            {loading ? "Creando calendario..." : "Crear mi calendario"}
            {!loading && <ArrowRight size={18} />}
          </button>

          <p className="create-note">
            Tu calendario se guardará como borrador con 24 casillas preparadas.
            Podrás editarlo antes de compartirlo.
          </p>
        </form>
      </section>
    </main>
  );
}
