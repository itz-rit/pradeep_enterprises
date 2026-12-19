const config = {
  devIndicators: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: Object.entries({
          "X-Content-Type-Options": "nosniff",
          "X-Frame-Options": "DENY",
          "Referrer-Policy": "same-origin",
          "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
          "Content-Security-Policy":
            "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'",
        }).map(([key, value]) => ({ key, value })),
      },
    ];
  },
};

export default config;
