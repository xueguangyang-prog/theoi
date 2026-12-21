export interface Env {
  // D1 and R2 bindings will be added after their Cloudflare resources are provisioned.
}

export default {
  async fetch(request: Request, _env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/health") {
      return Response.json({
        status: "ok",
        service: "theoi",
        timestamp: new Date().toISOString()
      });
    }

    return Response.json(
      { error: "Not Found" },
      { status: 404 }
    );
  }
} satisfies ExportedHandler<Env>;
