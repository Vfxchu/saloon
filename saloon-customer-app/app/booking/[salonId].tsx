import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "@/context/AppContext";
import { SALONS, TIME_SLOTS, UNAVAILABLE_SLOTS } from "@/data/salons";
import { useColors } from "@/hooks/useColors";
import type { Service } from "@/data/salons";

const STEPS = ["Services", "Stylist", "Date & Time", "Confirm"];

const DATES = Array.from({ length: 7 }, (_, i) => {
  const d = new Date();
  d.setDate(d.getDate() + i);
  return {
    id: d.toISOString().split("T")[0],
    day: d.toLocaleDateString("en-IN", { weekday: "short" }),
    date: d.getDate(),
    month: d.toLocaleDateString("en-IN", { month: "short" }),
    full: d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
  };
});

export default function BookingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { salonId, serviceId } = useLocalSearchParams();
  const { addBooking } = useApp();

  const salon = SALONS.find((s) => s.id === salonId);
  const [step, setStep] = useState(0);
  const [selectedServices, setSelectedServices] = useState<Service[]>(
    serviceId && salon ? salon.services.filter((sv) => sv.id === serviceId) : []
  );
  const [selectedStylist, setSelectedStylist] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<typeof DATES[0] | null>(null);
  const [selectedTime, setSelectedTime] = useState<string>("");

  if (!salon) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Text>Salon not found</Text>
      </View>
    );
  }

  const totalPrice = selectedServices.reduce((acc, sv) => acc + sv.price, 0);
  const totalDuration = selectedServices.reduce((acc, sv) => acc + sv.duration, 0);

  function toggleService(sv: Service) {
    setSelectedServices((prev) =>
      prev.find((s) => s.id === sv.id)
        ? prev.filter((s) => s.id !== sv.id)
        : [...prev, sv]
    );
  }

  function canProceed() {
    if (step === 0) return selectedServices.length > 0;
    if (step === 1) return true;
    if (step === 2) return !!selectedDate && !!selectedTime;
    return true;
  }

  function handleNext() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (step < STEPS.length - 1) {
      setStep((s) => s + 1);
    } else {
      confirmBooking();
    }
  }

  function confirmBooking() {
    const stylist = salon.stylists.find((s) => s.id === selectedStylist) ?? salon.stylists[0];
    const bookingId = Date.now().toString() + Math.random().toString(36).substr(2, 5);
    addBooking({
      id: bookingId,
      salonId: salon.id,
      salonName: salon.name,
      salonImage: "",
      services: selectedServices.map((sv) => ({ name: sv.name, price: sv.price, duration: sv.duration })),
      date: selectedDate?.full ?? "",
      time: selectedTime,
      stylist: stylist?.name ?? "Any",
      status: "upcoming",
      totalPrice,
      totalDuration,
      bookingCode: "SLN" + bookingId.slice(-6).toUpperCase(),
    });
    router.replace({
      pathname: "/booking/confirmation",
      params: {
        salonId: salon.id,
        salonName: salon.name,
        services: selectedServices.map((sv) => sv.name).join(", "),
        date: selectedDate?.full ?? "",
        time: selectedTime,
        price: totalPrice,
        duration: totalDuration,
        bookingCode: "SLN" + bookingId.slice(-6).toUpperCase(),
      },
    } as any);
  }

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      backgroundColor: colors.background,
      paddingTop: (Platform.OS === "web" ? 67 : insets.top) + 8,
      paddingHorizontal: 16,
      paddingBottom: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.gray100,
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    backBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.gray50,
      alignItems: "center",
      justifyContent: "center",
    },
    headerTitle: {
      fontSize: 16,
      fontFamily: "Poppins_600SemiBold",
      color: colors.gray800,
      flex: 1,
    },
    progressBar: {
      height: 3,
      backgroundColor: colors.gray100,
    },
    progressFill: {
      height: 3,
      backgroundColor: colors.primary,
      width: `${((step + 1) / STEPS.length) * 100}%`,
    },
    stepsRow: {
      flexDirection: "row",
      paddingHorizontal: 16,
      paddingVertical: 12,
      gap: 0,
    },
    stepItem: {
      flex: 1,
      alignItems: "center",
    },
    stepCircle: {
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: colors.gray200,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 4,
    },
    stepCircleActive: { backgroundColor: colors.primary },
    stepCircleDone: { backgroundColor: colors.success },
    stepNum: {
      fontSize: 11,
      fontFamily: "Poppins_600SemiBold",
      color: colors.gray400,
    },
    stepNumActive: { color: "#fff" },
    stepLabel: {
      fontSize: 10,
      fontFamily: "Poppins_400Regular",
      color: colors.gray400,
      textAlign: "center",
    },
    stepLabelActive: { color: colors.primary, fontFamily: "Poppins_500Medium" },
    content: { flex: 1, padding: 16 },
    sectionTitle: {
      fontSize: 16,
      fontFamily: "Poppins_600SemiBold",
      color: colors.gray800,
      marginBottom: 14,
    },
    serviceRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.gray100,
      gap: 12,
    },
    checkbox: {
      width: 22,
      height: 22,
      borderRadius: 6,
      borderWidth: 1.5,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
    },
    checkboxChecked: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    serviceInfo: { flex: 1 },
    serviceName: {
      fontSize: 14,
      fontFamily: "Poppins_500Medium",
      color: colors.gray800,
    },
    serviceMeta: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginTop: 3,
    },
    serviceMetaText: {
      fontSize: 12,
      fontFamily: "Poppins_400Regular",
      color: colors.gray600,
    },
    servicePrice: {
      fontSize: 15,
      fontFamily: "Poppins_700Bold",
      color: colors.gray800,
    },
    stylistCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      padding: 14,
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: colors.border,
      marginBottom: 10,
    },
    stylistCardSelected: {
      backgroundColor: colors.primaryLight,
      borderColor: colors.primary,
    },
    stylistAvatar: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.gray100,
      alignItems: "center",
      justifyContent: "center",
    },
    stylistInitial: {
      fontSize: 18,
      fontFamily: "Poppins_700Bold",
      color: colors.primary,
    },
    stylistInfo: { flex: 1 },
    stylistName: {
      fontSize: 14,
      fontFamily: "Poppins_600SemiBold",
      color: colors.gray800,
    },
    stylistRole: {
      fontSize: 12,
      fontFamily: "Poppins_400Regular",
      color: colors.gray600,
    },
    stylistExp: {
      fontSize: 11,
      fontFamily: "Poppins_400Regular",
      color: colors.gray400,
    },
    datePicker: {
      flexDirection: "row",
      gap: 10,
      marginBottom: 20,
    },
    dateCard: {
      width: 58,
      height: 72,
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
    },
    dateCardSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    dateDay: {
      fontSize: 11,
      fontFamily: "Poppins_500Medium",
      color: colors.gray600,
    },
    dateDaySelected: { color: "rgba(255,255,255,0.8)" },
    dateNum: {
      fontSize: 20,
      fontFamily: "Poppins_700Bold",
      color: colors.gray800,
    },
    dateNumSelected: { color: "#fff" },
    dateMonth: {
      fontSize: 11,
      fontFamily: "Poppins_400Regular",
      color: colors.gray400,
    },
    dateMonthSelected: { color: "rgba(255,255,255,0.7)" },
    timeSlotsGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    timeSlot: {
      width: "29%",
      height: 40,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
    },
    timeSlotSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    timeSlotUnavailable: {
      backgroundColor: colors.gray50,
      borderColor: "transparent",
    },
    timeSlotText: {
      fontSize: 12,
      fontFamily: "Poppins_500Medium",
      color: colors.gray800,
    },
    timeSlotTextSelected: { color: "#fff" },
    timeSlotTextUnavailable: {
      color: colors.gray400,
      textDecorationLine: "line-through",
    },
    confirmCard: {
      backgroundColor: colors.gray50,
      borderRadius: 12,
      padding: 14,
      gap: 12,
    },
    confirmRow: {
      flexDirection: "row",
      justifyContent: "space-between",
    },
    confirmLabel: {
      fontSize: 13,
      fontFamily: "Poppins_400Regular",
      color: colors.gray600,
    },
    confirmValue: {
      fontSize: 13,
      fontFamily: "Poppins_500Medium",
      color: colors.gray800,
      maxWidth: "60%",
      textAlign: "right",
    },
    divider: {
      height: 1,
      backgroundColor: colors.gray200,
    },
    bottomBar: {
      backgroundColor: colors.background,
      borderTopWidth: 1,
      borderTopColor: colors.gray100,
      paddingHorizontal: 16,
      paddingTop: 12,
      paddingBottom: (Platform.OS === "web" ? 34 : insets.bottom) + 12,
    },
    summary: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 10,
    },
    summaryText: {
      fontSize: 13,
      fontFamily: "Poppins_400Regular",
      color: colors.gray600,
    },
    summaryPrice: {
      fontSize: 18,
      fontFamily: "Poppins_700Bold",
      color: colors.gray800,
    },
    nextBtn: {
      backgroundColor: colors.primary,
      borderRadius: 24,
      height: 50,
      alignItems: "center",
      justifyContent: "center",
    },
    nextBtnDisabled: {
      backgroundColor: colors.gray200,
    },
    nextBtnText: {
      fontSize: 15,
      fontFamily: "Poppins_600SemiBold",
      color: "#fff",
    },
  });

  return (
    <View style={s.container}>
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => (step > 0 ? setStep(s => s - 1) : router.back())} activeOpacity={0.8}>
          <Ionicons name="arrow-back" size={18} color={colors.gray800} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Book at {salon.name}</Text>
      </View>
      <View style={s.progressBar}>
        <View style={s.progressFill} />
      </View>

      <View style={s.stepsRow}>
        {STEPS.map((label, i) => (
          <View key={label} style={s.stepItem}>
            <View style={[s.stepCircle, i === step && s.stepCircleActive, i < step && s.stepCircleDone]}>
              {i < step ? (
                <Ionicons name="checkmark" size={13} color="#fff" />
              ) : (
                <Text style={[s.stepNum, i === step && s.stepNumActive]}>{i + 1}</Text>
              )}
            </View>
            <Text style={[s.stepLabel, i === step && s.stepLabelActive]}>{label}</Text>
          </View>
        ))}
      </View>

      <ScrollView style={s.content} showsVerticalScrollIndicator={false}>
        {step === 0 && (
          <>
            <Text style={s.sectionTitle}>Choose Services</Text>
            {salon.services.map((sv) => {
              const isSelected = selectedServices.some((s) => s.id === sv.id);
              return (
                <TouchableOpacity
                  key={sv.id}
                  style={s.serviceRow}
                  onPress={() => toggleService(sv)}
                  activeOpacity={0.8}
                >
                  <View style={[s.checkbox, isSelected && s.checkboxChecked]}>
                    {isSelected && <Ionicons name="checkmark" size={14} color="#fff" />}
                  </View>
                  <View style={s.serviceInfo}>
                    <Text style={s.serviceName}>{sv.name}</Text>
                    <View style={s.serviceMeta}>
                      <Ionicons name="time-outline" size={12} color={colors.gray400} />
                      <Text style={s.serviceMetaText}>{sv.duration} min</Text>
                      <Text style={[s.serviceMetaText, { color: colors.gray400 }]}>· {sv.category}</Text>
                    </View>
                  </View>
                  <Text style={s.servicePrice}>₹{sv.price}</Text>
                </TouchableOpacity>
              );
            })}
          </>
        )}

        {step === 1 && (
          <>
            <Text style={s.sectionTitle}>Choose Stylist</Text>
            <TouchableOpacity
              style={[s.stylistCard, selectedStylist === "any" && s.stylistCardSelected]}
              onPress={() => setSelectedStylist("any")}
              activeOpacity={0.8}
            >
              <View style={s.stylistAvatar}>
                <Ionicons name="people-outline" size={22} color={colors.primary} />
              </View>
              <View style={s.stylistInfo}>
                <Text style={s.stylistName}>Any Available Stylist</Text>
                <Text style={s.stylistRole}>Best match for your selected services</Text>
              </View>
              {selectedStylist === "any" && <Ionicons name="checkmark-circle" size={22} color={colors.primary} />}
            </TouchableOpacity>
            {salon.stylists.map((stylist) => (
              <TouchableOpacity
                key={stylist.id}
                style={[s.stylistCard, selectedStylist === stylist.id && s.stylistCardSelected]}
                onPress={() => setSelectedStylist(stylist.id)}
                activeOpacity={0.8}
              >
                <View style={s.stylistAvatar}>
                  <Text style={s.stylistInitial}>{stylist.name.charAt(0)}</Text>
                </View>
                <View style={s.stylistInfo}>
                  <Text style={s.stylistName}>{stylist.name}</Text>
                  <Text style={s.stylistRole}>{stylist.role}</Text>
                  <Text style={s.stylistExp}>{stylist.experience} experience</Text>
                </View>
                {selectedStylist === stylist.id && <Ionicons name="checkmark-circle" size={22} color={colors.primary} />}
              </TouchableOpacity>
            ))}
          </>
        )}

        {step === 2 && (
          <>
            <Text style={s.sectionTitle}>Choose Date</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
              <View style={s.datePicker}>
                {DATES.map((d) => (
                  <TouchableOpacity
                    key={d.id}
                    style={[s.dateCard, selectedDate?.id === d.id && s.dateCardSelected]}
                    onPress={() => setSelectedDate(d)}
                    activeOpacity={0.8}
                  >
                    <Text style={[s.dateDay, selectedDate?.id === d.id && s.dateDaySelected]}>{d.day}</Text>
                    <Text style={[s.dateNum, selectedDate?.id === d.id && s.dateNumSelected]}>{d.date}</Text>
                    <Text style={[s.dateMonth, selectedDate?.id === d.id && s.dateMonthSelected]}>{d.month}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <Text style={[s.sectionTitle, { marginBottom: 12 }]}>Choose Time</Text>
            <View style={s.timeSlotsGrid}>
              {TIME_SLOTS.map((slot) => {
                const unavailable = UNAVAILABLE_SLOTS.includes(slot);
                const selected = selectedTime === slot;
                return (
                  <TouchableOpacity
                    key={slot}
                    style={[s.timeSlot, selected && s.timeSlotSelected, unavailable && s.timeSlotUnavailable]}
                    onPress={() => !unavailable && setSelectedTime(slot)}
                    disabled={unavailable}
                    activeOpacity={0.8}
                  >
                    <Text style={[s.timeSlotText, selected && s.timeSlotTextSelected, unavailable && s.timeSlotTextUnavailable]}>
                      {slot}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        )}

        {step === 3 && (
          <>
            <Text style={s.sectionTitle}>Confirm Booking</Text>
            <View style={s.confirmCard}>
              <View style={s.confirmRow}>
                <Text style={s.confirmLabel}>Salon</Text>
                <Text style={s.confirmValue}>{salon.name}</Text>
              </View>
              <View style={s.divider} />
              <View style={s.confirmRow}>
                <Text style={s.confirmLabel}>Services</Text>
                <Text style={s.confirmValue}>{selectedServices.map((sv) => sv.name).join(", ")}</Text>
              </View>
              <View style={s.divider} />
              <View style={s.confirmRow}>
                <Text style={s.confirmLabel}>Date</Text>
                <Text style={s.confirmValue}>{selectedDate?.full}</Text>
              </View>
              <View style={s.divider} />
              <View style={s.confirmRow}>
                <Text style={s.confirmLabel}>Time</Text>
                <Text style={s.confirmValue}>{selectedTime}</Text>
              </View>
              <View style={s.divider} />
              <View style={s.confirmRow}>
                <Text style={s.confirmLabel}>Duration</Text>
                <Text style={s.confirmValue}>{totalDuration} min</Text>
              </View>
              <View style={s.divider} />
              <View style={s.confirmRow}>
                <Text style={[s.confirmLabel, { fontFamily: "Poppins_600SemiBold", color: colors.gray800 }]}>Total</Text>
                <Text style={[s.confirmValue, { fontFamily: "Poppins_700Bold", color: colors.primary, fontSize: 16 }]}>
                  ₹{totalPrice}
                </Text>
              </View>
            </View>
          </>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      <View style={s.bottomBar}>
        {selectedServices.length > 0 && (
          <View style={s.summary}>
            <Text style={s.summaryText}>
              {selectedServices.length} service{selectedServices.length > 1 ? "s" : ""} · {totalDuration} min
            </Text>
            <Text style={s.summaryPrice}>₹{totalPrice}</Text>
          </View>
        )}
        <TouchableOpacity
          style={[s.nextBtn, !canProceed() && s.nextBtnDisabled]}
          onPress={handleNext}
          disabled={!canProceed()}
          activeOpacity={0.85}
        >
          <Text style={s.nextBtnText}>
            {step === STEPS.length - 1 ? "Confirm Booking" : "Continue"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
