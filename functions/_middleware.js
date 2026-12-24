/**
 * Cloudflare Pages middleware: permanent redirects for old and variant
 * E-code URLs (ported from vercel.json). public/_routes.json limits which
 * paths run this; everything else is served as a plain static file.
 */
const E_CODE = /^e?(\d{3,4}[a-z]?)$/i;

// Lettered variants that share one page
const canonicalCode = (code) =>
  code.toLowerCase().replace(/^(472)[a-f]$|^(150)[a-d]$|^(407)a$/, '$1$2$3');

export const redirectPath = (pathname) => {
  if (pathname === '/en' || pathname.startsWith('/en/')) {
    // Collapse leading slashes so /en//host can never become an external URL
    return '/' + pathname.slice(3).replace(/^[/\\]+/, '');
  }

  const ecode = pathname.match(/^\/ecode\/([^/]+)$/);
  if (ecode) {
    const m = ecode[1].match(E_CODE);
    const target = m && `/ecode/${canonicalCode(m[1])}`;
    return target && target !== pathname ? target : null;
  }

  // /e622, /E622, /e622-anything, /halal-check-e622-anything
  const short =
    pathname.match(/^\/e(\d{3,4}[a-z]?)(?:-.*)?$/i) ||
    pathname.match(/^\/halal-check-e(\d{3,4}[a-z]?)-.*$/i);
  return short ? `/ecode/${canonicalCode(short[1])}` : null;
};

export const onRequest = ({ request, next }) => {
  const url = new URL(request.url);
  const target = redirectPath(url.pathname);
  if (!target) return next();
  return new Response(null, { status: 308, headers: { Location: target + url.search } });
};
