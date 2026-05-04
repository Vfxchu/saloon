import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { Session } from "@supabase/supabase-js";
import { HomeServiceCategory } from "@/data/homeServices";
import { supabase } from "@/lib/supabase";

interface UserProfile {
  name: string;
  phone: string;
  gender: string;
  language: string;
  city: string;
  servicePreferences: string[];
  visitFrequency: string;
  notificationsEnabled: boolean;
}

interface Booking {
  id: string;
  salonId: string;
  salonName: string;
  salonImage: string;
  services: { name: string; price: number; duration: number }[];
  date: string;
  time: string;
  stylist: string;
  status: "upcoming" | "completed" | "cancelled";
  totalPrice: number;
  totalDuration: number;
  bookingCode: string;
}

interface HomeBooking {
  id: string;
  providerId: string;
  providerName: string;
  category: string;
  services: { name: string; price: number; duration: number }[];
  date: string;
  time: string;
  address: string;
  status: "upcoming" | "completed" | "cancelled";
  totalPrice: number;
  totalDuration: number;
  bookingCode: string;
}

export interface Review {
  id: string;
  entityId: string;
  entityType: "salon" | "provider";
  rating: number;
  text: string;
  genderLabel: string;
  reviewerName: string;
  date: string;
}

export interface ChatThread {
  id: string;
  entityId: string;
  entityType: "salon" | "provider";
  name: string;
  lastMessage: string;
  lastTime: number;
  unread: number;
}

export interface SavedHairstyle {
  id: string;
  uri: string;
  styleName: string;
  description: string;
  savedAt: number;
}

interface AppContextValue {
  user: UserProfile | null;
  isOnboarded: boolean;
  favorites: string[];
  homeServiceFavorites: string[];
  bookings: Booking[];
  homeBookings: HomeBooking[];
  reviews: Review[];
  chatThreads: ChatThread[];
  savedHairstyles: SavedHairstyle[];
  lastHomeServiceCategory: HomeServiceCategory | "all";
  lastSalonCategory: string;
  session: Session | null;
  setUser: (user: UserProfile) => void;
  completeOnboarding: (profile: UserProfile) => void;
  toggleFavorite: (salonId: string) => void;
  toggleHomeServiceFavorite: (providerId: string) => void;
  addBooking: (booking: Booking) => void;
  cancelBooking: (bookingId: string) => void;
  addHomeBooking: (booking: HomeBooking) => void;
  cancelHomeBooking: (bookingId: string) => void;
  addReview: (review: Review) => void;
  upsertChatThread: (t: Omit<ChatThread, "id">) => void;
  markChatRead: (entityId: string) => void;
  addSavedHairstyle: (h: Omit<SavedHairstyle, "id" | "savedAt">) => void;
  removeSavedHairstyle: (id: string) => void;
  setLastHomeServiceCategory: (category: HomeServiceCategory | "all") => void;
  setLastSalonCategory: (category: string) => void;
  signOut: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_KEYS = {
  ONBOARDED: "@saloon/onboarded",
  CHAT_THREADS: "@saloon/chatThreads",
  LAST_HOME_SERVICE_CATEGORY: "@saloon/lastHomeServiceCategory",
  LAST_SALON_CATEGORY: "@saloon/lastSalonCategory",
};

function rowToBooking(row: Record<string, unknown>): Booking {
  const dbStatus = row.status as string;
  let status: Booking["status"] = "upcoming";
  if (dbStatus === "completed") status = "completed";
  else if (dbStatus === "cancelled" || dbStatus === "no_show") status = "cancelled";

  const salons = row.salons as Record<string, unknown> | null;
  return {
    id: row.id as string,
    salonId: row.salon_id as string,
    salonName: (salons?.name as string) ?? "",
    salonImage: (salons?.cover_image_url as string) ?? "",
    services: Array.isArray(row.services) ? row.services : [],
    date: row.date as string,
    time: row.start_time as string,
    stylist: "",
    status,
    totalPrice: (row.total_price as number) ?? 0,
    totalDuration: (row.duration as number) ?? 0,
    bookingCode: (row.booking_code as string) ?? "",
  };
}

function rowToHomeBooking(row: Record<string, unknown>): HomeBooking {
  const providers = row.home_providers as Record<string, unknown> | null;
  return {
    id: row.id as string,
    providerId: row.provider_id as string,
    providerName: (providers?.name as string) ?? "",
    category: "",
    services: Array.isArray(row.services) ? row.services : [],
    date: row.date as string,
    time: row.time as string,
    address: (row.address as string) ?? "",
    status: row.status as HomeBooking["status"],
    totalPrice: (row.total_price as number) ?? 0,
    totalDuration: (row.total_duration as number) ?? 0,
    bookingCode: (row.booking_code as string) ?? "",
  };
}

function rowToReview(row: Record<string, unknown>): Review {
  const createdAt = row.created_at as string | undefined;
  return {
    id: row.id as string,
    entityId: row.entity_id as string,
    entityType: row.entity_type as Review["entityType"],
    rating: row.rating as number,
    text: (row.text as string) ?? "",
    genderLabel: (row.gender_label as string) ?? "",
    reviewerName: (row.reviewer_name as string) ?? "",
    date: createdAt?.split("T")[0] ?? "",
  };
}

function rowToHairstyle(row: Record<string, unknown>): SavedHairstyle {
  return {
    id: row.id as string,
    uri: (row.uri as string) ?? "",
    styleName: (row.style_name as string) ?? "",
    description: (row.description as string) ?? "",
    savedAt: new Date(row.created_at as string).getTime(),
  };
}

export function AppProvider({
  children,
  session,
}: {
  children: React.ReactNode;
  session: Session | null;
}) {
  const [user, setUserState] = useState<UserProfile | null>(null);
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [homeServiceFavorites, setHomeServiceFavorites] = useState<string[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [homeBookings, setHomeBookings] = useState<HomeBooking[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [chatThreads, setChatThreads] = useState<ChatThread[]>([]);
  const [savedHairstyles, setSavedHairstyles] = useState<SavedHairstyle[]>([]);
  const [lastHomeServiceCategory, setLastHomeServiceCategoryState] = useState<HomeServiceCategory | "all">("all");
  const [lastSalonCategory, setLastSalonCategoryState] = useState<string>("all");

  useEffect(() => {
    async function loadPrefs() {
      const [onboardedData, chatData, lastHSCat, lastSalonCat] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.ONBOARDED),
        AsyncStorage.getItem(STORAGE_KEYS.CHAT_THREADS),
        AsyncStorage.getItem(STORAGE_KEYS.LAST_HOME_SERVICE_CATEGORY),
        AsyncStorage.getItem(STORAGE_KEYS.LAST_SALON_CATEGORY),
      ]);
      if (onboardedData) setIsOnboarded(JSON.parse(onboardedData));
      if (chatData) setChatThreads(JSON.parse(chatData));
      if (lastHSCat) setLastHomeServiceCategoryState(JSON.parse(lastHSCat));
      if (lastSalonCat) setLastSalonCategoryState(JSON.parse(lastSalonCat));
    }
    loadPrefs();
  }, []);

