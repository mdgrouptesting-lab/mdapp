import { useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { AppState } from "react-native";

/** Runs `load` when the screen is shown, every minute (or `every` ms) while it is visible, and when the app comes back to the front. */
export function usePolling(load: () => void, every = 60000) {
  useFocusEffect(
    useCallback(() => {
      load();
      const visible = () => AppState.currentState === "active" && load();
      const t = setInterval(visible, every);
      const sub = AppState.addEventListener("change", (s) => s === "active" && load());
      return () => {
        clearInterval(t);
        sub.remove();
      };
    }, [load, every]),
  );
}
