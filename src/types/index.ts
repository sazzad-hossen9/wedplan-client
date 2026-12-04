export type TUserRole = "customer" | "vendor" | "admin";

export type TServiceCategory =
  | "Photography & Videography"
  | "Wedding Venues"
  | "Decoration & Florist"
  | "Catering Services"
  | "Makeup & Styling"
  | "Wedding Fashion";

export type TServiceStatus = "pending" | "approved" | "rejected";
export type TBookingStatus = "pending" | "accepted" | "rejected" | "cancelled";

export type TServiceVendor = {
  id: string;
  name: string;
  businessName: string;
  email: string;
  image: string | null;
  isPremium: boolean;
  subscriptionPlan?: "free" | "premium";
};

export type TService = {
  _id: string;
  vendorId: string;
  serviceName: string;
  category: TServiceCategory;
  description: string;
  price: number;
  location: string;
  images: string[];
  status: TServiceStatus;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
  vendor: TServiceVendor | null;
};

export type TBooking = {
  _id: string;
  serviceId: string;
  vendorId: string;
  customerId: string;
  eventDate: string;
  eventLocation: string;
  message: string;
  status: TBookingStatus;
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
};

export type TTransaction = {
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
};

export type TUserProfile = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: TUserRole;
  isBlocked: boolean;
  businessName: string;
  subscriptionPlan: "free" | "premium";
  subscriptionExpiresAt: string | null;
  isPremium: boolean;
  createdAt?: string | null;
};

export type TAdminUser = TUserProfile & {
  stats?: {
    servicesCount: number;
    vendorBookingsCount: number;
    customerBookingsCount: number;
    transactionsCount: number;
  };
};

export type TVendorStats = {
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
    status: TBookingStatus;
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
};

export type TCustomerStats = {
  totalBookings: number;
  pendingBookings: number;
  acceptedBookings: number;
  rejectedBookings: number;
  cancelledBookings: number;
  recentBookings: Array<{
    _id: string;
    eventDate: string;
    eventLocation: string;
    status: TBookingStatus;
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
};

export type TAdminStats = {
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
    role: TUserRole;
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
};

export type TSubscriptionInfo = {
  subscriptionPlan: "free" | "premium";
  subscriptionExpiresAt: string | null;
  isPremium: boolean;
  hasStripeSubscription: boolean;
  transactions: Array<{
    _id: string;
    plan: string;
    amount: number;
    currency: string;
    stripeSessionId: string;
    status: string;
    createdAt: string;
  }>;
};

export type TPaymentSessionStatus = {
  confirmed: boolean;
  subscriptionPlan: "free" | "premium";
  subscriptionExpiresAt: string | null;
  transaction: {
    _id: string;
    plan: string;
    amount: number;
    currency: string;
    status: string;
    createdAt: string;
  } | null;
};

export type TTestimonial = {
  _id: string;
  userId: string | null;
  name: string;
  roleLabel: string;
  image: string | null;
  rating: number;
  quote: string;
  createdAt: string | null;
};

export type TCommonApiResponse<T> = {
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
};

// Keep legacy aliases so every existing import stays compatible
export type UserRole = TUserRole;
export type ServiceCategory = TServiceCategory;
export type ServiceStatus = TServiceStatus;
export type BookingStatus = TBookingStatus;
export type ServiceVendorInfo = TServiceVendor;
export type ServiceItem = TService;
export type BookingItem = TBooking;
export type TransactionItem = TTransaction;
export type UserProfile = TUserProfile;
export type AdminUserItem = TAdminUser;
export type VendorStats = TVendorStats;
export type CustomerStats = TCustomerStats;
export type AdminStats = TAdminStats;
export type ApiResponse<T> = TCommonApiResponse<T>;
