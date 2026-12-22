export interface Category {
  id: string;
  name: string;
  description: string | null;
  image: string | null;
  isActive: boolean;
}

export interface MenuItem {
  name: string;
  description: string | null;
  foodCategory: string;
  image: string | null;
}

export interface PackageManager {
  id: string;
  name: string;
  image: string | null;
  businessName: string | null;
  businessDescription: string | null;
  businessImage: string | null;
}

export interface CateringPackage {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  categoryName?: string | null;
  image: string;
  pricePerPerson: number;
  minGuests: number;
  additionalInfo: string | null;
  isFeatured: boolean;
  isActive: boolean;
  managerId: string;
  manager?: PackageManager | null;
  menuItems: MenuItem[];
  createdAt: string | null;
  updatedAt: string | null;
}

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "preparation"
  | "in_progress"
  | "completed"
  | "rejected"
  | "cancelled";

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export interface BookingCustomer {
  id: string;
  name: string;
  email: string;
  image: string | null;
  businessName: string | null;
}

export interface Booking {
  id: string;
  customerId: string;
  managerId: string;
  packageId: string;
  packageName: string;
  pricePerPerson: number;
  totalAmount: number;
  eventType: string;
  eventDate: string;
  location: string;
  guests: number;
  specialInstructions: string | null;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  reportedAt?: string | null;
  reportReason?: string | null;
  reportedBy?: string | null;
  menuItems: MenuItem[];
  customer?: BookingCustomer | null;
  manager?: BookingCustomer | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface Payment {
  id: string;
  bookingId: string;
  customerId: string;
  managerId: string;
  amount: number;
  currency: string;
  tranId: string;
  gatewayTranId: string | null;
  method: string | null;
  status: PaymentStatus;
  paidAt: string | null;
  refundId?: string | null;
  refundedAt?: string | null;
  packageName?: string | null;
  eventDate?: string | null;
  customer?: BookingCustomer | null;
  manager?: BookingCustomer | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface AppNotification {
  id: string;
  userId: string;
  type: "booking_confirmed" | "booking_rejected" | "booking_cancelled" | "payment_paid" | "payment_refunded" | string;
  title: string;
  body: string | null;
  bookingId: string | null;
  read: boolean;
  createdAt: string | null;
}

export interface AwaitingPaymentBooking {
  id: string;
  packageName: string;
  eventType: string;
  eventDate: string;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  customer: { id: string; name: string; email: string } | null;
  manager: { id: string; name: string; businessName: string | null } | null;
}

export interface MonthlyRevenueRow {
  month: string;
  revenue: number;
  transactions: number;
}

export interface StatusDistributionRow {
  status: BookingStatus;
  count: number;
}

export interface PopularPackageRow {
  packageId: string | null;
  packageName: string | null;
  bookings: number;
}

export interface CustomerStats {
  totalBookings: number;
  pendingRequests: number;
  confirmedBookings: number;
  completedEvents: number;
  totalAmountPaid: number;
  recentBookings: Booking[];
}

export interface ManagerStats {
  totalPackages: number;
  totalBookingRequests: number;
  confirmedBookings: number;
  completedEvents: number;
  totalRevenue: number;
  successfulTransactions: number;
  awaitingPayment: number;
  monthlyRevenue: MonthlyRevenueRow[];
  statusDistribution: StatusDistributionRow[];
  popularPackages: PopularPackageRow[];
}

export interface BookingByManagerRow {
  managerId: string | null;
  managerName: string | null;
  businessName: string | null;
  bookings: number;
}

export interface AdminStats {
  totalCustomers: number;
  totalManagers: number;
  totalPackages: number;
  totalBookings: number;
  totalCompletedEvents: number;
  totalRevenueReceived: number;
  monthlyRevenue: MonthlyRevenueRow[];
  statusDistribution: StatusDistributionRow[];
  popularPackages: PopularPackageRow[];
  bookingsByManager: BookingByManagerRow[];
}

export interface Review {
  id: string;
  bookingId: string;
  packageId: string;
  managerId: string;
  customerId: string;
  rating: number;
  comment: string | null;
  customerName?: string;
  packageName?: string | null;
  createdAt: string | null;
}

export interface PackageListResponse {
  packages: CateringPackage[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