  useEffect(() => {
    if (!session) {
      setBookings([]);
      setHomeBookings([]);
      setFavorites([]);
      setHomeServiceFavorites([]);
      setReviews([]);
      setSavedHairstyles([]);
      setUserState(null);
      return;
    }

    const uid = session.user.id;

    supabase
      .from("user_profiles")
      .select("*")
      .eq("id", uid)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) return;
        setUserState({
          name: (data.name as string) ?? "",
          phone: (data.phone as string) ?? "",
          gender: (data.gender as string) ?? "",
          language: (data.language as string) ?? "en",
          city: (data.city as string) ?? "",
          servicePreferences: (data.service_preferences as string[]) ?? [],
          visitFrequency: (data.visit_frequency as string) ?? "",
          notificationsEnabled: (data.notifications_enabled as boolean) ?? true,
        });
        if (data.name) {
          setIsOnboarded(true);
          AsyncStorage.setItem(STORAGE_KEYS.ONBOARDED, "true");
        }
      });

    supabase
      .from("bookings")
      .select("*, salons(name, cover_image_url)")
      .eq("customer_id", uid)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (data) setBookings((data as Record<string, unknown>[]).map(rowToBooking));
      });

    supabase
      .from("home_bookings")
      .select("*, home_providers(name)")
      .eq("customer_id", uid)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (data) setHomeBookings((data as Record<string, unknown>[]).map(rowToHomeBooking));
      });

    supabase
      .from("favorites")
      .select("entity_id, entity_type")
      .eq("customer_id", uid)
      .then(({ data }) => {
        if (data) {
          setFavorites(
            data.filter((f) => f.entity_type === "salon").map((f) => f.entity_id as string)
          );
          setHomeServiceFavorites(
            data.filter((f) => f.entity_type === "provider").map((f) => f.entity_id as string)
          );
        }
      });

    supabase
      .from("reviews")
      .select("*")
      .eq("customer_id", uid)
      .then(({ data }) => {
        if (data) setReviews((data as Record<string, unknown>[]).map(rowToReview));
      });

    supabase
      .from("saved_hairstyles")
      .select("*")
      .eq("customer_id", uid)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (data) setSavedHairstyles((data as Record<string, unknown>[]).map(rowToHairstyle));
      });

    const channel = supabase
      .channel(`cust_bookings_${uid}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "bookings", filter: `customer_id=eq.${uid}` },
        (payload) => {
          setBookings((prev) =>
            prev.map((b) =>
              b.id === (payload.new as Record<string, unknown>).id
                ? { ...b, status: rowToBooking(payload.new as Record<string, unknown>).status }
                : b
            )
          );
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [session?.user.id]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    await Promise.all([
      AsyncStorage.removeItem(STORAGE_KEYS.ONBOARDED),
      AsyncStorage.removeItem(STORAGE_KEYS.CHAT_THREADS),
    ]);
    setUserState(null);
    setIsOnboarded(false);
    setChatThreads([]);
  }, []);

  const setUser = useCallback(
    (profile: UserProfile) => {
      setUserState(profile);
      if (session) {
        supabase.from("user_profiles").upsert({
          id: session.user.id,
          name: profile.name,
          phone: profile.phone,
          gender: profile.gender,
          language: profile.language,
          city: profile.city,
          service_preferences: profile.servicePreferences,
          visit_frequency: profile.visitFrequency,
          notifications_enabled: profile.notificationsEnabled,
        });
      }
    },
    [session]
  );

  const completeOnboarding = useCallback(
    (profile: UserProfile) => {
      setUserState(profile);
      setIsOnboarded(true);
      AsyncStorage.setItem(STORAGE_KEYS.ONBOARDED, "true");
      if (session) {
        supabase.from("user_profiles").upsert({
          id: session.user.id,
          role: "customer",
          name: profile.name,
          phone: profile.phone,
          gender: profile.gender,
          language: profile.language,
          city: profile.city,
          service_preferences: profile.servicePreferences,
          visit_frequency: profile.visitFrequency,
          notifications_enabled: profile.notificationsEnabled,
        });
      }
    },
    [session]
  );

  const toggleFavorite = useCallback(
    (salonId: string) => {
      setFavorites((prev) => {
        const isFav = prev.includes(salonId);
        const next = isFav ? prev.filter((id) => id !== salonId) : [...prev, salonId];
        if (session) {
          if (isFav) {
            supabase
              .from("favorites")
              .delete()
              .eq("customer_id", session.user.id)
              .eq("entity_id", salonId)
              .eq("entity_type", "salon");
          } else {
            supabase.from("favorites").insert({
              customer_id: session.user.id,
              entity_id: salonId,
              entity_type: "salon",
            });
          }
        }
        return next;
      });
    },
    [session]
  );

  const toggleHomeServiceFavorite = useCallback(
    (providerId: string) => {
      setHomeServiceFavorites((prev) => {
        const isFav = prev.includes(providerId);
        const next = isFav ? prev.filter((id) => id !== providerId) : [...prev, providerId];
        if (session) {
          if (isFav) {
            supabase
              .from("favorites")
              .delete()
              .eq("customer_id", session.user.id)
              .eq("entity_id", providerId)
              .eq("entity_type", "provider");
          } else {
            supabase.from("favorites").insert({
              customer_id: session.user.id,
              entity_id: providerId,
              entity_type: "provider",
            });
          }
        }
        return next;
      });
    },
    [session]
  );

  const addBooking = useCallback(
    (booking: Booking) => {
      setBookings((prev) => [booking, ...prev]);
      if (!session) return;
      supabase
        .from("bookings")
        .insert({
          customer_id: session.user.id,
          salon_id: booking.salonId,
          customer_name: user?.name ?? session.user.user_metadata?.name ?? "",
          customer_phone: user?.phone ?? "",
          date: booking.date,
          start_time: booking.time,
          duration: booking.totalDuration,
          services: booking.services,
          total_price: booking.totalPrice,
          status: "upcoming",
          type: "salon",
        })
        .select("*, salons(name, cover_image_url)")
        .single()
        .then(({ data }) => {
          if (data) {
            setBookings((prev) => [
              rowToBooking(data as Record<string, unknown>),
              ...prev.filter((b) => b.id !== booking.id),
            ]);
          }
        });
    },
    [session, user]
  );

  const cancelBooking = useCallback(
    (bookingId: string) => {
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: "cancelled" as const } : b))
      );
      if (session) {
        supabase.from("bookings").update({ status: "cancelled" }).eq("id", bookingId);
      }
    },
    [session]
  );

  const addHomeBooking = useCallback(
    (booking: HomeBooking) => {
      setHomeBookings((prev) => [booking, ...prev]);
      if (!session) return;
      supabase
        .from("home_bookings")
        .insert({
          customer_id: session.user.id,
          provider_id: booking.providerId,
          date: booking.date,
          time: booking.time,
          address: booking.address,
          services: booking.services,
          total_price: booking.totalPrice,
          total_duration: booking.totalDuration,
          status: "upcoming",
        })
        .select("*, home_providers(name)")
        .single()
        .then(({ data }) => {
          if (data) {
            setHomeBookings((prev) => [
              rowToHomeBooking(data as Record<string, unknown>),
              ...prev.filter((b) => b.id !== booking.id),
            ]);
          }
        });
    },
    [session]
  );

  const cancelHomeBooking = useCallback(
    (bookingId: string) => {
      setHomeBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: "cancelled" as const } : b))
      );
      if (session) {
        supabase.from("home_bookings").update({ status: "cancelled" }).eq("id", bookingId);
      }
    },
    [session]
  );

  const addReview = useCallback(
    (review: Review) => {
      setReviews((prev) => [review, ...prev]);
      if (!session) return;
      supabase.from("reviews").insert({
        customer_id: session.user.id,
        entity_id: review.entityId,
        entity_type: review.entityType,
        rating: review.rating,
        text: review.text,
        reviewer_name: review.reviewerName,
        gender_label: review.genderLabel,
      });
    },
    [session]
  );

  const upsertChatThread = useCallback((t: Omit<ChatThread, "id">) => {
    setChatThreads((prev) => {
      const existingIdx = prev.findIndex((th) => th.entityId === t.entityId);
      let next: ChatThread[];
      if (existingIdx >= 0) {
        next = [...prev];
        next[existingIdx] = { ...next[existingIdx], ...t };
      } else {
        next = [{ ...t, id: `ct_${t.entityId}_${Date.now()}` }, ...prev];
      }
      next.sort((a, b) => b.lastTime - a.lastTime);
      AsyncStorage.setItem(STORAGE_KEYS.CHAT_THREADS, JSON.stringify(next));
      return next;
    });
  }, []);

  const markChatRead = useCallback((entityId: string) => {
    setChatThreads((prev) => {
      const next = prev.map((th) => (th.entityId === entityId ? { ...th, unread: 0 } : th));
      AsyncStorage.setItem(STORAGE_KEYS.CHAT_THREADS, JSON.stringify(next));
      return next;
    });
  }, []);

  const addSavedHairstyle = useCallback(
    (h: Omit<SavedHairstyle, "id" | "savedAt">) => {
      const tempEntry: SavedHairstyle = {
        ...h,
        id: `hs_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        savedAt: Date.now(),
      };
      setSavedHairstyles((prev) => [tempEntry, ...prev]);
      if (!session) return;
      supabase
        .from("saved_hairstyles")
        .insert({
          customer_id: session.user.id,
          style_name: h.styleName,
          description: h.description,
          uri: h.uri,
        })
        .select()
        .single()
        .then(({ data }) => {
          if (data) {
            setSavedHairstyles((prev) => [
              rowToHairstyle(data as Record<string, unknown>),
              ...prev.filter((hs) => hs.id !== tempEntry.id),
            ]);
          }
        });
    },
    [session]
  );

  const removeSavedHairstyle = useCallback(
    (id: string) => {
      setSavedHairstyles((prev) => prev.filter((h) => h.id !== id));
      if (session) {
        supabase.from("saved_hairstyles").delete().eq("id", id);
      }
    },
    [session]
  );

  const setLastHomeServiceCategory = useCallback((category: HomeServiceCategory | "all") => {
    setLastHomeServiceCategoryState(category);
    AsyncStorage.setItem(STORAGE_KEYS.LAST_HOME_SERVICE_CATEGORY, JSON.stringify(category));
  }, []);

  const setLastSalonCategory = useCallback((category: string) => {
    setLastSalonCategoryState(category);
    AsyncStorage.setItem(STORAGE_KEYS.LAST_SALON_CATEGORY, JSON.stringify(category));
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        isOnboarded,
        favorites,
        homeServiceFavorites,
        bookings,
        homeBookings,
        reviews,
        chatThreads,
        savedHairstyles,
        lastHomeServiceCategory,
        lastSalonCategory,
        session,
        setUser,
        completeOnboarding,
        toggleFavorite,
        toggleHomeServiceFavorite,
        addBooking,
        cancelBooking,
        addHomeBooking,
        cancelHomeBooking,
        addReview,
        upsertChatThread,
        markChatRead,
        addSavedHairstyle,
        removeSavedHairstyle,
        setLastHomeServiceCategory,
        setLastSalonCategory,
        signOut,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

export type { Booking, HomeBooking, UserProfile };
