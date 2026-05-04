import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import type { Lang } from "@/i18n/translations";
import { supabase } from "@/lib/supabase";

export type UserMode = "salon_owner" | "freelancer";

export type Service = {
  id: string;
  category: string;
  name: string;
  duration: number;
  price: number;
};

export type StaffMember = {
  id: string;
  name: string;
  specialization: string;
};

export type DayHours = {
  open: boolean;
  start: string;
  end: string;
};

export type Employee = {
  id: string;
  name: string;
  phone: string;
  role: string;
  specializations: string[];
  joinedDate: string;
  isActive: boolean;
};

export type Leave = {
  id: string;
  employeeId: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: "approved" | "pending" | "rejected";
};

export type Product = {
  id: string;
  name: string;
  category: string;
  brand: string;
  stock: number;
  lowStockThreshold: number;
  unitPrice: number;
  costPrice: number;
  unit: string;
};

export type BusinessProfile = {
  mode: UserMode;
  ownerName: string;
  phone: string;
  salonName: string;
  salonType: "mens" | "womens" | "unisex";
  address: string;
  city: string;
  hours: Record<string, DayHours>;
  services: Service[];
  staff: StaffMember[];
  totalStaff: number;
  slotDuration: number;
  parallelCapacity: number;
  breakDuration: number;
  bio: string;
  travelRadius: number;
  isOnline: boolean;
  notificationCount: number;
};

export type BookingStatus =
  | "confirmed"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "no_show"
  | "walk_in";

export type Booking = {
  id: string;
  customerName: string;
  customerPhone: string;
  services: string[];
  date: string;
  startTime: string;
  endTime: string;
  duration: number;
  price: number;
  status: BookingStatus;
  notes: string;
  type: "salon" | "home";
  address?: string;
};

export type ChatMessage = {
  id: string;
  senderId: string;
  text: string;
  timestamp: number;
};

export type Conversation = {
  id: string;
  customerId: string;
  customerName: string;
  bookingId: string;
  bookingContext: string;
  messages: ChatMessage[];
  unreadCount: number;
};

type AppContextType = {
  profile: BusinessProfile | null;
  salonId: string | null;
  bookings: Booking[];
  conversations: Conversation[];
  employees: Employee[];
  leaves: Leave[];
  products: Product[];
  language: Lang;
  isOnboarded: boolean;
  setProfile: (p: BusinessProfile) => void;
  updateProfile: (partial: Partial<BusinessProfile>) => void;
  addBooking: (b: Booking) => void;
  updateBooking: (id: string, partial: Partial<Booking>) => void;
  addMessage: (convId: string, msg: ChatMessage) => void;
  markConversationRead: (convId: string) => void;
  completeOnboarding: (p: BusinessProfile) => Promise<void>;
  addEmployee: (e: Employee) => void;
  updateEmployee: (id: string, partial: Partial<Employee>) => void;
  removeEmployee: (id: string) => void;
  addLeave: (l: Leave) => void;
  updateLeave: (id: string, partial: Partial<Leave>) => void;
  removeLeave: (id: string) => void;
  addProduct: (p: Product) => void;
  updateProduct: (id: string, partial: Partial<Product>) => void;
  removeProduct: (id: string) => void;
  setLanguage: (l: Lang) => void;
  signOut: () => Promise<void>;
};

const AppContext = createContext<AppContextType | null>(null);

function rowToBooking(row: Record<string, unknown>): Booking {
  const rawServices = row.services;
  const services: string[] = Array.isArray(rawServices)
    ? rawServices.map((s) =>
        typeof s === "string" ? s : ((s as Record<string, unknown>).name as string) ?? ""
      )
    : [];
  return {
    id: row.id as string,
    customerName: (row.customer_name as string) ?? "",
    customerPhone: (row.customer_phone as string) ?? "",
    services,
    date: row.date as string,
    startTime: row.start_time as string,
    endTime: (row.end_time as string) ?? "",
    duration: (row.duration as number) ?? 0,
    price: (row.total_price as number) ?? 0,
    status: row.status as BookingStatus,
    notes: (row.notes as string) ?? "",
    type: (row.type as "salon" | "home") ?? "salon",
    address: row.address as string | undefined,
  };
}

