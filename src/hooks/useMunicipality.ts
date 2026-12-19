import { useCallback, useEffect, useState } from "react";
import { readMunicipality, saveMunicipality } from "@/lib/resources";

/**
 * The municipality the person lives in, shared by /recursos, /rutes and the passport's flight plan
 * (lib/resources.ts). It stays in this browser: it is never sent anywhere or counted. With `save`
 * off (the example journey, `?demo`) a new choice is shown but not written.
 */
export function useMunicipality(save = true): [string, (id: string) => void] {
  const [value, setValue] = useState("");
  // Read after mounting, so the server render and the first client render agree.
  useEffect(() => setValue(readMunicipality()), []);
  const choose = useCallback(
    (id: string) => {
      setValue(id);
      if (save) saveMunicipality(id);
    },
    [save],
  );
  return [value, choose];
}
