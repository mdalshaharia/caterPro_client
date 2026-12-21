"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";

/**
 * shadcn/ui Sonner toast (PRD §Additional 4 — toast notifications), styled to
 * the CaterPro tokens. Mounted once in the root layout; call `toast` from
 * "sonner" anywhere: toast.success("Saved"), toast.error("Failed").
 */
function Toaster(props: ToasterProps) {
  return (
    <Sonner
      position="bottom-right"
      gap={8}
      toastOptions={{
        classNames: {
          toast:
            "group w-auto max-w-[92vw] rounded-lg border border-line bg-surface px-4 py-3 shadow-2 text-ink",
          title: "text-sm font-medium",
          description: "text-sm text-muted",
          actionButton: "bg-accent text-accent-ink hover:brightness-95",
          cancelButton: "bg-surface-2 text-ink hover:bg-surface-2/80",
          closeButton: "bg-surface border-line text-muted hover:text-ink",
        },
      }}
      style={
        {
          "--success": "#2e7d4f",
          "--error": "#b3382c",
          "--warning": "#b7791f",
          "--info": "#2f6f8f",
          "--border-radius": "8px",
        } as React.CSSProperties
      }
      {...props}
    />
  );
}

export { Toaster };
