"use client";

import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { fbDb, firebaseConfigured } from "./firebase";
import { isAppMode } from "./appMode";
import { trades } from "./trades";
import { defaultWorkTypes } from "./workTypes";

/** Website: active work types from Firestore (Admin > Work Types), falling back to the default list. App: its own trades. */
export function useWorkTypes() {
  const [types, setTypes] = useState<string[]>(defaultWorkTypes);
  useEffect(() => {
    if (isAppMode()) return setTypes(trades.map((t) => t.title));
    if (!firebaseConfigured) return;
    getDocs(collection(fbDb(), "workTypes"))
      .then((snap) => {
        const list = snap.docs
          .map((d) => d.data() as { name: string; active?: boolean; order?: number })
          .filter((d) => d.active !== false && d.name)
          .sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.name.localeCompare(b.name))
          .map((d) => d.name);
        if (list.length) setTypes(list);
      })
      .catch(() => {});
  }, []);
  return types;
}
