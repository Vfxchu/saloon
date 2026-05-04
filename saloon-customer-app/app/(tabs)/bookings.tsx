import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBadge } from "@/components/StatusBadge";
import { useApp } from "@/context/AppContext";
import { SALONS } from "@/data/salons";
import { useColors } from "@/hooks/useColors";
import { useTranslation } from "@/hooks/useTranslation";
import type { Booking } from "@/context/AppContext";

type Tab = "upcoming" | "completed" | "cancelled";

export default function BookingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { bookings, cancelBooking } = useApp();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<Tab>("upcoming");

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const filtered = bookings.filter((b) => b.status === activeTab);

  const TABS: { id: Tab; label: string }[] = [
    { id: "upcoming", label: t("upcoming") },
    { id: "completed", label: t("completed") },
    { id: "cancelled", label: t("cancelled") },
  ];

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.gray50 },
    header: {
      backgroundColor: colors.background,
      paddingTop: topPad + 8,
      paddingHorizontal: 16,
      paddingBottom: 0,
      borderBottomWidth: 1,
      borderBottomColor: colors.gray100,
    },
    title: { fontSize: 20, fontFamily: "Poppins_700Bold", color: colors.gray800, marginBottom: 14 },
    tabs: { flexDirection: "row" },
    tab: {
      flex: 1, paddingVertical: 12, alignItems: "center",
      borderBottomWidth: 2, borderBottomColor: "transparent",
    },
    tabActive: { borderBottomColor: colors.primary },
    tabText: { fontSize: 13, fontFamily: "Poppins_500Medium", color: colors.gray400 },
    tabTextActive: { color: colors.primary, fontFamily: "Poppins_600SemiBold" },
    listContent: { padding: 16, gap: 12 },
    card: {
      backgroundColor: colors.background, borderRadius: 12, padding: 14,
      borderWidth: 1, borderColor: colors.gray100,
      shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05, shadowRadius: 3, elevation: 2,
    },
    cardTop: { flexDirection: "row", gap: 12, marginBottom: 12 },
    salonImage: { width: 60, height: 60, borderRadius: 10, resizeMode: "cover" },
    cardInfo: { flex: 1 },
    salonName: { fontSize: 15, fontFamily: "Poppins_600SemiBold", color: colors.gray800, marginBottom: 3 },
    dateRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4 },
    dateText: { fontSize: 12, fontFamily: "Poppins_400Regular", color: colors.gray600 },
    servicesText: { fontSize: 12, fontFamily: "Poppins_400Regular", color: colors.gray600 },
    divider: { height: 1, backgroundColor: colors.gray100, marginBottom: 12 },
    cardBottom: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    priceText: { fontSize: 16, fontFamily: "Poppins_700Bold", color: colors.gray800 },
    durationText: { fontSize: 12, fontFamily: "Poppins_400Regular", color: colors.gray600 },
    actionBtns: { flexDirection: "row", gap: 8 },
    cancelBtn: {
      borderWidth: 1, borderColor: colors.error, borderRadius: 20,
      paddingHorizontal: 14, paddingVertical: 7,
    },
    cancelBtnText: { fontSize: 12, fontFamily: "Poppins_500Medium", color: colors.error },
    bookAgainBtn: {
      backgroundColor: colors.primary, borderRadius: 20,
      paddingHorizontal: 14, paddingVertical: 7,
    },
    bookAgainBtnText: { fontSize: 12, fontFamily: "Poppins_500Medium", color: "#fff" },
    emptyContainer: { flex: 1, alignItems: "center", justifyContent: "center", paddingTop: 80 },
    emptyText: {
      fontSize: 16, fontFamily: "Poppins_600SemiBold",
      color: colors.gray800, marginTop: 16, marginBottom: 8,
    },
    emptySubText: {
      fontSize: 13, fontFamily: "Poppins_400Regular",
      color: colors.gray600, textAlign: "center",
      paddingHorizontal: 40, marginBottom: 24,
    },
    exploreBtn: {
      backgroundColor: colors.primary, borderRadius: 24,
      paddingHorizontal: 24, paddingVertical: 12,
    },
    exploreBtnText: { fontSize: 14, fontFamily: "Poppins_500Medium", color: "#fff" },
    bottomPad: { height: Platform.OS === "web" ? 118 : 80 + insets.bottom },
  });

  function BookingCard({ booking }: { booking: Booking }) {
    const salon = SALONS.find((s) => s.id === booking.salonId);
    return (
      <View style={s.card}>
        <View style={s.cardTop}>
          {salon && <Image source={salon.coverImage} style={s.salonImage} />}
          <View style={s.cardInfo}>
            <Text style={s.salonName}>{booking.salonName}</Text>
            <View style={s.dateRow}>
              <Ionicons name="calendar-outline" size={13} color={colors.gray400} />
              <Text style={s.dateText}>{booking.date} · {booking.time}</Text>
            </View>
            <Text style={s.servicesText} numberOfLines={1}>
              {booking.services.map((sv) => sv.name).join(", ")}
            </Text>
          </View>
          <StatusBadge type={booking.status} />
        </View>
        <View style={s.divider} />
        <View style={s.cardBottom}>
          <View>
            <Text style={s.priceText}>₹{booking.totalPrice}</Text>
            <Text style={s.durationText}>{booking.totalDuration} {t("min")}</Text>
          </View>
          <View style={s.actionBtns}>
            {booking.status === "upcoming" && (
              <TouchableOpacity
                style={s.cancelBtn}
                onPress={() => cancelBooking(booking.id)}
                activeOpacity={0.8}
              >
                <Text style={s.cancelBtnText}>{t("cancelBooking")}</Text>
              </TouchableOpacity>
            )}
            {booking.status === "completed" && salon && (
              <TouchableOpacity
                style={s.bookAgainBtn}
                onPress={() => router.push({ pathname: "/salon/[id]", params: { id: salon.id } } as any)}
                activeOpacity={0.85}
              >
                <Text style={s.bookAgainBtnText}>{t("bookAgain")}</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    );
  }

  const emptyTitle = activeTab === "upcoming"
    ? t("noUpcomingBookings")
    : activeTab === "completed"
    ? t("noCompletedBookings")
    : t("noCancelledBookings");

  const emptySubtitle = activeTab === "upcoming"
    ? t("browseAndBook")
    : t("bookingHistoryHere");

  return (
    <View style={s.container}>
      <View style={s.header}>
        <Text style={s.title}>{t("myBookings")}</Text>
        <View style={s.tabs}>
          {TABS.map((tab) => (
            <TouchableOpacity
              key={tab.id}
              style={[s.tab, activeTab === tab.id && s.tabActive]}
              onPress={() => setActiveTab(tab.id)}
              activeOpacity={0.8}
            >
              <Text style={[s.tabText, activeTab === tab.id && s.tabTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {filtered.length > 0 ? (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={s.listContent}
          renderItem={({ item }) => <BookingCard booking={item} />}
          ListFooterComponent={<View style={s.bottomPad} />}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={s.emptyContainer}>
          <Ionicons name="calendar-outline" size={56} color={colors.gray200} />
          <Text style={s.emptyText}>{emptyTitle}</Text>
          <Text style={s.emptySubText}>{emptySubtitle}</Text>
          {activeTab === "upcoming" && (
            <TouchableOpacity
              style={s.exploreBtn}
              onPress={() => router.push("/(tabs)/explore")}
              activeOpacity={0.85}
            >
              <Text style={s.exploreBtnText}>{t("exploreSalons")}</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}
