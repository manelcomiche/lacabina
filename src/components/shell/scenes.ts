import { messages, type PagePath } from "@/lib/i18n";
import type { Variant } from "../three/variants";

/** The scene behind each page, by its Catalan path. A page missing here fails typecheck. */
const VARIANT: Record<PagePath, Variant> = {
  "/": "sky",
  "/punt-de-partida": "runway",
  "/lectura": "cockpit",
  "/capital": "cruise",
  "/destinacio": "horizon",
  "/rutes": "map",
  "/vol": "sim",
  "/taller": "sim",
  "/passaport": "night",
  "/manual": "hangar",
  "/avis-legal": "hangar",
  "/privacitat": "hangar",
  "/transparencia-ia": "hangar",
  "/professionals": "hangar",
  "/recursos": "hangar",
  "/eines-ia": "hangar",
};

/** The scene of a path: its page's, or the open sky for any other (the 404 page). */
export const variantOf = (path: string): Variant => (path in VARIANT ? VARIANT[path as PagePath] : "sky");

/** Reading pages (the blog): plain 2D, never the 3D canvas, whatever the preference. */
export const isReading = (path: string) => path === "/blog" || path.startsWith("/blog/");

/**
 * Text equivalent of each 3D scene (WCAG 1.1.1). The canvas itself is hidden from assistive
 * technology: everything it shows that matters is also in the panel.
 */
export const SCENE_ALT = messages<Record<Variant, string>>({
  ca: {
    sky: "Un avió vola entre núvols per sobre del camp.",
    runway: "L'avió espera a la pista, a punt per enlairar-se.",
    climb: "L'avió s'enlaira i guanya altura.",
    cockpit: "Vista des del seient del pilot. Els indicadors del quadre mostren les mateixes lectures que el panell.",
    cruise: "L'avió vola de creuer amb la llum de la tarda.",
    horizon: "L'avió vola cap a l'horitzó, a la posta de sol.",
    map: "Mapa en relleu amb les rutes que surten d'on ets. Les mateixes rutes es poden triar a la llista del panell.",
    sim: "L'avió vola amb el cel clar mentre practiques.",
    night: "L'avió aparcat a la pista, de nit, sota les estrelles.",
    hangar: "L'avió aparcat davant de l'hangar.",
  },
  en: {
    sky: "A plane flies through clouds above the countryside.",
    runway: "The plane waits on the runway, ready for take-off.",
    climb: "The plane takes off and climbs.",
    cockpit: "View from the pilot's seat. The gauges on the panel show the same readings as the side panel.",
    cruise: "The plane cruises in the afternoon light.",
    horizon: "The plane flies towards the horizon at sunset.",
    map: "A relief map with the routes that start from where you are. The same routes can be chosen from the list in the panel.",
    sim: "The plane flies in a clear sky while you practise.",
    night: "The plane parked on the runway at night, under the stars.",
    hangar: "The plane parked in front of the hangar.",
  },
});
