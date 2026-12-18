import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { io } from "next/cache";

import {
  Gift,
  Plus,
  ArrowRight,
  CalendarDays,
  Settings2,
  LogOut,
  Sparkles,
  Clock3,
  LayoutGrid,
  CalendarClock,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";

type Calendar = {
  id: string;
  title: string;
  description: string | null;
  status: "draft" | "published" | "archived";
  created_at: string;
  starts_at: string | null;
};

async function signOutAction() {
  "use server";

  const supabase = await createClient();
  await supabase.auth.signOut();

  redirect("/login");
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("es-AR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function statusLabel(status: Calendar["status"]) {
  const labels: Record<Calendar["status"], string> = {
    draft: "Borrador",
    published: "Publicado",
    archived: "Archivado",
  };

  return labels[status] ?? "Sin estado";
}

function DashboardLoading() {
  return (
    <main className="dashboard-page">
      <aside className="dashboard-sidebar">
        <Link href="/" className="brand dashboard-brand">
          <span className="brand-icon">
            <Gift size={21} />
          </span>
          <span>
            advent<span className="brand-dot">.</span>
          </span>
        </Link>

        <div className="sidebar-label">ESPACIO DE TRABAJO</div>

        <div className="sidebar-link active">
          <LayoutGrid size={18} />
          Mis calendarios
        </div>

        <div className="sidebar-bottom">
          <div className="profile-avatar">A</div>
          <div className="profile-info">
            <strong>Cargando cuenta...</strong>
            <span>Creador</span>
          </div>
        </div>
      </aside>

      <section className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <span className="section-kicker">TU ESPACIO CREATIVO</span>
            <h1>Mis calendarios</h1>
          </div>
        </header>

        <div className="dashboard-welcome">
          <div className="welcome-copy">
            <span className="welcome-kicker">
              <Sparkles size={14} /> UN NUEVO COMIENZO
            </span>
            <h2>
              Las mejores sorpresas
              <br />
              empiezan con una idea.
            </h2>
            <p>Estamos preparando tu espacio creativo...</p>
          </div>
        </div>

        <div className="empty-calendars">
          <div className="empty-icon">
            <CalendarDays size={30} />
          </div>
          <h3>Cargando tus calendarios...</h3>
          <p>Enseguida vas a poder administrar tus creaciones.</p>
        </div>
      </section>
    </main>
  );
}

async function DashboardContent() {
  // Evita que las operaciones internas de autenticación
  // se ejecuten durante el prerenderizado estático.
  await io();

  const supabase = await createClient();

  // Verificar la sesión real.
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  // Obtener el perfil del creador.
  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", user.id)
    .maybeSingle();

  const displayName =
    profile?.display_name ||
    user.user_metadata?.name ||
    user.email?.split("@")[0] ||
    "Creador";

  const initial = displayName.charAt(0).toUpperCase();

  // Obtener únicamente los calendarios del usuario conectado.
  const { data: calendars, error: calendarsError } = await supabase
    .from("calendars")
    .select("id, title, description, status, created_at, starts_at")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  const calendarList = (calendars ?? []) as Calendar[];
  const calendarCount = calendarList.length;

  return (
    <main className="dashboard-page">
      <aside className="dashboard-sidebar">
        <Link href="/" className="brand dashboard-brand">
          <span className="brand-icon">
            <Gift size={21} />
          </span>
          <span>
            advent<span className="brand-dot">.</span>
          </span>
        </Link>

        <div className="sidebar-label">ESPACIO DE TRABAJO</div>

        <Link href="/dashboard" className="sidebar-link active">
          <LayoutGrid size={18} />
          Mis calendarios
        </Link>

        <Link href="/settings" className="sidebar-link">
          <Settings2 size={18} />
          Configuración
        </Link>

        <div className="sidebar-bottom">
          <div className="profile-avatar">{initial}</div>

          <div className="profile-info">
            <strong>{displayName}</strong>
            <span>Creador</span>
          </div>

          <form action={signOutAction}>
            <button
              type="submit"
              className="logout-button"
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
            >
              <LogOut size={17} />
            </button>
          </form>
        </div>
      </aside>

      <section className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <span className="section-kicker">TU ESPACIO CREATIVO</span>
            <h1>Mis calendarios</h1>
          </div>

          <div className="dashboard-user">
            <span>Hola, {displayName}</span>
            <div className="profile-avatar">{initial}</div>
          </div>
        </header>

        <div className="dashboard-welcome">
          <div className="welcome-copy">
            <span className="welcome-kicker">
              <Sparkles size={14} /> UN NUEVO COMIENZO
            </span>

            <h2>
              Las mejores sorpresas
              <br />
              empiezan con una idea.
            </h2>

            <p>
              Creá un calendario, personalizá cada detalle y compartilo con
              alguien especial.
            </p>

            <Link href="/create" className="primary-button">
              <Plus size={17} /> Crear calendario
            </Link>
          </div>

          <div className="welcome-illustration">
            <div className="welcome-gift gift-one">
              <Gift size={39} />
            </div>

            <div className="welcome-gift gift-two">
              <Gift size={30} />
            </div>

            <Sparkles className="welcome-sparkle sparkle-a" size={25} />
            <Sparkles className="welcome-sparkle sparkle-b" size={18} />
          </div>
        </div>

        <div className="dashboard-section-heading">
          <div>
            <h2>Tu colección</h2>
            <p>Todos tus calendarios en un mismo lugar.</p>
          </div>

          <span className="calendar-count">
            {calendarCount} {calendarCount === 1 ? "CALENDARIO" : "CALENDARIOS"}
          </span>
        </div>

        {calendarsError ? (
          <div className="dashboard-error">
            <strong>No pudimos cargar tus calendarios.</strong>
            <p>
              Tu sesión sigue activa. Revisá la conexión e intentá actualizar la
              página.
            </p>
          </div>
        ) : calendarCount === 0 ? (
          <div className="empty-calendars">
            <div className="empty-icon">
              <CalendarDays size={30} />
            </div>

            <h3>Tu historia todavía no tiene casillas.</h3>

            <p>
              Este espacio se llenará con tus calendarios, ideas y pequeñas
              sorpresas. ¿Creamos el primero?
            </p>

            <Link href="/create" className="empty-create-button">
              Crear mi primer calendario <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="calendar-grid">
            {calendarList.map((calendar) => (
              <article className="calendar-card" key={calendar.id}>
                <div className="calendar-card-top">
                  <div className="calendar-card-icon">
                    <Gift size={23} />
                  </div>

                  <span className={`calendar-status status-${calendar.status}`}>
                    {statusLabel(calendar.status)}
                  </span>
                </div>

                <h3>{calendar.title}</h3>

                <p className="calendar-card-description">
                  {calendar.description ||
                    "Todavía no agregaste una descripción."}
                </p>

                <div className="calendar-card-date">
                  <CalendarClock size={15} />
                  Creado el {formatDate(calendar.created_at)}
                </div>

                <Link
                  href={`/dashboard/calendars/${calendar.id}`}
                  className="calendar-card-link"
                >
                  Administrar calendario <ArrowRight size={15} />
                </Link>
              </article>
            ))}
          </div>
        )}

        <div className="dashboard-tip">
          <div className="tip-icon">
            <Clock3 size={19} />
          </div>

          <div>
            <strong>Un detalle para tener en cuenta</strong>
            <p>
              Podrás programar cuándo se abre cada sorpresa y compartir tu
              calendario mediante un código.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardContent />
    </Suspense>
  );
}
