import type { Vehicle } from '../data/vehicles';

// Real cars have photo files; sample cars use drawn placeholder photos.
export const photoUrl = (v: Vehicle, n: number) => v.photos?.[n - 1] ?? `/photos/${v.slug}/${n}.svg`;
export const photoUrls = (v: Vehicle) =>
  Array.from({ length: v.photoCount }, (_, i) => photoUrl(v, i + 1));
