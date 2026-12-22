import { Check } from "lucide-react";
import type { Booking } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * §7.8 — horizontal event progress stepper:
 * Confirmed → Preparation → In Progress → Completed, then a payment step
 * (Awaiting payment → Paid). Display-only; state comes from the server booking.
 * Rendered by BookingDetail for every role variant.
 */
const EVENT_STEPS = ["Confirmed", "Preparation", "In Progress", "Completed"] as const;

type StepState = "done" | "current" | "upcoming" | "failed";

function eventStepStates(booking: Booking): StepState[] {
  const order: Booking["status"][] = ["confirmed", "preparation", "in_progress", "completed"];
  const currentIndex = order.indexOf(booking.status);
  return EVENT_STEPS.map((_, i) => {
    if (currentIndex === -1) return "upcoming"; // pending — nothing confirmed yet
    if (i < currentIndex) return "done";
    if (i === currentIndex) return booking.status === "completed" ? "done" : "current";
    return "upcoming";
  });
}

export function BookingStepper({ booking }: { booking: Booking }) {
  if (booking.status === "rejected" || booking.status === "cancelled") return null;

  const paymentState: StepState =
    booking.paymentStatus === "paid"
      ? "done"
      : booking.paymentStatus === "failed" || booking.paymentStatus === "refunded"
        ? "failed"
        : "upcoming";
  const paymentLabel =
    booking.paymentStatus === "paid"
      ? "Paid"
      : booking.paymentStatus === "failed"
        ? "Payment failed"
        : booking.paymentStatus === "refunded"
          ? "Refunded — pay again"
          : booking.status === "completed"
            ? "Awaiting payment"
            : "Payment after completion";

  const steps = [
    ...EVENT_STEPS.map((label, i) => ({ label, state: eventStepStates(booking)[i] })),
    { label: paymentLabel, state: paymentState },
  ];

  return (
    <div className="mt-7 border-t border-line pt-6">
      <ol className="flex items-start" aria-label="Booking progress">
        {steps.map((step, i) => (
          <li
            key={step.label}
            className={cn("flex flex-col items-center", i < steps.length - 1 && "flex-1")}
            aria-current={step.state === "current" ? "step" : undefined}
          >
            <div className="flex w-full items-center">
              {i > 0 && (
                <span
                  aria-hidden
                  className={cn("h-px flex-1", steps[i - 1].state === "done" ? "bg-accent" : "bg-line")}
                />
              )}
              <span
                aria-hidden
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-medium",
                  step.state === "done" && "border-accent bg-accent text-accent-ink",
                  step.state === "current" && "border-accent bg-surface text-accent ring-2 ring-accent/25",
                  step.state === "upcoming" && "border-line bg-surface text-muted",
                  step.state === "failed" && "border-st-failed bg-surface text-st-failed",
                )}
              >
                {step.state === "done" ? (
                  <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                ) : (
                  <span className="font-mono tabular-nums">{i + 1}</span>
                )}
              </span>
              {i < steps.length - 1 && (
                <span
                  aria-hidden
                  className={cn("h-px flex-1", step.state === "done" ? "bg-accent" : "bg-line")}
                />
              )}
            </div>
            <span
              className={cn(
                "mt-2 px-1 text-center text-[11px] leading-tight",
                step.state === "done" && "font-medium text-ink",
                step.state === "current" && "font-medium text-accent",
                step.state === "upcoming" && "text-muted",
                step.state === "failed" && "font-medium text-st-failed",
              )}
            >
              {step.label}
            </span>
            <span className="sr-only">
              {step.state === "done" ? "completed" : step.state === "current" ? "current step" : step.state === "failed" ? "needs attention" : "upcoming"}
            </span>
          </li>
        ))}
      </ol>
      {booking.status === "pending" && (
        <p className="mt-3 text-xs text-muted">Waiting for the catering team to confirm your request.</p>
      )}
    </div>
  );
}
