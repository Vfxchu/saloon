import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
  Modal,
  TouchableWithoutFeedback,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import { BookingCard } from "@/components/BookingCard";
import { BottomSheet } from "@/components/BottomSheet";
import { PrimaryButton } from "@/components/PrimaryButton";
import type { Booking } from "@/context/AppContext";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile, bookings, updateBooking, addBooking, updateProfile } = useApp();

  const [walkInSheet, setWalkInSheet] = useState(false);
  const [walkinName, setWalkinName] = useState("");
  const [walkinPhone, setWalkinPhone] = useState("");
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [blockSheet, setBlockSheet] = useState(false);
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];

  const todayBookings = bookings.filter((b) => b.date === todayStr);
  const totalToday = todayBookings.length;
  const doneToday = todayBookings.filter((b) => b.status === "completed").length;
  const upcomingToday = todayBookings.filter((b) => b.status === "confirmed" || b.status === "in_progress").length;
  const cancelledToday = todayBookings.filter((b) => b.status === "cancelled" || b.status === "no_show").length;

  const nextBooking = todayBookings.find(
    (b) => b.status === "confirmed" || b.status === "in_progress"
  );

  const isOnline = profile?.isOnline ?? true;

  const handleAddWalkIn = () => {
    if (!walkinName || selectedServices.length === 0) return;
    const now = new Date();
    const h = now.getHours();
    const m = now.getMinutes();
    const ampm = h >= 12 ? "PM" : "AM";
    const h12 = h % 12 || 12;
    const startTime = `${h12}:${m.toString().padStart(2, "0")} ${ampm}`;

    const booking: Booking = {
      id: `walk-${Date.now()}`,
      customerName: walkinName,
      customerPhone: walkinPhone || "",
      services: selectedServices,
      date: todayStr,
      startTime,
      endTime: startTime,
      duration: 30,
      price: selectedServices.reduce((acc, s) => {
        const svc = profile?.services.find((sv) => sv.name === s);
        return acc + (svc?.price ?? 0);
      }, 0),
      status: "walk_in",
      notes: "",
      type: "salon",
    };
    addBooking(booking);
    setWalkInSheet(false);
    setWalkinName("");
    setWalkinPhone("");
    setSelectedServices([]);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPad = insets.bottom + (Platform.OS === "web" ? 34 : 0);

  const dayOfWeek = today.getDay();
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - dayOfWeek + i);
    return d;
  });
  const weekBookingCounts = weekDays.map((d) => {
    const ds = d.toISOString().split("T")[0];
    return bookings.filter((b) => b.date === ds).length;
  });
  const maxCount = Math.max(...weekBookingCounts, 1);

  const salonDisplayName = profile?.salonName ?? "Your Business";

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.topBar, { paddingTop: topPad, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={styles.topLeft}>
          <View style={[styles.statusDot, { backgroundColor: isOnline ? colors.success : colors.error }]} />
          <Text style={[styles.salonName, { color: colors.gray800 }]} numberOfLines={1}>
            {salonDisplayName}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.notifBtn, { backgroundColor: colors.gray100 }]}
          onPress={() => {}}
        >
          <Feather name="bell" size={20} color={colors.gray700} />
          {(profile?.notificationCount ?? 0) > 0 && (
            <View style={[styles.badge, { backgroundColor: colors.primary }]}>
              <Text style={styles.badgeText}>{profile?.notificationCount ?? 0}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: botPad + 80 }}
      >
        <View style={styles.section}>
          <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <Text style={[styles.dateLabel, { color: colors.gray500 }]}>
              {today.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short" })}
            </Text>
            <View style={styles.metricsRow}>
              {[
                { value: totalToday, label: "Total", color: colors.gray800 },
                { value: doneToday, label: "Done", color: colors.success },
                { value: upcomingToday, label: "Next", color: colors.primary },
                { value: cancelledToday, label: "Cancld", color: colors.error },
              ].map((m, i) => (
                <View key={i} style={[styles.metricBox, i < 3 && { borderRightColor: colors.border, borderRightWidth: 1 }]}>
                  <Text style={[styles.metricValue, { color: m.color }]}>{m.value}</Text>
                  <Text style={[styles.metricLabel, { color: colors.gray400 }]}>{m.label}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {nextBooking && (
          <View style={styles.section}>
            <View style={[styles.nextCard, { backgroundColor: colors.card, borderRadius: colors.radius, borderLeftColor: colors.primary }]}>
              <Text style={[styles.nextLabel, { color: colors.primary }]}>NEXT UP</Text>
              <View style={styles.nextInfo}>
                <View style={[styles.nextAvatar, { backgroundColor: colors.primaryLight }]}>
                  <Feather name="user" size={18} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.nextCustomer, { color: colors.gray800 }]}>
                    {nextBooking.customerName}
                  </Text>
                  <Text style={[styles.nextServices, { color: colors.gray600 }]}>
                    {nextBooking.services.join(" + ")} · {nextBooking.duration} min
                  </Text>
                  <View style={styles.nextTimeRow}>
                    <Feather name="clock" size={13} color={colors.warning} />
                    <Text style={[styles.nextTime, { color: colors.warning }]}>
                      {nextBooking.startTime}
                    </Text>
                  </View>
                </View>
              </View>
              <View style={styles.nextActions}>
                <TouchableOpacity
                  style={[styles.nextCallBtn, { borderColor: colors.border, borderRadius: 8 }]}
                  onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
                >
                  <Feather name="phone" size={14} color={colors.gray700} />
                  <Text style={[styles.nextCallText, { color: colors.gray700 }]}>Call</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.nextReadyBtn, { backgroundColor: colors.primary, borderRadius: 8 }]}
                  onPress={() => {
                    updateBooking(nextBooking.id, { status: "in_progress" });
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                  }}
                >
                  <Feather name="check" size={14} color="#fff" />
                  <Text style={styles.nextReadyText}>Mark Ready</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.gray600 }]}>Quick Actions</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.quickActions}>
              {[
                { icon: "user-plus", label: "+ Walk-in", onPress: () => setWalkInSheet(true) },
                { icon: "lock", label: "Block Slot", onPress: () => setBlockSheet(true) },
                {
                  icon: "power",
                  label: isOnline ? "Go Offline" : "Go Online",
                  onPress: () => {
                    updateProfile({ isOnline: !isOnline });
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  },
                },
                { icon: "share-2", label: "Share", onPress: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light) },
              ].map((a, i) => (
                <TouchableOpacity
                  key={i}
                  onPress={a.onPress}
                  activeOpacity={0.7}
                  style={[styles.quickChip, { backgroundColor: colors.card, borderColor: colors.border }]}
                >
                  <Feather name={a.icon as any} size={15} color={colors.gray700} />
                  <Text style={[styles.quickChipText, { color: colors.gray700 }]}>{a.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.gray600 }]}>Today's Bookings</Text>
          {todayBookings.length === 0 ? (
            <View style={[styles.emptyState, { backgroundColor: colors.card, borderRadius: colors.radius }]}>
              <Feather name="calendar" size={32} color={colors.gray300} />
              <Text style={[styles.emptyText, { color: colors.gray500 }]}>No bookings today</Text>
            </View>
          ) : (
            todayBookings.map((b) => (
              <BookingCard
                key={b.id}
                booking={b}
                onComplete={
                  b.status === "confirmed" || b.status === "in_progress" || b.status === "walk_in"
                    ? () => setCompletingId(b.id)
                    : undefined
                }
                onCancel={
                  b.status === "confirmed" || b.status === "in_progress" || b.status === "walk_in"
                    ? () => setCancellingId(b.id)
                    : undefined
                }
              />
            ))
          )}
        </View>

        <View style={styles.section}>
          <View style={[styles.weekCard, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
            <View style={styles.weekHeader}>
              <Text style={[styles.weekTitle, { color: colors.gray800 }]}>This Week</Text>
            </View>
            <View style={styles.barChart}>
              {weekDays.map((d, i) => {
                const count = weekBookingCounts[i];
                const isToday = d.toDateString() === today.toDateString();
                const isPast = d < today && !isToday;
                const heightPercent = count === 0 ? 4 : (count / maxCount) * 80;
                return (
                  <View key={i} style={styles.barCol}>
                    <View style={styles.barWrapper}>
                      <View
                        style={[
                          styles.bar,
                          {
                            height: `${heightPercent}%` as any,
                            backgroundColor: isToday ? colors.primary : isPast ? colors.primary : colors.primaryLight,
                            borderRadius: 4,
                            minHeight: 4,
                          },
                        ]}
                      />
                    </View>
                    <Text style={[styles.barLabel, { color: isToday ? colors.primary : colors.gray400 }]}>
                      {DAYS[d.getDay()]}
                    </Text>
                    <Text style={[styles.barCount, { color: colors.gray600 }]}>
                      {count || "—"}
                    </Text>
                  </View>
                );
              })}
            </View>
            <View style={[styles.weekFooter, { borderTopColor: colors.border }]}>
              <Text style={[styles.weekTotal, { color: colors.gray700 }]}>
                Total: {weekBookingCounts.reduce((a, b) => a + b, 0)} bookings this week
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <BottomSheet
        visible={walkInSheet}
        onClose={() => setWalkInSheet(false)}
        title="Add Walk-in Customer"
      >
        <View style={{ padding: 20, gap: 12 }}>
          <TextInput
            value={walkinName}
            onChangeText={setWalkinName}
            placeholder="Customer name *"
            placeholderTextColor={colors.gray400}
            style={[styles.sheetInput, { borderColor: colors.border, color: colors.gray800, borderRadius: 8 }]}
          />
          <TextInput
            value={walkinPhone}
            onChangeText={setWalkinPhone}
            placeholder="Phone number (optional)"
            placeholderTextColor={colors.gray400}
            keyboardType="phone-pad"
            style={[styles.sheetInput, { borderColor: colors.border, color: colors.gray800, borderRadius: 8 }]}
          />
          <Text style={[styles.sheetLabel, { color: colors.gray600 }]}>Select Services</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {(profile?.services ?? []).map((svc) => {
              const sel = selectedServices.includes(svc.name);
              return (
                <TouchableOpacity
                  key={svc.id}
                  onPress={() =>
                    setSelectedServices((prev) =>
                      sel ? prev.filter((s) => s !== svc.name) : [...prev, svc.name]
                    )
                  }
                  style={[
                    styles.serviceChip,
                    {
                      backgroundColor: sel ? colors.primaryLight : colors.gray100,
                      borderColor: sel ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.serviceChipText, { color: sel ? colors.primary : colors.gray700 }]}>
                    {svc.name} · ₹{svc.price}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <PrimaryButton
            label="Add Walk-in"
            onPress={handleAddWalkIn}
            disabled={!walkinName || selectedServices.length === 0}
          />
        </View>
      </BottomSheet>

      <BottomSheet
        visible={blockSheet}
        onClose={() => setBlockSheet(false)}
        title="Block a Slot"
        snapHeight={300}
      >
        <View style={{ padding: 20, alignItems: "center" }}>
          <Feather name="lock" size={40} color={colors.gray300} style={{ marginBottom: 12 }} />
          <Text style={[{ color: colors.gray500, fontFamily: "Poppins_400Regular", textAlign: "center" }]}>
            Slot blocking lets you mark time as unavailable. Go to the Bookings tab to select specific time slots to block.
          </Text>
        </View>
      </BottomSheet>

      <Modal visible={!!completingId} transparent animationType="fade">
        <TouchableWithoutFeedback onPress={() => setCompletingId(null)}>
          <View style={styles.modalOverlay} />
        </TouchableWithoutFeedback>
        <View style={[styles.confirmDialog, { backgroundColor: colors.card, borderRadius: colors.radius }]}>
          <Text style={[styles.confirmTitle, { color: colors.gray800 }]}>
            Mark booking as completed?
          </Text>
          <Text style={[styles.confirmSub, { color: colors.gray500 }]}>
            This will notify the customer and prompt a review.
          </Text>
          <View style={styles.confirmButtons}>
            <TouchableOpacity
              onPress={() => setCompletingId(null)}
              style={[styles.confirmBtn, { borderColor: colors.border }]}
            >
              <Text style={[styles.confirmBtnText, { color: colors.gray700 }]}>Not Yet</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                if (completingId) updateBooking(completingId, { status: "completed" });
                setCompletingId(null);
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              }}
              style={[styles.confirmBtn, { backgroundColor: colors.success, borderColor: colors.success }]}
            >
              <Text style={[styles.confirmBtnText, { color: "#fff" }]}>Yes, Done!</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={!!cancellingId} transparent animationType="fade">
        <TouchableWithoutFeedback onPress={() => setCancellingId(null)}>
          <View style={styles.modalOverlay} />
        </TouchableWithoutFeedback>
        <View style={[styles.confirmDialog, { backgroundColor: colors.card, borderRadius: colors.radius }]}>
          <Text style={[styles.confirmTitle, { color: colors.gray800 }]}>Cancel this booking?</Text>
          <Text style={[styles.confirmSub, { color: colors.gray500 }]}>
            The customer will be notified and the slot will be freed.
          </Text>
          <View style={styles.confirmButtons}>
            <TouchableOpacity
              onPress={() => setCancellingId(null)}
              style={[styles.confirmBtn, { borderColor: colors.border }]}
            >
              <Text style={[styles.confirmBtnText, { color: colors.gray700 }]}>Go Back</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                if (cancellingId) updateBooking(cancellingId, { status: "cancelled" });
                setCancellingId(null);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              }}
              style={[styles.confirmBtn, { backgroundColor: colors.destructive, borderColor: colors.destructive }]}
            >
              <Text style={[styles.confirmBtnText, { color: "#fff" }]}>Cancel Booking</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  topLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  salonName: {
    fontSize: 18,
    fontFamily: "Poppins_600SemiBold",
    maxWidth: 200,
  },
  notifBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    top: 2,
    right: 2,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
  },
  badgeText: {
    color: "#fff",
    fontSize: 9,
    fontFamily: "Poppins_700Bold",
  },
  section: {
    paddingHorizontal: 16,
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 12,
    fontFamily: "Poppins_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  summaryCard: {
    padding: 16,
    borderWidth: 1,
  },
  dateLabel: {
    fontSize: 13,
    fontFamily: "Poppins_500Medium",
    marginBottom: 14,
  },
  metricsRow: {
    flexDirection: "row",
  },
  metricBox: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 4,
  },
  metricValue: {
    fontSize: 28,
    fontFamily: "Poppins_700Bold",
  },
  metricLabel: {
    fontSize: 11,
    fontFamily: "Poppins_400Regular",
    marginTop: 2,
  },
  nextCard: {
    borderLeftWidth: 4,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  nextLabel: {
    fontSize: 10,
    fontFamily: "Poppins_600SemiBold",
    letterSpacing: 1.2,
    marginBottom: 10,
  },
  nextInfo: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 14,
  },
  nextAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  nextCustomer: {
    fontSize: 16,
    fontFamily: "Poppins_600SemiBold",
    marginBottom: 2,
  },
  nextServices: {
    fontSize: 13,
    fontFamily: "Poppins_400Regular",
    marginBottom: 4,
  },
  nextTimeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  nextTime: {
    fontSize: 13,
    fontFamily: "Poppins_500Medium",
  },
  nextActions: {
    flexDirection: "row",
    gap: 10,
  },
  nextCallBtn: {
    flex: 1,
    height: 38,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  nextCallText: {
    fontSize: 13,
    fontFamily: "Poppins_500Medium",
  },
  nextReadyBtn: {
    flex: 2,
    height: 38,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  nextReadyText: {
    fontSize: 13,
    fontFamily: "Poppins_600SemiBold",
    color: "#fff",
  },
  quickActions: {
    flexDirection: "row",
    gap: 10,
    paddingBottom: 4,
  },
  quickChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderRadius: 24,
  },
  quickChipText: {
    fontSize: 13,
    fontFamily: "Poppins_500Medium",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
    gap: 10,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Poppins_400Regular",
  },
  weekCard: {
    borderWidth: 1,
    overflow: "hidden",
  },
  weekHeader: {
    padding: 14,
    paddingBottom: 10,
  },
  weekTitle: {
    fontSize: 15,
    fontFamily: "Poppins_600SemiBold",
  },
  barChart: {
    flexDirection: "row",
    paddingHorizontal: 12,
    height: 100,
    alignItems: "flex-end",
    gap: 4,
  },
  barCol: {
    flex: 1,
    alignItems: "center",
    height: "100%",
    justifyContent: "flex-end",
  },
  barWrapper: {
    flex: 1,
    width: "70%",
    justifyContent: "flex-end",
  },
  bar: {
    width: "100%",
  },
  barLabel: {
    fontSize: 10,
    fontFamily: "Poppins_500Medium",
    marginTop: 4,
  },
  barCount: {
    fontSize: 10,
    fontFamily: "Poppins_400Regular",
  },
  weekFooter: {
    padding: 14,
    borderTopWidth: 1,
    marginTop: 4,
  },
  weekTotal: {
    fontSize: 13,
    fontFamily: "Poppins_500Medium",
  },
  sheetInput: {
    height: 48,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 14,
    fontFamily: "Poppins_400Regular",
  },
  sheetLabel: {
    fontSize: 13,
    fontFamily: "Poppins_600SemiBold",
  },
  serviceChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  serviceChipText: {
    fontSize: 12,
    fontFamily: "Poppins_500Medium",
  },
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  confirmDialog: {
    position: "absolute",
    bottom: "35%",
    left: 24,
    right: 24,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  confirmTitle: {
    fontSize: 17,
    fontFamily: "Poppins_600SemiBold",
    marginBottom: 8,
    textAlign: "center",
  },
  confirmSub: {
    fontSize: 13,
    fontFamily: "Poppins_400Regular",
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 20,
  },
  confirmButtons: {
    flexDirection: "row",
    gap: 10,
  },
  confirmBtn: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmBtnText: {
    fontSize: 14,
    fontFamily: "Poppins_600SemiBold",
  },
});
