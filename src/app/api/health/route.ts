// Liveness probe for the self-hosted image (Docker HEALTHCHECK, Coolify, CI smoke
// test). Deliberately dependency-free: it does not touch the copilot, env vars
// or the network, so it only says "the Node server is up and answering".
// `revision` is the commit the image was built from (APP_REVISION, set by the
// image workflow): the deploy job waits until production answers with its own
// commit. Locally and on Vercel it is "dev".

export const dynamic = "force-dynamic";

export function GET() {
  return Response.json({ ok: true, revision: process.env.APP_REVISION ?? "dev" });
}