function rowToEmployee(row: Record<string, unknown>): Employee {
  return {
    id: row.id as string,
    name: row.name as string,
    phone: (row.phone as string) ?? "",
    role: (row.role as string) ?? "",
    specializations: (row.specializations as string[]) ?? [],
    joinedDate:
      (row.joined_date as string) ?? new Date().toISOString().split("T")[0],
    isActive: (row.is_active as boolean) ?? true,
  };
}

function rowToLeave(row: Record<string, unknown>): Leave {
  return {
    id: row.id as string,
    employeeId: row.employee_id as string,
    startDate: row.start_date as string,
    endDate: row.end_date as string,
    reason: (row.reason as string) ?? "",
    status: row.status as Leave["status"],
  };
}

function rowToProduct(row: Record<string, unknown>): Product {
  return {
    id: row.id as string,
    name: row.name as string,
    category: (row.category as string) ?? "",
    brand: (row.brand as string) ?? "",
    stock: (row.stock as number) ?? 0,
    lowStockThreshold: (row.low_stock_threshold as number) ?? 5,
    unitPrice: (row.unit_price as number) ?? 0,
    costPrice: (row.cost_price as number) ?? 0,
    unit: (row.unit as string) ?? "piece",
  };
}

export function AppProvider({
  children,
  session,
}: {
  children: React.ReactNode;
  session: Session | null;
}) {
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [profile, setProfileState] = useState<BusinessProfile | null>(null);
  const [salonId, setSalonId] = useState<string | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [language, setLanguageState] = useState<Lang>("en");

  useEffect(() => {
    AsyncStorage.getItem("language").then((l) => {
      if (l) setLanguageState(l as Lang);
    });
  }, []);

  useEffect(() => {
    if (!session) {
      setIsOnboarded(false);
      setProfileState(null);
      setSalonId(null);
      setBookings([]);
      setConversations([]);
      setEmployees([]);
      setLeaves([]);
      setProducts([]);
      return;
    }

    const uid = session.user.id;
    let bookingsChannel: ReturnType<typeof supabase.channel> | null = null;
    let messagesChannel: ReturnType<typeof supabase.channel> | null = null;
    let cancelled = false;

    supabase
      .from("salons")
      .select("*, services(*)")
      .eq("owner_id", uid)
      .maybeSingle()
      .then(async ({ data }) => {
        if (cancelled || !data) return;

        const sid = data.id as string;
        setSalonId(sid);
        setIsOnboarded(true);

        type ServiceRow = { id: string; category: string; name: string; duration: number; price: number };
        const services: Service[] = ((data.services as ServiceRow[]) ?? []).map((s) => ({
          id: s.id,
          category: s.category ?? "",
          name: s.name,
          duration: s.duration,
          price: s.price,
        }));

        setProfileState({
          mode: "salon_owner",
          ownerName: (session.user.user_metadata?.name as string) ?? "",
          phone: (data.phone as string) ?? (session.user.user_metadata?.phone as string) ?? "",
          salonName: data.name as string,
          salonType: (data.salon_type as BusinessProfile["salonType"]) ?? "unisex",
          address: (data.address as string) ?? "",
          city: (data.city as string) ?? "",
          hours: (data.hours as Record<string, DayHours>) ?? {},
          services,
          staff: [],
          totalStaff: (data.total_staff as number) ?? 1,
          slotDuration: (data.slot_duration as number) ?? 30,
          parallelCapacity: (data.parallel_capacity as number) ?? 2,
          breakDuration: (data.break_duration as number) ?? 0,
          bio: (data.bio as string) ?? "",
          travelRadius: (data.travel_radius as number) ?? 10,
          isOnline: (data.is_online as boolean) ?? true,
          notificationCount: (data.notification_count as number) ?? 0,
        });

        supabase
          .from("bookings")
          .select("*")
          .eq("salon_id", sid)
          .order("date", { ascending: true })
          .then(({ data: bData }) => {
            if (cancelled || !bData) return;
            setBookings((bData as Record<string, unknown>[]).map(rowToBooking));
          });

        supabase
          .from("staff")
          .select("*")
          .eq("salon_id", sid)
          .then(async ({ data: sData }) => {
            if (cancelled || !sData) return;
            const emps = (sData as Record<string, unknown>[]).map(rowToEmployee);
            setEmployees(emps);
            setProfileState((prev) =>
              prev
                ? {
                    ...prev,
                    staff: emps.map((e) => ({ id: e.id, name: e.name, specialization: e.role })),
                  }
                : prev
            );
            if (sData.length > 0) {
              const staffIds = sData.map((s) => s.id as string);
              const { data: lData } = await supabase
                .from("leaves")
                .select("*")
                .in("employee_id", staffIds);
              if (!cancelled && lData)
                setLeaves((lData as Record<string, unknown>[]).map(rowToLeave));
            }
          });

        supabase
          .from("products")
          .select("*")
          .eq("salon_id", sid)
          .then(({ data: pData }) => {
            if (cancelled || !pData) return;
            setProducts((pData as Record<string, unknown>[]).map(rowToProduct));
          });

        supabase
          .from("messages")
          .select("*")
          .like("conversation_id", `salon_${sid}_%`)
          .order("created_at", { ascending: true })
          .then(({ data: msgData }) => {
            if (cancelled || !msgData || msgData.length === 0) return;
            const convMap = new Map<string, ChatMessage[]>();
            for (const row of msgData as Record<string, unknown>[]) {
              const convId = row.conversation_id as string;
              if (!convMap.has(convId)) convMap.set(convId, []);
              convMap.get(convId)!.push({
                id: row.id as string,
                senderId: (row.sender_type as string) === "owner" ? "owner" : (row.sender_id as string),
                text: row.text as string,
                timestamp: new Date(row.created_at as string).getTime(),
              });
            }
            const convs: Conversation[] = [];
            convMap.forEach((messages, convId) => {
              const parts = convId.split("_");
              const customerId = parts[parts.length - 1];
              convs.push({
                id: convId,
                customerId,
                customerName: "Customer",
                bookingId: "",
                bookingContext: "Message",
                messages,
                unreadCount: messages.filter((m) => m.senderId !== "owner").length,
              });
            });
            const customerIds = convs.map((c) => c.customerId);
            if (customerIds.length > 0) {
              supabase
                .from("bookings")
                .select("customer_id, customer_name")
                .in("customer_id", customerIds)
                .eq("salon_id", sid)
                .then(({ data: bData }) => {
                  if (cancelled) return;
                  const nameMap = new Map<string, string>();
                  if (bData) {
                    for (const b of bData as { customer_id: string; customer_name: string }[]) {
                      nameMap.set(b.customer_id, b.customer_name);
                    }
                  }
                  setConversations(
                    convs.map((c) => ({
                      ...c,
                      customerName: nameMap.get(c.customerId) || c.customerName,
                    }))
                  );
                });
            } else {
              setConversations(convs);
            }
          });

        bookingsChannel = supabase
          .channel(`owner_bookings_${sid}`)
          .on(
            "postgres_changes",
            {
              event: "INSERT",
              schema: "public",
              table: "bookings",
              filter: `salon_id=eq.${sid}`,
            },
            (payload) => {
              setBookings((prev) => [
                rowToBooking(payload.new as Record<string, unknown>),
                ...prev,
              ]);
            }
          )
          .on(
            "postgres_changes",
            {
              event: "UPDATE",
              schema: "public",
              table: "bookings",
              filter: `salon_id=eq.${sid}`,
            },
            (payload) => {
              setBookings((prev) =>
                prev.map((b) =>
                  b.id === (payload.new as Record<string, unknown>).id
                    ? rowToBooking(payload.new as Record<string, unknown>)
                    : b
                )
              );
            }
          )
          .subscribe();

        messagesChannel = supabase
          .channel(`owner_messages_${sid}`)
          .on(
            "postgres_changes",
            { event: "INSERT", schema: "public", table: "messages" },
            (payload) => {
              const row = payload.new as Record<string, unknown>;
              const convId = row.conversation_id as string;
              if (!convId.startsWith(`salon_${sid}_`)) return;
              const newMsg: ChatMessage = {
                id: row.id as string,
                senderId: (row.sender_type as string) === "owner" ? "owner" : (row.sender_id as string),
                text: row.text as string,
                timestamp: new Date(row.created_at as string).getTime(),
              };
              setConversations((prev) => {
                const existing = prev.find((c) => c.id === convId);
                if (existing) {
                  return prev.map((c) =>
                    c.id === convId
                      ? {
                          ...c,
                          messages: [...c.messages, newMsg],
                          unreadCount: newMsg.senderId !== "owner" ? c.unreadCount + 1 : c.unreadCount,
                        }
                      : c
                  );
                }
                const parts = convId.split("_");
                const customerId = parts[parts.length - 1];
                return [
                  ...prev,
                  {
                    id: convId,
                    customerId,
                    customerName: "Customer",
                    bookingId: "",
                    bookingContext: "Message",
                    messages: [newMsg],
                    unreadCount: newMsg.senderId !== "owner" ? 1 : 0,
                  },
                ];
              });
            }
          )
          .subscribe();
      });

    return () => {
      cancelled = true;
      if (bookingsChannel) supabase.removeChannel(bookingsChannel);
      if (messagesChannel) supabase.removeChannel(messagesChannel);
    };
  }, [session?.user.id]);

  const completeOnboarding = useCallback(
    async (p: BusinessProfile) => {
      if (!session) return;

      const { data: salonData, error } = await supabase
        .from("salons")
        .insert({
          owner_id: session.user.id,
          name: p.salonName,
          salon_type: p.salonType,
          phone: p.phone,
          address: p.address,
          city: p.city,
          hours: p.hours,
          total_staff: p.totalStaff,
          slot_duration: p.slotDuration,
          parallel_capacity: p.parallelCapacity,
          break_duration: p.breakDuration,
          bio: p.bio,
          travel_radius: p.travelRadius,
          is_online: true,
          is_active: true,
        })
        .select()
        .single();

      if (error || !salonData) {
        console.error("Failed to create salon:", error);
        return;
      }

      const sid = (salonData as Record<string, unknown>).id as string;
      setSalonId(sid);

      if (p.services.length > 0) {
        await supabase.from("services").insert(
          p.services.map((s) => ({
            salon_id: sid,
            name: s.name,
            category: s.category,
            price: s.price,
            duration: s.duration,
          }))
        );
      }

      setProfileState(p);
      setIsOnboarded(true);
    },
    [session]
  );

  const setProfile = useCallback(
    async (p: BusinessProfile) => {
      setProfileState(p);
      if (!salonId) return;
      await supabase.from("salons").update({
        name: p.salonName,
        phone: p.phone,
        address: p.address,
        city: p.city,
        hours: p.hours,
        bio: p.bio,
        salon_type: p.salonType,
        total_staff: p.totalStaff,
        slot_duration: p.slotDuration,
        parallel_capacity: p.parallelCapacity,
        break_duration: p.breakDuration,
        travel_radius: p.travelRadius,
        is_online: p.isOnline,
      }).eq("id", salonId);
    },
    [salonId]
  );

  const updateProfile = useCallback(
    async (partial: Partial<BusinessProfile>) => {
      setProfileState((prev) => {
        if (!prev) return prev;
        return { ...prev, ...partial };
      });
      if (!salonId) return;

      const dbUpdate: Record<string, unknown> = {};
      if (partial.salonName !== undefined) dbUpdate.name = partial.salonName;
      if (partial.phone !== undefined) dbUpdate.phone = partial.phone;
      if (partial.address !== undefined) dbUpdate.address = partial.address;
      if (partial.city !== undefined) dbUpdate.city = partial.city;
      if (partial.hours !== undefined) dbUpdate.hours = partial.hours;
      if (partial.bio !== undefined) dbUpdate.bio = partial.bio;
      if (partial.salonType !== undefined) dbUpdate.salon_type = partial.salonType;
      if (partial.totalStaff !== undefined) dbUpdate.total_staff = partial.totalStaff;
      if (partial.slotDuration !== undefined) dbUpdate.slot_duration = partial.slotDuration;
      if (partial.parallelCapacity !== undefined) dbUpdate.parallel_capacity = partial.parallelCapacity;
      if (partial.breakDuration !== undefined) dbUpdate.break_duration = partial.breakDuration;
      if (partial.travelRadius !== undefined) dbUpdate.travel_radius = partial.travelRadius;
      if (partial.isOnline !== undefined) dbUpdate.is_online = partial.isOnline;

      if (Object.keys(dbUpdate).length > 0) {
        await supabase.from("salons").update(dbUpdate).eq("id", salonId);
      }
    },
    [salonId]
  );

  const addBooking = useCallback(
    (b: Booking) => {
      setBookings((prev) => [b, ...prev]);
      if (!salonId) return;
      supabase
        .from("bookings")
        .insert({
          salon_id: salonId,
          customer_name: b.customerName,
          customer_phone: b.customerPhone,
          date: b.date,
          start_time: b.startTime,
          end_time: b.endTime,
          duration: b.duration,
          services: b.services.map((name) => ({ name })),
          total_price: b.price,
          status: "walk_in",
          notes: b.notes,
          type: b.type,
          address: b.address,
        })
        .select()
        .single()
        .then(({ data }) => {
          if (data) {
            setBookings((prev) => [
              rowToBooking(data as Record<string, unknown>),
              ...prev.filter((bk) => bk.id !== b.id),
            ]);
          }
        });
    },
    [salonId]
  );

  const updateBooking = useCallback(
    (id: string, partial: Partial<Booking>) => {
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, ...partial } : b))
      );
      const dbUpdate: Record<string, unknown> = {};
      if (partial.status !== undefined) dbUpdate.status = partial.status;
      if (partial.notes !== undefined) dbUpdate.notes = partial.notes;
      if (Object.keys(dbUpdate).length > 0) {
        supabase.from("bookings").update(dbUpdate).eq("id", id);
      }
    },
    []
  );

  const addMessage = useCallback((convId: string, msg: ChatMessage) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === convId ? { ...c, messages: [...c.messages, msg] } : c
      )
    );
    if (session) {
      supabase.from("messages").insert({
        conversation_id: convId,
        sender_id: session.user.id,
        sender_type: "owner",
        text: msg.text,
      });
    }
  }, [session]);

  const markConversationRead = useCallback((convId: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === convId ? { ...c, unreadCount: 0 } : c))
    );
  }, []);

  const addEmployee = useCallback(
    (e: Employee) => {
      setEmployees((prev) => [e, ...prev]);
      if (!salonId) return;
      supabase
        .from("staff")
        .insert({
          salon_id: salonId,
          name: e.name,
          phone: e.phone,
          role: e.role,
          specializations: e.specializations,
          joined_date: e.joinedDate,
          is_active: e.isActive,
        })
        .select()
        .single()
        .then(({ data }) => {
          if (data) {
            setEmployees((prev) => [
              rowToEmployee(data as Record<string, unknown>),
              ...prev.filter((emp) => emp.id !== e.id),
            ]);
          }
        });
    },
    [salonId]
  );

  const updateEmployee = useCallback((id: string, partial: Partial<Employee>) => {
    setEmployees((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...partial } : e))
    );
    const dbUpdate: Record<string, unknown> = {};
    if (partial.name !== undefined) dbUpdate.name = partial.name;
    if (partial.phone !== undefined) dbUpdate.phone = partial.phone;
    if (partial.role !== undefined) dbUpdate.role = partial.role;
    if (partial.specializations !== undefined) dbUpdate.specializations = partial.specializations;
    if (partial.isActive !== undefined) dbUpdate.is_active = partial.isActive;
    if (Object.keys(dbUpdate).length > 0) {
      supabase.from("staff").update(dbUpdate).eq("id", id);
    }
  }, []);

  const removeEmployee = useCallback((id: string) => {
    setEmployees((prev) => prev.filter((e) => e.id !== id));
    setLeaves((prev) => prev.filter((l) => l.employeeId !== id));
    supabase.from("staff").delete().eq("id", id);
  }, []);

  const addLeave = useCallback((l: Leave) => {
    setLeaves((prev) => [l, ...prev]);
    supabase
      .from("leaves")
      .insert({
        employee_id: l.employeeId,
        start_date: l.startDate,
        end_date: l.endDate,
        reason: l.reason,
        status: l.status,
      })
      .select()
      .single()
      .then(({ data }) => {
        if (data) {
          setLeaves((prev) => [
            rowToLeave(data as Record<string, unknown>),
            ...prev.filter((lv) => lv.id !== l.id),
          ]);
        }
      });
  }, []);

  const updateLeave = useCallback((id: string, partial: Partial<Leave>) => {
    setLeaves((prev) => prev.map((l) => (l.id === id ? { ...l, ...partial } : l)));
    const dbUpdate: Record<string, unknown> = {};
    if (partial.status !== undefined) dbUpdate.status = partial.status;
    if (partial.reason !== undefined) dbUpdate.reason = partial.reason;
    if (partial.startDate !== undefined) dbUpdate.start_date = partial.startDate;
    if (partial.endDate !== undefined) dbUpdate.end_date = partial.endDate;
    if (Object.keys(dbUpdate).length > 0) {
      supabase.from("leaves").update(dbUpdate).eq("id", id);
    }
  }, []);

  const removeLeave = useCallback((id: string) => {
    setLeaves((prev) => prev.filter((l) => l.id !== id));
    supabase.from("leaves").delete().eq("id", id);
  }, []);

  const addProduct = useCallback(
    (p: Product) => {
      setProducts((prev) => [p, ...prev]);
      if (!salonId) return;
      supabase
        .from("products")
        .insert({
          salon_id: salonId,
          name: p.name,
          category: p.category,
          brand: p.brand,
          stock: p.stock,
          low_stock_threshold: p.lowStockThreshold,
          unit_price: p.unitPrice,
          cost_price: p.costPrice,
          unit: p.unit,
        })
        .select()
        .single()
        .then(({ data }) => {
          if (data) {
            setProducts((prev) => [
              rowToProduct(data as Record<string, unknown>),
              ...prev.filter((pd) => pd.id !== p.id),
            ]);
          }
        });
    },
    [salonId]
  );

  const updateProduct = useCallback((id: string, partial: Partial<Product>) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...partial } : p)));
    const dbUpdate: Record<string, unknown> = {};
    if (partial.name !== undefined) dbUpdate.name = partial.name;
    if (partial.category !== undefined) dbUpdate.category = partial.category;
    if (partial.brand !== undefined) dbUpdate.brand = partial.brand;
    if (partial.stock !== undefined) dbUpdate.stock = partial.stock;
    if (partial.lowStockThreshold !== undefined) dbUpdate.low_stock_threshold = partial.lowStockThreshold;
    if (partial.unitPrice !== undefined) dbUpdate.unit_price = partial.unitPrice;
    if (partial.costPrice !== undefined) dbUpdate.cost_price = partial.costPrice;
    if (partial.unit !== undefined) dbUpdate.unit = partial.unit;
    if (Object.keys(dbUpdate).length > 0) {
      supabase.from("products").update(dbUpdate).eq("id", id);
    }
  }, []);

  const removeProduct = useCallback((id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    supabase.from("products").delete().eq("id", id);
  }, []);

  const setLanguage = useCallback(async (l: Lang) => {
    setLanguageState(l);
    await AsyncStorage.setItem("language", l);
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    await AsyncStorage.removeItem("language");
    setIsOnboarded(false);
    setProfileState(null);
    setSalonId(null);
    setBookings([]);
    setConversations([]);
    setEmployees([]);
    setLeaves([]);
    setProducts([]);
  }, []);

  return (
    <AppContext.Provider
      value={{
        profile,
        salonId,
        bookings,
        conversations,
        employees,
        leaves,
        products,
        language,
        isOnboarded,
        setProfile,
        updateProfile,
        addBooking,
        updateBooking,
        addMessage,
        markConversationRead,
        completeOnboarding,
        addEmployee,
        updateEmployee,
        removeEmployee,
        addLeave,
        updateLeave,
        removeLeave,
        addProduct,
        updateProduct,
        removeProduct,
        setLanguage,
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
