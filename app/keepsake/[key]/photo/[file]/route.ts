import { openKeepsakePhoto } from '@/lib/sealedKeepsake';

export const GET = async (_request: Request, { params }: { params: Promise<{ key: string; file: string }> }) => {
  const { key, file } = await params;
  const photo = await openKeepsakePhoto(key, file);
  if (!photo) return new Response('Not found', { status: 404 });
  return new Response(new Uint8Array(photo), {
    headers: {
      'Content-Type': 'image/webp',
      'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
      'X-Robots-Tag': 'noindex, nofollow, noimageindex',
    },
  });
};
