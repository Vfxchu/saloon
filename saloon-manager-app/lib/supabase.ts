import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export type BookingRow = {
  id: string;
  booking_code: string;
  customer_id: string | null;
  salon_id: string | null;
  stylist_id: string | null;
  customer_name: string | null;
  customer_phone: string | null;
  date: string;
  start_time: string;
  end_time: string | null;
  duration: number;
  services: Array<{ name: string; price: number; duration: number }>;
  total_price: number;
  status: string;
  notes: string;
  type: "salon" | "home";
  address: string | null;
  created_at: string;
};

export type SalonRow = {
  id: string;
  owner_id: string;
  name: string;
  address: string | null;
  area: string | null;
  city: string | null;
  lat: number | null;
  lng: number | null;
  phone: string | null;
  rating: number;
  review_count: number;
  price_tier: string;
  gender: string;
  tags: string[];
  amenities: string[];
  cover_image_url: string | null;
  gallery_urls: string[];
  about: string | null;
  open_now: boolean;
  closing_time: string | null;
  slot_duration: number;
  parallel_capacity: number;
  break_duration: number;
  bio: string | null;
  is_online: boolean;
  is_active: boolean;
  hours: Record<string, { open: boolean; start: string; end: string }> | null;
  total_staff: number;
  salon_type: string;
  notification_count: number;
  created_at: string;
};

export type StaffRow = {
  id: string;
  salon_id: string;
  name: string;
  role: string | null;
  rating: number;
  experience: string | null;
  phone: string | null;
  specializations: string[];
  joined_date: string | null;
  is_active: boolean;
  photo_url: string | null;
  created_at: string;
};

export type ServiceRow = {
  id: string;
  salon_id: string;
  name: string;
  category: string | null;
  price: number;
  duration: number;
  description: string | null;
  is_active: boolean;
  created_at: string;
};

export type MessageRow = {
  id: string;
  conversation_id: string;
  sender_id: string | null;
  sender_type: "customer" | "owner";
  text: string;
  created_at: string;
  read_at: string | null;
};

export type ProductRow = {
  id: string;
  salon_id: string;
  name: string;
  category: string | null;
  brand: string | null;
  stock: number;
  low_stock_threshold: number;
  unit_price: number;
  cost_price: number;
  unit: string;
  created_at: string;
};

export type LeaveRow = {
  id: string;
  employee_id: string;
  start_date: string;
  end_date: string;
  reason: string | null;
  status: "approved" | "pending" | "rejected";
  created_at: string;
};
