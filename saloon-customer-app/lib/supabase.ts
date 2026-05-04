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

export type Database = {
  public: {
    Tables: {
      salons: { Row: SalonRow };
      staff: { Row: StaffRow };
      services: { Row: ServiceRow };
      bookings: { Row: BookingRow };
      home_bookings: { Row: HomeBookingRow };
      home_providers: { Row: HomeProviderRow };
      home_packages: { Row: HomePackageRow };
      reviews: { Row: ReviewRow };
      messages: { Row: MessageRow };
      favorites: { Row: FavoriteRow };
      saved_hairstyles: { Row: SavedHairstyleRow };
      user_profiles: { Row: UserProfileRow };
    };
  };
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
  gender: "male" | "female" | "unisex";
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
  salon_type: "mens" | "womens" | "unisex";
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
  status: "upcoming" | "confirmed" | "in_progress" | "completed" | "cancelled" | "no_show" | "walk_in";
  notes: string;
  type: "salon" | "home";
  address: string | null;
  created_at: string;
};

export type HomeBookingRow = {
  id: string;
  booking_code: string;
  customer_id: string | null;
  provider_id: string | null;
  date: string;
  time: string;
  address: string;
  services: Array<{ name: string; price: number; duration: number }>;
  total_price: number;
  total_duration: number;
  status: "upcoming" | "confirmed" | "completed" | "cancelled";
  notes: string;
  created_at: string;
};

export type HomeProviderRow = {
  id: string;
  owner_id: string;
  name: string;
  category: string | null;
  base_price: number;
  rating: number;
  review_count: number;
  location: string | null;
  city: string | null;
  photo_url: string | null;
  bio: string | null;
  availability_days: string[];
  travel_radius: number;
  is_active: boolean;
  created_at: string;
};

export type HomePackageRow = {
  id: string;
  provider_id: string;
  name: string;
  price: number;
  duration: number;
  description: string | null;
  is_active: boolean;
  created_at: string;
};

export type ReviewRow = {
  id: string;
  customer_id: string | null;
  entity_id: string;
  entity_type: "salon" | "provider";
  rating: number;
  text: string | null;
  reviewer_name: string | null;
  gender_label: string | null;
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

export type FavoriteRow = {
  id: string;
  customer_id: string;
  entity_id: string;
  entity_type: "salon" | "provider";
  created_at: string;
};

export type SavedHairstyleRow = {
  id: string;
  customer_id: string;
  style_name: string | null;
  description: string | null;
  uri: string | null;
  created_at: string;
};

export type UserProfileRow = {
  id: string;
  role: "customer" | "owner" | "freelancer";
  name: string | null;
  phone: string | null;
  gender: string | null;
  language: string;
  city: string | null;
  service_preferences: string[];
  visit_frequency: string | null;
  notifications_enabled: boolean;
  created_at: string;
};
