import type { APIRoute, GetStaticPaths } from 'astro';
import { vehicles } from '../../../data/vehicles';
import { photoSvg } from '../../../lib/photo';

export const getStaticPaths: GetStaticPaths = () =>
  vehicles.filter((v) => !v.photos).flatMap((v) =>
    Array.from({ length: v.photoCount }, (_, i) => ({
      params: { slug: v.slug, n: String(i + 1) },
      props: { v, index: i },
    })),
  );

export const GET: APIRoute = ({ props }) =>
  new Response(photoSvg(props.v, props.index), {
    headers: { 'Content-Type': 'image/svg+xml' },
  });
