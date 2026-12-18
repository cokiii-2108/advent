import { Suspense } from "react";
import Link from "next/link";
import { io, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Gift,
  LayoutGrid,
  LockKeyhole,
  Save,
  Sparkles,
  Image as ImageIcon,
  Video,
  Link2,
  FileText,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
};

type CalendarDay = {
  id: string;
  day_number: number;
  title: string | null;
  content_type: string | null;
  is_published: boolean;
  unlock_at: string | null;
};

async function updateCalendar(formData: FormData) {
  "use server";

  const id = String(formData.get("id") || "");
  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const startsAt = String(formData.get("starts_at") || "");

  if (!id || !title) {
    redirect(
      `/dashboard/calendars/${id}?error=${encodeURIComponent(
        "Completá el nombre del calendario.",
      )}`,
    );
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const { error } = await supabase
    .from("calendars")
    .update({
      title,
      description: description || null,
      starts_at: startsAt
        ? new Date(`${startsAt}T00:00:00`).toISOString()
        : null,
    })
    .eq("id", id)
    .eq("owner_id", user.id);

  if (error) {
    console.error("Error al actualizar calendario:", error);

    redirect(
      `/dashboard/calendars/${id}?error=${encodeURIComponent(
        "No se pudieron guardar los cambios.",
      )}`,
    );
  }

  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/calendars/${id}`);

  redirect(`/dashboard/calendars/${id}?saved=1`);
}

function LoadingPage() {
  return (
    <main className="manage-page">
      <div className="manage-loading">Preparando tu calendario...</div>
    </main>
  );
}

function getContentLabel(type: string | null) {
  switch (type) {
    case "text":
      return "Texto";
    case "image":
      return "Imagen";
    case "video":
      return "Video";
    case "link":
      return "Enlace";
    case "mixed":
      return "Contenido mixto";
    default:
      return "Sin contenido";
  }
}

function getContentIcon(type: string | null) {
  switch (type) {
    case "image":
      return <ImageIcon size={15} />;
    case "video":
      return <Video size={15} />;
    case "link":
      return <Link2 size={15} />;
    case "text":
      return <FileText size={15} />;
    default:
      return <Gift size={15} />;
  }
}

async function CalendarContent({ params, searchParams }: PageProps) {
  await io();

  const { id } = await params;
  const query = await searchParams;

  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const { data: calendar, error } = await supabase
    .from("calendars")
    .select("id, title, description, status, starts_at, timezone, created_at")
    .eq("id", id)
    .eq("owner_id", user.id)
    .single();

  if (error || !calendar) {
    redirect("/dashboard");
  }

  const { data: days, error: daysError } = await supabase
    .from("calendar_days")
    .select("id, day_number, title, content_type, is_published, unlock_at")
    .eq("calendar_id", id)
    .order("day_number", { ascending: true });

  if (daysError) {
    console.error("Error al consultar las casillas:", daysError);
  }

  const calendarDays = (days ?? []) as CalendarDay[];

  const formattedDate = calendar.starts_at
    ? calendar.starts_at.slice(0, 10)
    : "";

  const statusLabel =
    calendar.status === "published"
      ? "Publicado"
      : calendar.status === "archived"
        ? "Archivado"
        : "Borrador";

  const publishedCount = calendarDays.filter((day) => day.is_published).length;

  return (
    <main className="manage-page">
      <header className="manage-header">
        <Link href="/dashboard" className="manage-back">
          <ArrowLeft size={18} />
          Volver al dashboard
        </Link>

        <div className="manage-brand">
          <Gift size={21} />
          <span>ADVENT</span>
        </div>
      </header>

      <section className="manage-content">
        <div className="manage-intro">
          <span className="manage-eyebrow">
            <Sparkles size={15} />
            PANEL DE GESTIÓN
          </span>

          <h1>{calendar.title}</h1>

          <p>
            Este es el espacio desde donde vas a organizar y personalizar todas
            las sorpresas de tu calendario.
          </p>
        </div>

        {query.saved === "1" && (
          <div className="manage-success">
            <CheckCircle2 size={18} />
            Los cambios se guardaron correctamente.
          </div>
        )}

        {query.error && <div className="manage-error">{query.error}</div>}

        <div className="manage-stats">
          <div className="manage-stat">
            <span className="manage-stat-icon">
              <LayoutGrid size={19} />
            </span>
            <div>
              <strong>{calendarDays.length}</strong>
              <span>Casillas creadas</span>
            </div>
          </div>

          <div className="manage-stat">
            <span className="manage-stat-icon">
              <Sparkles size={19} />
            </span>
            <div>
              <strong>{statusLabel}</strong>
              <span>Estado actual</span>
            </div>
          </div>

          <div className="manage-stat">
            <span className="manage-stat-icon">
              <CalendarDays size={19} />
            </span>
            <div>
              <strong>{formattedDate || "Sin definir"}</strong>
              <span>Fecha de inicio</span>
            </div>
          </div>
        </div>

        <section className="manage-panel">
          <div className="manage-panel-heading">
            <div>
              <span className="manage-section-label">CONFIGURACIÓN</span>
              <h2>Información general</h2>
            </div>
            <Gift size={23} />
          </div>

          <form action={updateCalendar} className="manage-form">
            <input type="hidden" name="id" value={calendar.id} />

            <div className="manage-field">
              <label htmlFor="manage-title">Nombre del calendario</label>
              <input
                id="manage-title"
                name="title"
                type="text"
                defaultValue={calendar.title}
                maxLength={80}
                required
              />
            </div>

            <div className="manage-field">
              <label htmlFor="manage-description">Descripción</label>
              <textarea
                id="manage-description"
                name="description"
                defaultValue={calendar.description ?? ""}
                placeholder="Contá de qué trata tu calendario..."
                rows={4}
                maxLength={500}
              />
            </div>

            <div className="manage-field">
              <label htmlFor="manage-date">Fecha de inicio</label>
              <div className="manage-date-wrapper">
                <CalendarDays size={18} />
                <input
                  id="manage-date"
                  name="starts_at"
                  type="date"
                  defaultValue={formattedDate}
                />
              </div>
            </div>

            <button type="submit" className="manage-save">
              <Save size={17} />
              Guardar cambios
            </button>
          </form>
        </section>

        <section className="manage-days-section">
          <div className="manage-days-heading">
            <div>
              <span className="manage-section-label">TU CALENDARIO</span>
              <h2>Las sorpresas</h2>
              <p>
                Cada puerta representa una sorpresa. Seleccioná una casilla para
                acceder a su editor.
              </p>
            </div>

            <div className="manage-days-counter">
              <Gift size={18} />
              <span>{calendarDays.length} / 31</span>
            </div>
          </div>

          <div className="manage-days-progress">
            <div
              className="manage-days-progress-fill"
              style={{
                width: `${Math.min((calendarDays.length / 31) * 100, 100)}%`,
              }}
            />
          </div>

          <div className="manage-days-summary">
            <span>
              <CheckCircle2 size={15} />
              {publishedCount} publicadas
            </span>

            <span>
              <LockKeyhole size={15} />
              {calendarDays.length - publishedCount} en preparación
            </span>
          </div>

          {daysError ? (
            <div className="manage-error">
              No se pudieron cargar las casillas. Recargá la página para volver
              a intentarlo.
            </div>
          ) : calendarDays.length === 0 ? (
            <div className="manage-days-empty">
              <Gift size={32} />
              <h3>Tu calendario todavía no tiene casillas</h3>
              <p>Cuando se creen, van a aparecer acá.</p>
            </div>
          ) : (
            <div className="manage-days-grid">
              {calendarDays.map((day) => (
                <Link
                  href={`/dashboard/calendars/${id}/days/${day.day_number}`}
                  className={`manage-day-card manage-day-link ${
                    day.is_published ? "is-published" : ""
                  }`}
                  key={day.id}
                >
                  <div className="manage-day-top">
                    <span className="manage-day-number">
                      {String(day.day_number).padStart(2, "0")}
                    </span>

                    <span className="manage-day-gift">
                      <Gift size={21} />
                    </span>
                  </div>

                  <div className="manage-day-info">
                    <h3>{day.title?.trim() || `Sorpresa ${day.day_number}`}</h3>

                    <span className="manage-day-type">
                      {getContentIcon(day.content_type)}
                      {getContentLabel(day.content_type)}
                    </span>
                  </div>

                  <div className="manage-day-footer">
                    <span
                      className={
                        day.is_published
                          ? "manage-day-status published"
                          : "manage-day-status"
                      }
                    >
                      {day.is_published ? "Publicada" : "En preparación"}
                    </span>

                    {day.unlock_at && (
                      <span className="manage-day-scheduled">
                        <CalendarDays size={13} />
                        Programada
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}

          <p className="manage-days-note">
            <LockKeyhole size={15} />
            Tus casillas son privadas mientras el calendario esté en borrador.
          </p>
        </section>
      </section>
    </main>
  );
}

export default function CalendarManagementPage(props: PageProps) {
  return (
    <Suspense fallback={<LoadingPage />}>
      <CalendarContent
        params={props.params}
        searchParams={props.searchParams}
      />
    </Suspense>
  );
}
