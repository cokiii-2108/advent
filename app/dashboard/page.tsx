"use client";

import Link from "next/link";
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
} from "lucide-react";

export default function DashboardPage() {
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
          <LayoutGrid size={18} /> Mis calendarios
        </div>

        <div className="sidebar-link">
          <Settings2 size={18} /> Configuración
        </div>

        <div className="sidebar-bottom">
          <div className="profile-avatar">C</div>
          <div className="profile-info">
            <strong>Mi cuenta</strong>
            <span>Creador</span>
          </div>
          <Link href="/" className="logout-button" aria-label="Cerrar sesión">
            <LogOut size={17} />
          </Link>
        </div>
      </aside>

      <section className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <span className="section-kicker">TU ESPACIO CREATIVO</span>
            <h1>Mis calendarios</h1>
          </div>
          <div className="dashboard-user">
            <span>Mi espacio</span>
            <div className="profile-avatar">C</div>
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
          <span className="calendar-count">0 CALENDARIOS</span>
        </div>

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
