// Retired. No password sign-in, repository writes, bindings or upstream requests.
export default {
  fetch() {
    return new Response(null, {
      status: 410,
      headers: {
        "Cache-Control": "private, no-store",
        "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "X-Robots-Tag": "noindex, nofollow"
      }
    });
  }
};
