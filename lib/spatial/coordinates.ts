/** Coordinates are presentation metadata, never decision criteria. */
export type Coordinates = { latitude: number; longitude: number };

export function readCoordinates(latitude: unknown, longitude: unknown): Coordinates | null {
  if (typeof latitude !== 'number' || !Number.isFinite(latitude) || latitude < -90 || latitude > 90 ||
      typeof longitude !== 'number' || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) return null;
  return { latitude, longitude };
}

export function validCoordinates(latitude: unknown, longitude: unknown): boolean {
  return (latitude == null && longitude == null) || readCoordinates(latitude, longitude) !== null;
}

export function googleMapsSearch(query: string): string {
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query);
}
