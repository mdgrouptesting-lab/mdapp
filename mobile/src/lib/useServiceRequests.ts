import { collection, onSnapshot, query, where } from "firebase/firestore";
import { useEffect, useState } from "react";
import { db } from "./firebase";
import type { ServiceRequest } from "./types";
import { toDate } from "./utils";

/** Live list of problem reports: the client's own, or the ones assigned to a worker. Newest first. */
export function useServiceRequests(field: "clientId" | "assignedWorkerId", uid: string) {
  const [list, setList] = useState<ServiceRequest[] | null>(null);
  useEffect(() => {
    const at = (r: ServiceRequest) => toDate(field === "clientId" ? r.createdAt : r.updatedAt)?.getTime() || 0;
    return onSnapshot(
      query(collection(db, "serviceRequests"), where(field, "==", uid)),
      (snap) => setList(snap.docs.map((d) => ({ ...d.data(), id: d.id }) as ServiceRequest).sort((a, b) => at(b) - at(a))),
      () => setList([]),
    );
  }, [field, uid]);
  return list;
}
