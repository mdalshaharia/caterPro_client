import type { BookingStatus, PaymentStatus } from "@/lib/types";
import { StatusChip, type StatusTone } from "@/components/ui/StatusChip";

const BOOKING_TONE: Record<BookingStatus, StatusTone> = {
  pending: "pending",
  confirmed: "confirmed",
  preparation: "preparation",
  in_progress: "progress",
  completed: "completed",
  rejected: "failed",
  cancelled: "refunded",
};

const BOOKING_LABELS: Record<BookingStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  preparation: "Preparation",
  in_progress: "In Progress",
  completed: "Completed",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

const PAYMENT_TONE: Record<PaymentStatus, StatusTone> = {
  pending: "pending",
  paid: "paid",
  failed: "failed",
  refunded: "refunded",
};

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  return <StatusChip tone={BOOKING_TONE[status]}>{BOOKING_LABELS[status]}</StatusChip>;
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  // Canonical payment statuses (Pending/Paid/Failed/Refunded). "Awaiting payment"
  // is a derived state for completed bookings only, shown in the stepper/context.
  const label = status.charAt(0).toUpperCase() + status.slice(1);
  return <StatusChip tone={PAYMENT_TONE[status]}>{label}</StatusChip>;
}
