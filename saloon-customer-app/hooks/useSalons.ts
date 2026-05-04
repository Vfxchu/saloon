import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { Salon } from "@/data/salons";

const FALLBACK_IMAGES = [
  require("../assets/images/salon-hero-1.png"),
  require("../assets/images/salon-hero-2.png"),
  require("../assets/images/salon-hero-3.png"),
];

function rowToSalon(row: Record<string, unknown>, index: number): Salon {
  const coverImageUrl = row.cover_image_url as string | null;
  return {
    id: row.id as string,
    name: row.name as string,
    address: (row.address as string) ?? "",
    city: (row.city as string) ?? "",
    area: (row.area as string) ?? (row.city as string) ?? "",
    distance: "",
    rating: (row.rating as number) ?? 0,
    reviewCount: (row.review_count as number) ?? 0,
    priceTier: (row.price_tier as string) ?? "₹₹",
    openNow: (row.is_online as boolean) ?? true,
    closingTime: (row.closing_time as string) ?? "9 PM",
    tags: (row.tags as string[]) ?? [],
    amenities: (row.amenities as string[]) ?? [],
    gender: (row.gender as "unisex" | "male" | "female") ?? "unisex",
    coverImage: coverImageUrl ? undefined : FALLBACK_IMAGES[index % FALLBACK_IMAGES.length],
    coverImageUrl: coverImageUrl ?? undefined,
    images: [],
    services: [],
    stylists: [],
    latitude: (row.lat as number) ?? 0,
    longitude: (row.lng as number) ?? 0,
    phone: (row.phone as string) ?? "",
    about: (row.bio as string) ?? (row.about as string) ?? "",
  };
}

export function useSalons() {
  return useQuery({
    queryKey: ["salons"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("salons")
        .select("*")
        .eq("is_active", true)
        .order("rating", { ascending: false });
      if (error) throw error;
      return (data as Record<string, unknown>[]).map(rowToSalon);
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useSalon(id: string | string[]) {
  const salonId = Array.isArray(id) ? id[0] : id;
  return useQuery({
    queryKey: ["salon", salonId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("salons")
        .select("*, services(*), staff(*)")
        .eq("id", salonId)
        .single();
      if (error) throw error;
      const row = data as Record<string, unknown>;
      const salon = rowToSalon(row, 0);
      type ServiceRow = { id: string; name: string; category: string; price: number; duration: number; description?: string };
      type StaffRow = { id: string; name: string; role: string; rating: number; experience?: string };
      salon.services = ((row.services as ServiceRow[]) ?? []).map((s) => ({
        id: s.id,
        name: s.name,
        category: s.category ?? "Other",
        price: s.price,
        duration: s.duration,
        description: s.description ?? "",
      }));
      salon.stylists = ((row.staff as StaffRow[]) ?? []).map((s) => ({
        id: s.id,
        name: s.name,
        role: s.role ?? "Stylist",
        rating: s.rating ?? 4.5,
        experience: s.experience ?? "",
      }));
      return salon;
    },
    enabled: !!salonId,
    staleTime: 5 * 60 * 1000,
  });
}
