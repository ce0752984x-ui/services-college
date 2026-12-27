// middleware.js — Vercel Edge Middleware
// Tant que maintenance.html existe → toutes les URLs affichent la maintenance.
// Dès que maintenance.html est supprimé du dépôt → le site normal revient, sans rien toucher d'autre.

export const config = {
  matcher:
    '/((?!maintenance\\.html$|favicon\\.ico|robots\\.txt|sitemap\\.xml|.*\\.(?:css|js|mjs|png|jpe?g|gif|svg|ico|webp|woff2?|ttf|otf)$).*)',
};

export default async function middleware(request) {
  const url = new URL('/maintenance.html', request.url);

  try {
    const check = await fetch(url, { method: 'HEAD', cache: 'no-store' });
    if (check.ok) {
      const page = await fetch(url, { cache: 'no-store' });
      const html = await page.text();
      return new Response(html, {
        status: 503,
        headers: {
          'content-type': 'text/html; charset=utf-8',
          'cache-control': 'no-store, max-age=0',
          'retry-after': '3600',
        },
      });
    }
  } catch (_) {
    // Erreur réseau → on laisse passer la requête normale
  }

  // maintenance.html absent → le site s'affiche normalement
  return;
}
