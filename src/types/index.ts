export type UserRole = "customer" | "vendor" | "admin";

export type ServiceCategory =
  | "Photography & Videography"
  | "Wedding Venues"
  | "Decoration & Florist"
  | "Catering Services"
  | "Makeup & Styling"
  | "Wedding Fashion";

export type ServiceStatus = "pending" | "approved" | "rejected";
export type BookingStatus = "pending" | "accepted" | "rejected" | "cancelled";

export interface ServiceVendorInfo {
  id: string;
  name: string;
  businessName: string;
  email: string;
  image: string | null;
  isPremium: boolean;
  subscriptionPlan?: "free" | "premium";
}

export interface ServiceItem {
  _id: string;
  vendorId: string;
  serviceName: string;
  category: ServiceCategory;
  description: string;
  price: number;
  location: string;
  images: string[];
  status: ServiceStatus;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
  vendor: ServiceVendorInfo | null;
}

export interface BookingItem {
  _id: string;
  serviceId: string;
  vendorId: string;
  customerId: string;
  eventDate: string;
  eventLocation: string;
  message: string;
  status: BookingStatus;
  createdAt: string;
  updatedAt?: string;
  service: {
    id: string;
    serviceName: string;
    category: string;
    price: number;
    location: string;
    images: string[];
  } | null;
  vendor: {
    id: string;
    name: string;
    businessName: string;
    email: string;
    image: string | null;
    isPremium: boolean;
  } | null;
  customer: {
    id: string;
    name: string;
    email: string;
    image: string | null;
  } | null;
}

export interface TransactionItem {
  _id: string;
  vendorId: string;
  plan: string;
  amount: number;
  currency: string;
  stripeSessionId: string;
  stripeSubscriptionId: string | null;
  status: string;
  createdAt: string;
  vendor?: {
    id: string;
    name: string;
    businessName: string;
    email: string;
    image: string | null;
  } | null;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: UserRole;
  isBlocked: boolean;
  businessName: string;
  subscriptionPlan: "free" | "premium";
  subscriptionExpiresAt: string | null;
  isPremium: boolean;
  createdAt?: string | null;
}

export interface AdminUserItem extends UserProfile {
  stats?: {
    servicesCount: number;
    vendorBookingsCount: number;
    customerBookingsCount: number;
    transactionsCount: number;
  };
}

export interface VendorStats {
  totalServices: number;
  activeServices: number;
  activeSlotCount: number;
  pendingServices: number;
  pendingBookings: number;
  acceptedBookings: number;
  rejectedBookings: number;
  totalBookings: number;
  subscriptionPlan: "free" | "premium";
  subscriptionExpiresAt: string | null;
  maxActiveServices: number | null;
  recentBookings: Array<{
    _id: string;
    eventDate: string;
    eventLocation: string;
    status: BookingStatus;
    createdAt: string;
    service: {
      id: string;
      serviceName: string;
      price: number;
      category: string;
      image: string | null;
    } | null;
    customer: {
      id: string;
      name: string;
      email: string;
      image: string | null;
    } | null;
  }>;
}

export interface CustomerStats {
  totalBookings: number;
  pendingBookings: number;
  acceptedBookings: number;
  rejectedBookings: number;
  cancelledBookings: number;
  recentBookings: Array<{
    _id: string;
    eventDate: string;
    eventLocation: string;
    status: BookingStatus;
    createdAt: string;
    service: {
      id: string;
      serviceName: string;
      price: number;
      category: string;
      image: string | null;
    } | null;
    vendor: {
      id: string;
      name: string;
      businessName: string;
    } | null;
  }>;
}

export interface AdminStats {
  totalUsers: number;
  totalVendors: number;
  totalCustomers: number;
  totalServices: number;
  pendingServices: number;
  totalTransactions: number;
  recentUsers: Array<{
    id: string;
    name: string;
    email: string;
    role: UserRole;
    isBlocked: boolean;
    createdAt: string;
  }>;
  recentPendingServices: Array<{
    id: string;
    serviceName: string;
    category: string;
    price: number;
    location: string;
    createdAt: string;
    vendorName: string;
  }>;
  recentTransactions: Array<{
    id: string;
    plan: string;
    amount: number;
    currency: string;
    status: string;
    createdAt: string;
    vendorName: string;
    vendorEmail: string;
  }>;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
    totalPages?: number;
    activeCount?: number;
    maxActive?: number | null;
    isPremium?: boolean;
  };
}
