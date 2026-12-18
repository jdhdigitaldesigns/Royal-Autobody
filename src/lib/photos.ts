import type { Vehicle } from '../data/vehicles';

export const photoUrl = (v: Vehicle, n: number) => `/photos/${v.slug}/${n}.svg`;
export const photoUrls = (v: Vehicle) =>
  Array.from({ length: v.photoCount }, (_, i) => photoUrl(v, i + 1));
