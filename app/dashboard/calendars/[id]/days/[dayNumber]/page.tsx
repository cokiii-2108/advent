import { Suspense } from "react";
import Link from "next/link";
import { io, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Gift,
  Link2,
  LockKeyhole,
  Save,
  Sparkles,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import DayMediaUploader from "./DayMediaUploader";

type PageProps = {
  params: Promise<{
    id: string;
    dayNumber: string;
  }>;
  searchParams: Promise<{
    saved?: string;
    error?: string;
  }>;
};

type CalendarDay = {
  id: string;
  calendar_id: string;
  day_number: number;
  title: string | null;
  content_type: string | null;
  content: string | null;
  media_url: string | null;
  external_url: string | null;
  unlock_at: string | null;
  is_published: boolean;
};

function getDateTimeForInput(value: string | null, timeZone: string) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

function dateTimeInputToISO(value: string, timeZone: string) {
  if (!value) return null;

  const [datePart, timePart] = value.split("T");
  const [year, month, day] = datePart.split("-").map(Number);
  const [hour, minute] = timePart.split(":").map(Number);

  const target = Date.UTC(year, month - 1, day, hour, minute);

  let guess = target;

  for (let i = 0; i < 3; i++) {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date(guess));

    const get = (type: string) =>
      Number(parts.find((part) => part.type === type)?.value ?? 0);

    const represented = Date.UTC(
      get("year"),
      get("month") - 1,
      get("day"),
      get("hour"),
      get("minute"),
      get("second"),
    );

    guess += target - represented;
  }

  return new Date(guess).toISOString();
}

