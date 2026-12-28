import type { Vehicle } from '../data/vehicles';

export const photoUrl = (v: Vehicle, n: number) => v.photos[n - 1] ?? '';
export const photoUrls = (v: Vehicle) => v.photos;
