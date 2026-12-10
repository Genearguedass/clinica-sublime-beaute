// Valida un archivo de imagen y muestra una vista previa antes de subirlo.

import { useEffect, useRef, useState } from "react";
import { Button } from "./ui/button.jsx";

const tiposPermitidos = ["image/jpeg", "image/png", "image/webp"];
const tamanoMaximo = 2 * 1024 * 1024;

function CargadorImagen({ id = "imagen-servicio", onImageChange, required = false }) {
  const [archivo, setArchivo] = useState(null);
  const [vistaPrevia, setVistaPrevia] = useState("");
  const [error, setError] = useState("");
  const campoImagen = useRef(null);

  useEffect(() => {
    if (!archivo) {
      setVistaPrevia("");
      return undefined;
    }

    const urlTemporal = URL.createObjectURL(archivo);
    setVistaPrevia(urlTemporal);

    return () => URL.revokeObjectURL(urlTemporal);
  }, [archivo]);

  function seleccionarImagen(event) {
    const imagen = event.target.files?.[0];
    if (!imagen) return;

    const extensionPermitida = /\.(jpe?g|png|webp)$/i.test(imagen.name);
    if (!tiposPermitidos.includes(imagen.type) || !extensionPermitida) {
      setArchivo(null);
      setError("Selecciona una imagen JPG, PNG o WEBP.");
      onImageChange?.(null);
      event.target.value = "";
      return;
    }

    if (imagen.size > tamanoMaximo) {
      setArchivo(null);
      setError("La imagen no debe superar los 2 MB.");
      onImageChange?.(null);
      event.target.value = "";
      return;
    }

    setArchivo(imagen);
    setError("");
    onImageChange?.(imagen);
  }

  function quitarImagen() {
    setArchivo(null);
    setError("");
    onImageChange?.(null);

    if (campoImagen.current) {
      campoImagen.current.value = "";
    }
  }

  return (
    <div className="grid gap-3">
      <label className="text-sm font-medium text-[var(--coffee)]" htmlFor={id}>
        Imagen del servicio{required ? " *" : ""}
      </label>
      <input
        ref={campoImagen}
        id={id}
        type="file"
        required={required}
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        aria-describedby={`${id}-ayuda`}
        aria-invalid={Boolean(error)}
        onChange={seleccionarImagen}
        className="block w-full cursor-pointer rounded-md border border-[var(--control-border)] bg-[var(--card)] p-2 text-sm text-[var(--coffee)] file:mr-3 file:rounded-md file:border-0 file:bg-[var(--rose-soft)] file:px-3 file:py-2 file:text-sm file:font-medium file:text-[var(--coffee)]"
      />
      <p id={`${id}-ayuda`} className="text-xs text-[var(--muted)]">
        Formatos permitidos: JPG, PNG y WEBP. Tamaño máximo: 2 MB.
      </p>

      {error && <p className="text-sm text-destructive" role="alert">{error}</p>}

      {vistaPrevia && archivo && (
        <div className="grid gap-3 rounded-lg border border-[var(--line)] p-3 sm:grid-cols-[160px_1fr] sm:items-center">
          <img
            className="aspect-square w-full rounded-md object-cover"
            src={vistaPrevia}
            alt={`Vista previa de ${archivo.name}`}
          />
          <div className="grid gap-2">
            <p className="break-all text-sm text-[var(--coffee)]">{archivo.name}</p>
            <Button type="button" variant="outline" size="sm" onClick={quitarImagen}>
              Quitar imagen
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default CargadorImagen;
