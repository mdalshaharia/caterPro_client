"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import type { CateringPackage } from "@/lib/types";
import { PackageForm } from "@/components/manager/PackageForm";

export default function AdminEditPackagePage() {
  const params = useParams();
  const id = String(params.id);
  const [pkg, setPkg] = useState<CateringPackage | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ packages: CateringPackage[] }>("/admin/packages?limit=100")
      .then((data) => setPkg(data.packages.find((p) => p.id === id) ?? null))
      .catch((err: Error) => {
        setError(err.message);
        setPkg(null);
      });
  }, [id]);

  if (pkg === undefined) {
    return <div className="h-64 animate-pulse rounded-lg bg-surface-2" aria-label="Loading package" />;
  }
  if (!pkg) {
    return (
      <p role="alert" className="rounded-sm border border-line bg-surface-2 px-4 py-3 text-sm text-st-failed">
        {error ?? "Package not found."}
      </p>
    );
  }
  return (
    <PackageForm
      initial={pkg}
      redirectTo="/dashboard/admin/packages"
      eyebrowLabel="Admin · Edit package"
    />
  );
}
