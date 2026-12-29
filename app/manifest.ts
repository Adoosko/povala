import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Povala, denná hra', short_name: 'Povala', lang: 'sk', description: 'Každý deň nové hádanky na babkinej povale.',
    start_url: '/', display: 'standalone', background_color: '#1c0f1f', theme_color: '#1c0f1f',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
