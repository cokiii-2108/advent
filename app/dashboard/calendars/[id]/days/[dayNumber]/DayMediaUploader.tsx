"use client";

import { useState } from "react";
import {
  Image as ImageIcon,
  Video,
  Upload,
  Trash2,
  CheckCircle2,
  LoaderCircle,
  FileUp,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Props = {
  calendarId: string;
  dayNumber: number;
  initialValue: string;
  initialPreviewUrl: string;
};

const MAX_FILE_SIZE = 50 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "video/mp4",
  "video/webm",
];

function getMediaKind(value: string) {
  const cleanValue = value.split("?")[0].toLowerCase();

  if (/\.(mp4|webm)$/.test(cleanValue)) return "video";

  return "image";
}

export default function DayMediaUploader({
  calendarId,
  dayNumber,
  initialValue,
  initialPreviewUrl,
}: Props) {
  const [mediaPath, setMediaPath] = useState(initialValue);
  const [previewUrl, setPreviewUrl] = useState(initialPreviewUrl);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const hasMedia = Boolean(mediaPath);
  const mediaKind = getMediaKind(mediaPath || previewUrl);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    setError("");
    setSuccess("");

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Formato no permitido. Usá JPG, PNG, WEBP, GIF, MP4 o WEBM.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("El archivo supera el límite de 50 MB.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const originalName = file.name
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9._-]/g, "-");

      const filePath = `${calendarId}/${dayNumber}/${crypto.randomUUID()}-${originalName}`;

      const { error: uploadError } = await supabase.storage
        .from("calendar-media")
        .upload(filePath, file, {
          cacheControl: "3600",
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) {
        throw uploadError;
      }

      const { data: signedData, error: signedError } = await supabase.storage
        .from("calendar-media")
        .createSignedUrl(filePath, 60 * 60);

      if (signedError) {
        throw signedError;
      }

      setMediaPath(filePath);
      setPreviewUrl(signedData.signedUrl);
      setSuccess("¡Archivo subido correctamente!");
    } catch (uploadError) {
      console.error("Error al subir el archivo:", uploadError);

      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "No se pudo subir el archivo. Intentá nuevamente.",
      );
    } finally {
      setLoading(false);
    }
  }

  function handleRemove() {
    setMediaPath("");
    setPreviewUrl("");
    setError("");
    setSuccess("El archivo se quitará al guardar los cambios.");
  }

  return (
    <div className="day-media-uploader">
      <input type="hidden" name="media_url" value={mediaPath} readOnly />

      <div className="day-media-heading">
        <div className="day-media-heading-icon">
          <FileUp size={20} />
        </div>

        <div>
          <strong>Archivo multimedia</strong>
          <small>Subí una imagen o un video desde tu dispositivo.</small>
        </div>
      </div>

      {hasMedia && previewUrl && (
        <div className="day-media-preview">
          {mediaKind === "video" ? (
            <video src={previewUrl} controls preload="metadata" />
          ) : (
            <img src={previewUrl} alt="Vista previa del archivo seleccionado" />
          )}

          <div className="day-media-file-info">
            {mediaKind === "video" ? (
              <Video size={17} />
            ) : (
              <ImageIcon size={17} />
            )}

            <span>
              {mediaKind === "video" ? "Video cargado" : "Imagen cargada"}
            </span>

            <button
              type="button"
              onClick={handleRemove}
              disabled={loading}
              className="day-media-remove"
            >
              <Trash2 size={16} />
              Quitar
            </button>
          </div>
        </div>
      )}

      <label
        className={`day-media-upload-button ${loading ? "is-loading" : ""}`}
      >
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"
          onChange={handleFileChange}
          disabled={loading}
          hidden
        />

        {loading ? (
          <>
            <LoaderCircle size={19} className="day-media-spinner" />
            Subiendo archivo...
          </>
        ) : (
          <>
            <Upload size={19} />
            {hasMedia ? "Reemplazar archivo" : "Seleccionar archivo"}
          </>
        )}
      </label>

      <small className="day-media-hint">
        Formatos: JPG, PNG, WEBP, GIF, MP4 y WEBM. Tamaño máximo: 50 MB.
      </small>

      {error && <div className="day-media-error">{error}</div>}

      {success && !error && (
        <div className="day-media-success">
          <CheckCircle2 size={17} />
          {success}
        </div>
      )}
    </div>
  );
}
