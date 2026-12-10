// Elige imágenes locales y presenta precios y duraciones de servicios.

import deepFacialCleansingPhoto from "../assets/limpieza-facial-profunda.png";
import radiofrequencyFacialPhoto from "../assets/radiofrecuencia-facial.png";
import relaxingMassagePhoto from "../assets/masaje-relajante.png";
import massagesPhoto from "../assets/masajes.png";
import aestheticPeelingPhoto from "../assets/peeling-estetico.png";
import skinBiostimulationPhoto from "../assets/bioestimulacion-cutanea.png";
import lymphaticDrainagePhoto from "../assets/drenaje-linfatico.png";
import bodyExfoliationPhoto from "../assets/exfoliacion-corporal.png";
import laserHairRemovalPhoto from "../assets/depilacion-laser.png";
import genericTreatmentPhoto from "../assets/tratamiento-facial.png";
import { obtenerUrlImagen } from "../services/api.js";

const imagenesPorServicio = {
  "limpieza facial profunda": deepFacialCleansingPhoto,
  "radiofrecuencia facial": radiofrequencyFacialPhoto,
  "masaje relajante": relaxingMassagePhoto,
  masajes: massagesPhoto,
  "peeling estético": aestheticPeelingPhoto,
  "bioestimulación cutánea": skinBiostimulationPhoto,
  "drenaje linfático": lymphaticDrainagePhoto,
  "exfoliación corporal": bodyExfoliationPhoto,
  "depilación láser": laserHairRemovalPhoto,
};

// Devuelve una imagen local para el tratamiento como alternativa.
export function obtenerImagenLocalServicio(servicio) {
  const nombre = servicio.nombre?.toLocaleLowerCase("es");
  return imagenesPorServicio[nombre] || genericTreatmentPhoto;
}

// Usa la imagen del API o, si falta, la imagen local del tratamiento.
export function obtenerImagenServicio(servicio) {
  return servicio.imagen
    ? obtenerUrlImagen(servicio.imagen)
    : obtenerImagenLocalServicio(servicio);
}

// Cambia a la imagen local cuando el archivo del API no está disponible.
export function usarImagenLocalSiFalla(event, servicio) {
  event.currentTarget.onerror = null;
  event.currentTarget.src = obtenerImagenLocalServicio(servicio);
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
