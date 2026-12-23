import type { MetadataRoute } from 'next';

/**
 * No start_url on purpose. Each phone then opens the page it was saved from:
 * the button for one person, their own helper page for another.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'MindWell', short_name: 'MindWell', display: 'standalone', background_color: '#2b0f2e', theme_color: '#2b0f2e',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }],
  };
}