function isValidWebUrl(value: string) {
  if (!value) return true;

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function isStoragePath(value: string, calendarId: string, dayNumber: number) {
  if (!value) return false;

  const prefix = `${calendarId}/${dayNumber}/`;

  return (
    value.startsWith(prefix) &&
    !value.includes("..") &&
    !value.startsWith("/") &&
    !value.includes("\\")
  );
}

async function saveDay(formData: FormData) {
  "use server";

  const id = String(formData.get("id") || "");
  const dayNumber = Number(formData.get("day_number"));
  const title = String(formData.get("title") || "").trim();
  const content = String(formData.get("content") || "").trim();
  const contentType = String(formData.get("content_type") || "text");
  const mediaUrl = String(formData.get("media_url") || "").trim();
  const externalUrl = String(formData.get("external_url") || "").trim();
  const unlockAt = String(formData.get("unlock_at") || "");
  const isPublished = formData.get("is_published") === "on";

  const validTypes = ["text", "image", "video", "link", "mixed"];

  if (
    !id ||
    !Number.isInteger(dayNumber) ||
    dayNumber < 1 ||
    dayNumber > 31 ||
    !validTypes.includes(contentType)
  ) {
    redirect("/dashboard");
  }

  const mediaIsStoragePath = isStoragePath(mediaUrl, id, dayNumber);

  if (
    (!mediaIsStoragePath && !isValidWebUrl(mediaUrl)) ||
    !isValidWebUrl(externalUrl)
  ) {
    redirect(
      `/dashboard/calendars/${id}/days/${dayNumber}?error=${encodeURIComponent(
        "Ingresá un enlace válido o seleccioná un archivo multimedia permitido.",
      )}`,
    );
  }
  // Validar el contenido únicamente cuando la casilla se publica.
  if (isPublished) {
    const hasContent = content.length > 0;
    const hasMedia = mediaUrl.length > 0;
    const hasExternalUrl = externalUrl.length > 0;

    const isComplete =
      (contentType === "text" && hasContent) ||
      (contentType === "image" && hasMedia) ||
      (contentType === "video" && hasMedia) ||
      (contentType === "link" && hasExternalUrl) ||
      (contentType === "mixed" && (hasContent || hasMedia || hasExternalUrl));

    if (!isComplete) {
      redirect(
        `/dashboard/calendars/${id}/days/${dayNumber}?error=${encodeURIComponent(
          "Completá el contenido de la casilla antes de publicarla.",
        )}`,
      );
    }
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const { data: calendar, error: calendarError } = await supabase
    .from("calendars")
    .select("id, timezone")
    .eq("id", id)
    .eq("owner_id", user.id)
    .single();

  if (calendarError || !calendar) {
    redirect("/dashboard");
  }

  const { data: existingDay, error: existingDayError } = await supabase
    .from("calendar_days")
    .select("media_url")
    .eq("calendar_id", id)
    .eq("day_number", dayNumber)
    .single();

  if (existingDayError || !existingDay) {
    redirect(`/dashboard/calendars/${id}`);
  }

  let unlockAtISO: string | null = null;

  try {
    unlockAtISO = dateTimeInputToISO(
      unlockAt,
      calendar.timezone || "America/Argentina/Buenos_Aires",
    );
  } catch {
    redirect(
      `/dashboard/calendars/${id}/days/${dayNumber}?error=${encodeURIComponent(
        "La fecha de apertura no es válida.",
      )}`,
    );
  }

  const { error } = await supabase
    .from("calendar_days")
    .update({
      title: title || null,
      content,
      content_type: contentType,
      media_url: mediaUrl || null,
      external_url: externalUrl || null,
      unlock_at: unlockAtISO,
      is_published: isPublished,
    })
    .eq("calendar_id", id)
    .eq("day_number", dayNumber);

  if (error) {
    console.error("Error al guardar la casilla:", error);

    redirect(
      `/dashboard/calendars/${id}/days/${dayNumber}?error=${encodeURIComponent(
        "No se pudieron guardar los cambios. Intentá nuevamente.",
      )}`,
    );
  }

  const previousMediaPath = existingDay.media_url;

  if (
    previousMediaPath &&
    isStoragePath(previousMediaPath, id, dayNumber) &&
    previousMediaPath !== mediaUrl
  ) {
    const { error: removeError } = await supabase.storage
      .from("calendar-media")
      .remove([previousMediaPath]);

    if (removeError) {
      console.error("No se pudo eliminar el archivo anterior:", removeError);
    }
  }

  revalidatePath(`/dashboard/calendars/${id}`);
  revalidatePath(`/dashboard/calendars/${id}/days/${dayNumber}`);

  redirect(`/dashboard/calendars/${id}/days/${dayNumber}?saved=1`);
}

function LoadingPage() {
  return (
    <main className="day-editor-page">
      <div className="day-editor-loading">Preparando tu sorpresa...</div>
    </main>
  );
}

function DayEditorContent({
  day,
  calendarTitle,
  calendarId,
  timeZone,
  saved,
  error,
  mediaPreviewUrl,
}: {
  day: CalendarDay;
  calendarTitle: string;
  calendarId: string;
  timeZone: string;
  saved?: string;
  error?: string;
  mediaPreviewUrl: string;
}) {
  const contentType = day.content_type || "text";

  return (
    <main className="day-editor-page">
      <header className="day-editor-header">
        <Link
          href={`/dashboard/calendars/${calendarId}`}
          className="day-editor-back"
        >
          <ArrowLeft size={18} />
          Volver al calendario
        </Link>

        <div className="day-editor-brand">
          <Gift size={21} />
          <span>ADVENT</span>
        </div>
      </header>

      <section className="day-editor-content">
        <div className="day-editor-intro">
          <span className="day-editor-eyebrow">
            <Sparkles size={15} />
            EDITOR DE CASILLAS
          </span>

          <div className="day-editor-number">
            {String(day.day_number).padStart(2, "0")}
          </div>

          <h1>{day.title?.trim() || `Sorpresa ${day.day_number}`}</h1>

          <p>
            Prepará esta sorpresa para las personas que reciban tu calendario{" "}
            <strong>{calendarTitle}</strong>.
          </p>
        </div>

        {saved === "1" && (
          <div className="day-editor-success">
            <CheckCircle2 size={19} />
            ¡Los cambios se guardaron correctamente!
          </div>
        )}

        {error && <div className="day-editor-error">{error}</div>}

        <form action={saveDay} className="day-editor-form">
          <input type="hidden" name="id" value={calendarId} />
          <input type="hidden" name="day_number" value={day.day_number} />

          <section className="day-editor-panel">
            <div className="day-editor-panel-heading">
              <div>
                <span className="day-editor-section-label">01 — IDENTIDAD</span>
                <h2>Tu sorpresa</h2>
              </div>
              <Gift size={24} />
            </div>

            <div className="day-editor-field">
              <label htmlFor="day-title">Título de la sorpresa</label>
              <input
                id="day-title"
                name="title"
                type="text"
                defaultValue={day.title ?? ""}
                placeholder="Ej. Una carta para vos..."
                maxLength={100}
              />
              <small>Un nombre especial para identificar esta casilla.</small>
            </div>
          </section>

          <section className="day-editor-panel">
            <div className="day-editor-panel-heading">
              <div>
                <span className="day-editor-section-label">02 — CONTENIDO</span>
                <h2>¿Qué sorpresa vas a compartir?</h2>
              </div>
              <Sparkles size={24} />
            </div>

            <div className="day-editor-field">
              <label htmlFor="content-type">Tipo de contenido</label>

              <select
                id="content-type"
                name="content_type"
                defaultValue={contentType}
              >
                <option value="text">Mensaje escrito</option>
                <option value="image">Imagen</option>
                <option value="video">Video</option>
                <option value="link">Enlace externo</option>
                <option value="mixed">Contenido mixto</option>
              </select>
            </div>

            <div className="day-editor-field">
              <label htmlFor="day-content">Mensaje o descripción</label>

              <textarea
                id="day-content"
                name="content"
                defaultValue={day.content ?? ""}
                placeholder="Escribí acá tu mensaje, dedicatoria o descripción de la sorpresa..."
                rows={8}
                maxLength={10000}
              />

              <small>
                Podés escribir una carta, una dedicatoria o explicar la sorpresa
                que preparaste.
              </small>
            </div>

            <DayMediaUploader
              calendarId={calendarId}
              dayNumber={day.day_number}
              initialValue={day.media_url ?? ""}
              initialPreviewUrl={mediaPreviewUrl}
            />

            <div className="day-editor-field">
              <label htmlFor="external-url">
                <Link2 size={16} />
                Enlace externo
              </label>

              <input
                id="external-url"
                name="external_url"
                type="url"
                defaultValue={day.external_url ?? ""}
                placeholder="https://..."
              />

              <small>
                Por ejemplo, una canción, una página, una playlist o un video.
              </small>
            </div>
          </section>

          <section className="day-editor-panel">
            <div className="day-editor-panel-heading">
              <div>
                <span className="day-editor-section-label">
                  03 — DISPONIBILIDAD
                </span>
                <h2>¿Cuándo se abrirá?</h2>
              </div>
              <CalendarDays size={24} />
            </div>

            <div className="day-editor-field">
              <label htmlFor="unlock-at">Fecha y hora de apertura</label>

              <input
                id="unlock-at"
                name="unlock_at"
                type="datetime-local"
                defaultValue={getDateTimeForInput(day.unlock_at, timeZone)}
              />

              <small>
                Si lo dejás vacío, no se establece una fecha de apertura
                programada.
              </small>
            </div>

            <label className="day-editor-publish">
              <input
                type="checkbox"
                name="is_published"
                defaultChecked={day.is_published}
              />

              <span className="day-editor-publish-icon">
                {day.is_published ? (
                  <CheckCircle2 size={21} />
                ) : (
                  <LockKeyhole size={21} />
                )}
              </span>

              <span>
                <strong>Publicar esta sorpresa</strong>
                <small>
                  Activá esta opción cuando hayas terminado de preparar el
                  contenido.
                </small>
              </span>
            </label>
          </section>

          <div className="day-editor-actions">
            <Link
              href={`/dashboard/calendars/${calendarId}`}
              className="day-editor-cancel"
            >
              Cancelar
            </Link>

            <button type="submit" className="day-editor-save">
              <Save size={18} />
              Guardar sorpresa
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}

async function PageContent({ params, searchParams }: PageProps) {
  await io();

  const { id, dayNumber: rawDayNumber } = await params;
  const query = await searchParams;
  const dayNumber = Number(rawDayNumber);

  if (!Number.isInteger(dayNumber) || dayNumber < 1 || dayNumber > 31) {
    redirect("/dashboard");
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const { data: calendar, error: calendarError } = await supabase
    .from("calendars")
    .select("id, title, timezone")
    .eq("id", id)
    .eq("owner_id", user.id)
    .single();

  if (calendarError || !calendar) {
    redirect("/dashboard");
  }

  const { data: day, error: dayError } = await supabase
    .from("calendar_days")
    .select(
      "id, calendar_id, day_number, title, content_type, content, media_url, external_url, unlock_at, is_published",
    )
    .eq("calendar_id", id)
    .eq("day_number", dayNumber)
    .single();

  if (dayError || !day) {
    redirect(`/dashboard/calendars/${id}`);
  }

  const typedDay = day as CalendarDay;
  let mediaPreviewUrl = typedDay.media_url ?? "";

  if (typedDay.media_url && isStoragePath(typedDay.media_url, id, dayNumber)) {
    const { data: signedData, error: signedError } = await supabase.storage
      .from("calendar-media")
      .createSignedUrl(typedDay.media_url, 60 * 60);

    if (signedError) {
      console.error("No se pudo generar la vista previa:", signedError);
      mediaPreviewUrl = "";
    } else {
      mediaPreviewUrl = signedData.signedUrl;
    }
  }

  const timeZone = calendar.timezone || "America/Argentina/Buenos_Aires";

  return (
    <DayEditorContent
      day={typedDay}
      calendarTitle={calendar.title}
      calendarId={id}
      timeZone={timeZone}
      saved={query.saved}
      error={query.error}
      mediaPreviewUrl={mediaPreviewUrl}
    />
  );
}

export default function DayEditorPage(props: PageProps) {
  return (
    <Suspense fallback={<LoadingPage />}>
      <PageContent params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}
