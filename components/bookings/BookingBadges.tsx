import type { BookingStatus, PaymentStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<BookingStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-brand-50 text-brand-800",
  preparation: "bg-sky-100 text-sky-800",
  in_progress: "bg-violet-100 text-violet-800",
  completed: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-100 text-red-800",
  cancelled: "bg-stone-200 text-stone-600",
};

const STATUS_LABELS: Record<BookingStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  preparation: "Preparation",
  in_progress: "In Progress",
  completed: "Completed",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

const PAYMENT_STYLES: Record<PaymentStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  paid: "bg-emerald-100 text-emerald-800",
  failed: "bg-red-100 text-red-800",
  refunded: "bg-stone-200 text-stone-600",
};

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", STATUS_STYLES[status])}>
      {STATUS_LABELS[status]}
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const label =
    status === "pending" ? "Awaiting Payment" : status.charAt(0).toUpperCase() + status.slice(1);
  return (
    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", PAYMENT_STYLES[status])}>
      {label}
    </span>
  );
}
