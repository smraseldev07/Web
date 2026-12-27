import { authClient, API_URL } from "@/lib/auth-client";

export { API_URL };

export type Role = "user" | "seller" | "admin";
export type SellerStatus = "pending" | "approved" | "rejected" | null;
export type Condition = "new" | "like-new" | "used" | "refurbished";
export type ListingStatus = "pending" | "approved" | "rejected" | "sold" | "active";
export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" | "refunded";
export type PaymentStatus = "unpaid" | "paid" | "failed" | "refunded";

export interface Me {
  id: string;
  name: string;
  email: string;
  image: string | null;
  profileImage?: string | null;
  emailVerified: boolean;
  role: Role;
  sellerStatus: SellerStatus;
  phone?: string;
  address?: string;
  businessName?: string;
  businessDescription?: string;
  isBanned?: boolean;
  wishlist: string[];
  createdAt: string | null;
  updatedAt: string | null;
}

export interface Category {
  id: string;
  _id: string;
  name: string;
  description: string;
  image: string;
  isActive: boolean;
  listingCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Listing {
  id: string;
  _id: string;
  title: string;
  name?: string;
  description: string;
  images: string[];
  image: string | null;
  price: number;
  categoryId: string | null;
  categoryName: string;
  condition: Condition;
  location: string;
  sellerId: string;
  sellerName?: string;
  sellerEmail?: string;
  status: ListingStatus;
  isFeatured: boolean;
  views: number;
  createdAt: string;
  updatedAt: string;
}

export interface ShippingAddress {
  name?: string;
  phone?: string;
  address?: string;
  note?: string;
}

export interface Order {
  id: string;
  _id: string;
  buyerId: string;
  buyerName?: string;
  buyerEmail?: string;
  sellerId: string;
  sellerName?: string;
  listingId: string;
  listingTitle: string;
  listingImage: string | null;
  amount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  shippingAddress?: ShippingAddress;
  transactionId?: string | null;
  stripeCheckoutSessionId?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface Payment {
  id: string;
  _id: string;
  orderId: string;
  buyerId?: string;
  buyerEmail?: string;
  sellerId?: string;
  listingId?: string;
  transactionId: string | null;
  stripeCheckoutSessionId: string;
  stripePaymentIntentId?: string | null;
  amount: number;
  currency: string;
  method?: string;
  status: string;
  createdAt: string;
  verifiedAt?: string | null;
  order?: Order | null;
}

export interface Review {
  id: string;
  _id: string;
  orderId: string;
  reviewerId: string;
  reviewerName?: string;
  sellerId: string;
  listingId: string | null;
  listingTitle?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface SellerApplication {
  id: string;
  _id: string;
  userId: string;
  userName?: string;
  userEmail?: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: "pending" | "approved" | "rejected";
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  _id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: Role;
  sellerStatus: SellerStatus;
  phone?: string;
  address?: string;
  businessName?: string;
  businessDescription?: string;
  isBanned?: boolean;
  createdAt: string | null;
  listingCount?: number;
  productCount?: number;
  orderCount?: number;
  incomingOrderCount?: number;
  salesCount?: number;
}

export interface Paged {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/** Get a Better Auth JWT for the Express API. Returns null when signed out.
 *  One retry guards against serverless cold starts after deployment: the
 *  first token request can fail while the API instance wakes up, which
 *  previously surfaced as a misleading "Please log in again." */
export async function getAccessToken(): Promise<string | null> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const { data, error } = await authClient.token();
      if (!error && data?.token) return data.token;
    } catch {
      /* fall through to the single retry below */
    }
    if (attempt === 0) await new Promise((r) => setTimeout(r, 800));
  }
  return null;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

/**
 * Central API client. Session stability rule: a failed request NEVER clears
 * the Better Auth session/JWT — the token comes from authClient.token() on
 * the live session each time, and ordinary network/payment errors simply
 * surface as ApiError for the UI to retry.
 */
export async function apiFetch<T>(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    auth?: boolean;
    formData?: FormData;
  } = {}
): Promise<T> {
  const headers: Record<string, string> = {};
  if (options.auth !== false) {
    const token = await getAccessToken();
    if (!token) throw new ApiError("Please log in again.", 401);
    headers.Authorization = `Bearer ${token}`;
  } else {
    // Public endpoint: still attach a token when signed in (harmless, and
    // lets optional-auth endpoints know the user) — but never fail for it.
    const token = await getAccessToken().catch(() => null);
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  let body: BodyInit | undefined;
  if (options.formData) {
    body = options.formData;
  } else if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(options.body);
  }
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: options.method || (body ? "POST" : "GET"),
      headers,
      body,
      credentials: "include",
    });
  } catch {
    throw new ApiError("Could not reach the server. Check your connection and try again — you are still signed in.", 0);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(
      (data && typeof data === "object" && "message" in data
        ? String((data as { message: unknown }).message)
        : undefined) || `Request failed (${res.status}).`,
      res.status
    );
  }
  return data as T;
}

export function dashboardPathForRole(role?: string | null, sellerStatus?: string | null): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller") return "/dashboard/seller";
  void sellerStatus;
  return "/dashboard/user";
}

export async function fetchMe(): Promise<Me | null> {
  try {
    const data = await apiFetch<{ user?: Me } & Me>("/api/me");
    return (data.user ?? data) as Me;
  } catch {
    return null;
  }
}

export function formatPrice(value: number, currency = "BDT") {
  return `${currency} ${Number(value || 0).toLocaleString(undefined, {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export const CONDITION_LABELS: Record<Condition, string> = {
  new: "Brand New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished",
};

export const CONDITIONS: Condition[] = ["new", "like-new", "used", "refurbished"];
