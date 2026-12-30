"use client";

import { useEffect } from "react";
import { logger } from "@/lib/logging";

// Last-resort boundary: replaces the root layout, so it must render its own <html>/<body>.
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    logger.error("Unhandled application error", error, { digest: error.digest });
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          fontFamily: "system-ui, sans-serif",
          display: "flex",
          minHeight: "100vh",
          alignItems: "center",
          justifyContent: "center",
          margin: 0,
          padding: 16,
        }}
      >
        <div style={{ textAlign: "center", maxWidth: 420 }}>
          <h2 style={{ color: "#dc2626", margin: 0 }}>Something went wrong</h2>
          <p style={{ color: "#4b5563" }}>An unexpected error has occurred.</p>
          {error.digest && <p style={{ color: "#6b7280", fontSize: 14 }}>Error Code: {error.digest}</p>}
          <button
            onClick={reset}
            style={{
              marginTop: 8,
              padding: "8px 16px",
              background: "#dc2626",
              color: "white",
              border: 0,
              borderRadius: 8,
              cursor: "pointer",
            }}
          >
            Try Again
          </button>
        </div>
      </body>
    </html>
  );
}
