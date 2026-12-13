import { useCallback, useSyncExternalStore } from "react";

/** メディアクエリに合っているかどうか。画面の幅が変わると更新される */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
}

/** PC 向けのレイアウトにする幅。App.css の @media (min-width: 768px) と合わせる */
export const WIDE_SCREEN_QUERY = "(min-width: 768px)";
