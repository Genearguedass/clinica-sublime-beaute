import deepFacialCleansingPhoto from "../assets/limpieza-facial-profunda.png";
import radiofrequencyFacialPhoto from "../assets/radiofrecuencia-facial.png";
import relaxingMassagePhoto from "../assets/masaje-relajante.png";
import lymphaticDrainagePhoto from "../assets/drenaje-linfatico.png";
import bodyExfoliationPhoto from "../assets/exfoliacion-corporal.png";
import laserHairRemovalPhoto from "../assets/depilacion-laser.png";
import genericTreatmentPhoto from "../assets/tratamiento-facial.png";
import { obtenerUrlImagen } from "../services/api.js";

const imagenesPorServicio = {
  "limpieza facial profunda": deepFacialCleansingPhoto,
  "radiofrecuencia facial": radiofrequencyFacialPhoto,
  "masaje relajante": relaxingMassagePhoto,
  "drenaje linfático": lymphaticDrainagePhoto,
  "exfoliación corporal": bodyExfoliationPhoto,
  "depilación láser": laserHairRemovalPhoto,
};

// Usa la imagen del API o la imagen local que corresponde al tratamiento.
export function obtenerImagenServicio(servicio) {
  if (servicio.imagen) {
    return obtenerUrlImagen(servicio.imagen);
  }

  const nombre = servicio.nombre?.toLocaleLowerCase("es");
  return imagenesPorServicio[nombre] || genericTreatmentPhoto;
}

// Presenta el precio en colones costarricenses.
export function mostrarPrecio(precio) {
  const monto = Number(precio);

  if (!Number.isFinite(monto)) {
    return "No disponible";
  }

  return new Intl.NumberFormat("es-CR", {
    style: "currency",
    currency: "CRC",
    maximumFractionDigits: 0,
  }).format(monto);
}

// Convierte la duración en minutos a un formato fácil de leer.
export function mostrarDuracion(minutos) {
  const duracion = Number(minutos);

  if (!Number.isFinite(duracion)) {
    return "No disponible";
  }

  if (duracion < 60) {
    return `${duracion} min`;
  }

  const horas = Math.floor(duracion / 60);
  const minutosRestantes = duracion % 60;
  return minutosRestantes ? `${horas} h ${minutosRestantes} min` : `${horas} h`;
}
