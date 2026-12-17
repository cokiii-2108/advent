"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Gift,
  Heart,
  LockKeyhole,
  Palette,
  Sparkles,
  Snowflake,
  WandSparkles,
  Shapes,
  Music2,
  Image as ImageIcon,
} from "lucide-react";

const doors = [
  { number: "01", shape: "door-square", color: "wine" },
  { number: "02", shape: "door-circle", color: "green" },
  { number: "03", shape: "door-square", color: "gold" },
  { number: "04", shape: "door-heart", color: "pink" },
  { number: "05", shape: "door-square", color: "green" },
  { number: "06", shape: "door-circle", color: "wine" },
  { number: "07", shape: "door-square", color: "pink" },
  { number: "08", shape: "door-square", color: "gold" },
  { number: "09", shape: "door-heart", color: "wine" },
  { number: "10", shape: "door-square", color: "green" },
  { number: "11", shape: "door-circle", color: "gold" },
  { number: "12", shape: "door-square", color: "wine" },
];

export default function Home() {
  const [code, setCode] = useState("");

  function enterCalendar(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const cleanCode = code.trim();

    if (!cleanCode) return;

    window.location.href = `/calendar/${encodeURIComponent(cleanCode)}`;
  }

  return (
    <main>
      <div className="announcement">
        <Sparkles size={14} />
        <span>UN PEQUEÑO REGALO, UNA GRAN EMOCIÓN.</span>
        <Sparkles size={14} />
      </div>

      <header className="site-header">
        <Link href="/" className="brand">
          <span className="brand-icon">
            <Gift size={22} />
          </span>
          <span>
            advent<span className="brand-dot">.</span>
          </span>
        </Link>

        <nav className="desktop-nav">
          <a href="#como-funciona">Cómo funciona</a>
          <a href="#personalizacion">Personalización</a>
          <a href="#crear">Crear calendario</a>
        </nav>

        <div className="header-actions">
          <Link href="/login" className="login-link">
            Iniciar sesión
          </Link>
          <Link href="/register" className="header-button">
            Comenzar <ArrowRight size={15} />
          </Link>
        </div>
      </header>

      <section className="hero">
        <div className="hero-decoration decoration-one">✳</div>
        <div className="hero-decoration decoration-two">✧</div>
        <div className="hero-decoration decoration-three">❄</div>

        <div className="hero-content">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            UN UNIVERSO DE SORPRESAS
            <span className="eyebrow-line" />
          </div>

          <h1>
            Hay regalos
            <br />
            que se abren.
            <br />
            <span>Y momentos</span>
            <br />
            que se guardan.
          </h1>

          <p className="hero-description">
            Creá un calendario lleno de pequeños detalles, recuerdos y
            sorpresas. Personalizá cada casilla y regalale a alguien una
            experiencia inolvidable.
          </p>

          <div className="hero-buttons">
            <Link href="/register" className="primary-button">
              Crear mi calendario <ArrowRight size={17} />
            </Link>
            <a href="#acceder" className="secondary-button">
              Tengo un código
            </a>
          </div>

          <div className="hero-note">
            <Heart size={14} fill="currentColor" />
            Hecho para compartir con quienes más querés.
          </div>
        </div>

        <div className="hero-preview">
          <div className="preview-glow" />

          <div className="preview-card">
            <div className="preview-top">
              <span>UNA TEMPORADA ESPECIAL</span>
              <Snowflake size={18} />
            </div>

            <div className="preview-title">
              <span>little moments</span>
              <h2>December magic</h2>
              <p>24 días · 24 razones para sonreír</p>
            </div>

            <div className="preview-calendar">
              {doors.map((door) => (
                <div
                  key={door.number}
                  className={`preview-door ${door.shape} ${door.color}`}
                >
                  <span>{door.number}</span>
                  {door.number === "04" || door.number === "09" ? (
                    <Heart size={13} />
                  ) : null}
                </div>
              ))}
            </div>

            <div className="preview-footer">
              <span>UNA SORPRESA CADA DÍA</span>
              <Gift size={17} />
            </div>
          </div>

          <div className="floating-note note-top">
            <Heart size={15} fill="currentColor" />
            <span>Hecho con amor</span>
          </div>

          <div className="floating-note note-bottom">
            <Sparkles size={15} />
            <span>24 momentos únicos</span>
          </div>
        </div>
      </section>

      <section className="access-section" id="acceder">
        <div className="access-inner">
          <div className="access-icon">
            <LockKeyhole size={21} />
          </div>

          <div className="access-copy">
            <span className="section-kicker">¿TE HAN REGALADO UNO?</span>
            <h2>Tu sorpresa te está esperando.</h2>
            <p>
              Ingresá el código que te compartieron y descubrí tu calendario.
            </p>
          </div>

          <form className="access-form" onSubmit={enterCalendar}>
            <input
              type="text"
              placeholder="Ingresá tu código..."
              value={code}
              onChange={(event) => setCode(event.target.value)}
              aria-label="Código del calendario"
              required
            />
            <button type="submit" aria-label="Ingresar al calendario">
              Entrar <ArrowRight size={17} />
            </button>
          </form>
        </div>
      </section>

      <section className="features-section" id="como-funciona">
        <div className="section-heading">
          <span className="section-kicker">MUCHO MÁS QUE UN CALENDARIO</span>
          <h2>
            Una sorpresa puede tomar
            <br />
            muchas formas.
          </h2>
          <p>
            Cada calendario es diferente. Cada detalle cuenta una historia. Vos
            decidís cómo contarla.
          </p>
        </div>

        <div className="features-grid">
          <article className="feature-card">
            <div className="feature-icon icon-wine">
              <Palette size={23} />
            </div>
            <span className="feature-number">01 / DISEÑO</span>
            <h3>Tu propio universo</h3>
            <p>
              Elegí colores, formas, fondos, tipografías y decoraciones. Creá
              una estética que sea completamente tuya.
            </p>
          </article>

          <article className="feature-card">
            <div className="feature-icon icon-green">
              <Shapes size={23} />
            </div>
            <span className="feature-number">02 / LIBERTAD</span>
            <h3>Sin límites creativos</h3>
            <p>
              Organizá las casillas en una cuadrícula o posicioná cada una
              libremente para diseñar tu propio escenario.
            </p>
          </article>

          <article className="feature-card">
            <div className="feature-icon icon-gold">
              <Gift size={23} />
            </div>
            <span className="feature-number">03 / SORPRESAS</span>
            <h3>Un regalo diferente</h3>
            <p>
              Cartas, fotografías, videos, canciones, recuerdos, desafíos y
              pequeños regalos digitales.
            </p>
          </article>
        </div>
      </section>

      <section className="personal-section" id="personalizacion">
        <div className="personal-copy">
          <span className="section-kicker">CADA DETALLE IMPORTA</span>
          <h2>No hay dos calendarios iguales.</h2>
          <p>
            Desde un mensaje escrito a mano hasta una galería de recuerdos.
            Desde una casilla en forma de corazón hasta un pequeño regalo. Todo
            puede transformarse en una experiencia especial.
          </p>

          <div className="personal-list">
            <div>
              <ImageIcon size={17} /> Fotografías y recuerdos
            </div>
            <div>
              <Music2 size={17} /> Música y experiencias
            </div>
            <div>
              <WandSparkles size={17} /> Diseños y animaciones
            </div>
          </div>

          <Link href="/register" className="text-link">
            Crear algo especial <ArrowRight size={16} />
          </Link>
        </div>

        <div className="personal-art">
          <div className="art-card art-card-back">
            <span>24</span>
            <Gift size={32} />
          </div>
          <div className="art-card art-card-front">
            <span className="art-caption">A LITTLE SURPRISE</span>
            <Heart size={51} fill="currentColor" />
            <span className="art-message">for someone special</span>
          </div>
          <div className="art-sparkle sparkle-one">✧</div>
          <div className="art-sparkle sparkle-two">✳</div>
        </div>
      </section>

      <section className="closing-section" id="crear">
        <Snowflake size={25} />
        <span className="section-kicker">
          LOS MEJORES REGALOS SON LOS QUE SE SIENTEN
        </span>
        <h2>
          Hacé que cada día
          <br />
          tenga algo especial.
        </h2>
        <Link href="/register" className="primary-button">
          Crear mi primer calendario <ArrowRight size={17} />
        </Link>
        <p>Un calendario. Muchas emociones. Infinitas posibilidades.</p>
      </section>

      <footer className="site-footer">
        <Link href="/" className="brand footer-brand">
          <span className="brand-icon">
            <Gift size={19} />
          </span>
          <span>
            advent<span className="brand-dot">.</span>
          </span>
        </Link>
        <span>Creado para regalar momentos.</span>
        <span>© 2026 · Todos los detalles importan.</span>
      </footer>
    </main>
  );
}
