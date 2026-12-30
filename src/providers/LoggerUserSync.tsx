"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { logger } from "@/lib/logging";

/** Keeps the logger's user (id + role only) in step with the NextAuth session. */
export function LoggerUserSync() {
  const { data: session, status } = useSession();
  const id = session?.user?._id;
  const role = session?.user?.role;

  useEffect(() => {
    if (status === "loading") return;
    logger.setUser(id ? { id, role: role?.toString() } : null);
  }, [id, role, status]);

  return null;
}
