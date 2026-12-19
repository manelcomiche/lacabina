import { BlockList, isIP } from "node:net";

/**
 * Cloudflare's edge ranges, from https://www.cloudflare.com/ips-v4 and
 * https://www.cloudflare.com/ips-v6 (copied 2026-11-01). Re-check them when
 * Cloudflare announces a change: a missing range would make its edge address
 * look like the visitor in Cloudflare mode.
 */
const CLOUDFLARE_RANGES = [
  "173.245.48.0/20", "103.21.244.0/22", "103.22.200.0/22", "103.31.4.0/22", "141.101.64.0/18",
  "108.162.192.0/18", "190.93.240.0/20", "188.114.96.0/20", "197.234.240.0/22", "198.41.128.0/17",
  "162.158.0.0/15", "104.16.0.0/13", "104.24.0.0/14", "172.64.0.0/13", "131.0.72.0/22",
  "2400:cb00::/32", "2606:4700::/32", "2803:f800::/32", "2405:b500::/32", "2405:8100::/32",
  "2a06:98c0::/29", "2c0f:f248::/32",
];

/** Private, loopback, link-local and CGNAT: an internal hop, never a visitor. */
const PRIVATE_RANGES = [
  "10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16", "127.0.0.0/8", "169.254.0.0/16", "100.64.0.0/10",
  "::1/128", "fc00::/7", "fe80::/10",
];

/** Entries looked at, from the right. A huge header costs no more than this. */
const MAX_ENTRIES = 20;

const notVisitor = new BlockList();
for (const cidr of [...CLOUDFLARE_RANGES, ...PRIVATE_RANGES]) {
  const [net, bits] = cidr.split("/");
  notVisitor.addSubnet(net, Number(bits), isIP(net) === 6 ? "ipv6" : "ipv4");
}

/** A bare IP literal (IPv4-mapped IPv6 normalised to IPv4), or null. */
function parseEntry(entry: string): { ip: string; family: "ipv4" | "ipv6" } | null {
  let ip = entry.trim();
  const mapped = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/i.exec(ip);
  if (mapped) ip = mapped[1];
  // Rejects `unknown`, garbage, `1.2.3.4:5678`, `[2001:db8::1]` and zone ids.
  const v = isIP(ip);
  if (v === 0 || ip.includes("%")) return null;
  return { ip, family: v === 4 ? "ipv4" : "ipv6" };
}

/**
 * The visitor's IP from an `X-Forwarded-For` value: the right-most entry that
 * is neither a Cloudflare address nor a private/loopback/link-local one, or
 * `null` when none qualifies.
 *
 * How requests reach the app (Coolify, Traefik first on the server):
 *   · Cloudflare mode: visitor → Cloudflare → Traefik → app. XFF arrives as
 *     `<visitor>, <cloudflare edge>`: the edge is skipped, the visitor is next.
 *   · Direct mode (the LaLiga toggle): visitor → Traefik → app. Traefik drops
 *     what the client sent and appends the socket, so the visitor is the only
 *     entry.
 *   · No proxy (local dev): Next.js fills XFF from the socket only when the
 *     request has none (`??=` in its base server), so the loopback is skipped
 *     and this returns null.
 * Right-most, because every proxy APPENDS: the entries on the left are the
 * ones a client can write. `CF-Connecting-IP`, `True-Client-IP` and
 * `X-Real-IP` are deliberately not read: in direct mode the first two are
 * whatever the client sends, and in Cloudflare mode the last is the edge.
 */
export function clientIpFromForwardedFor(xff: string | null | undefined): string | null {
  if (!xff) return null;
  const entries = xff.split(",").slice(-MAX_ENTRIES);
  for (let i = entries.length - 1; i >= 0; i--) {
    const parsed = parseEntry(entries[i]);
    if (!parsed) continue;
    if (notVisitor.check(parsed.ip, parsed.family)) continue;
    return parsed.ip;
  }
  return null;
}
