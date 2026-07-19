import type { LocationId } from "@/lib/types";

/**
 * Generated dossier artwork for map locations.
 * Ward and sanitation intentionally reuse the closest visual context until
 * their dedicated illustrations are added.
 */
export const locationDossierImages: Record<LocationId, string> = {
  apartment: "/images/generated/locations/apartment.png",
  clinic: "/images/generated/locations/clinic.png",
  hall: "/images/generated/locations/town-hall.png",
  gate: "/images/generated/locations/city-gate.png",
  ward: "/images/generated/locations/clinic.png",
  stadium: "/images/generated/locations/stadium-ward.png",
  port: "/images/generated/locations/port.png",
  cemetery: "/images/generated/locations/cemetery.png",
  sanitation: "/images/generated/locations/town-hall.png",
  radio: "/images/generated/locations/radio.png",
};
