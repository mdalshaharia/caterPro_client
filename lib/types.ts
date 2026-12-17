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
  packageName?: string | null;
  eventDate?: string | null;
  customer?: BookingCustomer | null;
  manager?: BookingCustomer | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface PackageListResponse {
  packages: CateringPackage[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
