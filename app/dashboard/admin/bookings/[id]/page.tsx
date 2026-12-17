import { BookingDetail } from "@/components/bookings/BookingDetail";

export default async function AdminBookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BookingDetail bookingId={id} variant="admin" />;
}
