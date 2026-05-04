import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "@/context/AppContext";
import { HOME_SERVICE_PROVIDERS, TIME_SLOTS_HOME } from "@/data/homeServices";
import { useColors } from "@/hooks/useColors";

const STEPS = ["Address", "Date & Time", "Confirm"];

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

export default function HomeServiceBookingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { providerId, serviceIds } = useLocalSearchParams();
  const { addHomeBooking, user } = useApp();

  const provider = HOME_SERVICE_PROVIDERS.find((p) => p.id === providerId);
  const selectedServiceIds = String(serviceIds || "").split(",").filter(Boolean);
  const selectedServices = provider?.services.filter((s) => selectedServiceIds.includes(s.id)) ?? [];
  const totalPrice = selectedServices.reduce((sum, s) => sum + s.price, 0);
  const totalDuration = selectedServices.reduce((sum, s) => sum + s.duration, 0);

  const [step, setStep] = useState(0);
  const [address, setAddress] = useState(user?.city || "");
  const [flatNo, setFlatNo] = useState("");
  const [landmark, setLandmark] = useState("");
  const [selectedDate, setSelectedDate] = useState<typeof DATES[0] | null>(null);
  const [selectedTime, setSelectedTime] = useState("");

  if (!provider) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Text>Provider not found</Text>
      </View>
    );
  }

  const fullAddress = [flatNo.trim(), address.trim(), landmark.trim()].filter(Boolean).join(", ");

  function canProceed() {
    if (step === 0) return address.trim().length >= 3;
    if (step === 1) return !!selectedDate && !!selectedTime;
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
    const bookingId = Date.now().toString() + Math.random().toString(36).substr(2, 5);
    const code = "HOM" + bookingId.slice(-6).toUpperCase();
    addHomeBooking({
      id: bookingId,
      providerId: provider.id,
      providerName: provider.name,
      category: provider.categoryLabel,
      services: selectedServices.map((s) => ({ name: s.name, price: s.price, duration: s.duration })),
      date: selectedDate?.full ?? "",
      time: selectedTime,
      address: fullAddress,
      status: "upcoming",
      totalPrice,
      totalDuration,
      bookingCode: code,
    });
    router.replace({
      pathname: "/home-services/confirmation",
      params: {
        providerId: provider.id,
        providerName: provider.name,
        category: provider.categoryLabel,
        services: selectedServices.map((s) => s.name).join(", "),
        date: selectedDate?.full ?? "",
        time: selectedTime,
        address: fullAddress,
        price: totalPrice,
        bookingCode: code,
      },
    } as any);
  }

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      backgroundColor: colors.background,
      paddingTop: (Platform.OS === "web" ? 67 : insets.top) + 8,
      paddingHorizontal: 16, paddingBottom: 12,
      borderBottomWidth: 1, borderBottomColor: colors.gray100,
      flexDirection: "row", alignItems: "center", gap: 12,
    },
    backBtn: {
      width: 36, height: 36, borderRadius: 18,
      backgroundColor: colors.gray50, alignItems: "center", justifyContent: "center",
    },
    headerTitle: { fontSize: 16, fontFamily: "Poppins_600SemiBold", color: colors.gray800, flex: 1 },
    progressBar: { height: 3, backgroundColor: colors.gray100 },
    progressFill: {
      height: 3, backgroundColor: colors.primary,
      width: `${((step + 1) / STEPS.length) * 100}%`,
    },
    stepsRow: { flexDirection: "row", paddingHorizontal: 16, paddingVertical: 12 },
    stepItem: { flex: 1, alignItems: "center" },
    stepCircle: {
      width: 24, height: 24, borderRadius: 12,
      backgroundColor: colors.gray200, alignItems: "center", justifyContent: "center", marginBottom: 4,
    },
    stepCircleActive: { backgroundColor: colors.primary },
    stepCircleDone: { backgroundColor: colors.success },
    stepNum: { fontSize: 11, fontFamily: "Poppins_600SemiBold", color: colors.gray400 },
    stepNumActive: { color: "#fff" },
    stepLabel: { fontSize: 10, fontFamily: "Poppins_400Regular", color: colors.gray400, textAlign: "center" },
    stepLabelActive: { color: colors.primary, fontFamily: "Poppins_500Medium" },
    content: { flex: 1, padding: 16 },
    sectionTitle: { fontSize: 16, fontFamily: "Poppins_600SemiBold", color: colors.gray800, marginBottom: 16 },
    label: { fontSize: 12, fontFamily: "Poppins_500Medium", color: colors.gray600, marginBottom: 6, marginTop: 14 },
    input: {
      backgroundColor: colors.gray50, borderRadius: 10,
      borderWidth: 1.5, borderColor: colors.gray200,
      paddingHorizontal: 14, paddingVertical: 12,
      fontSize: 14, fontFamily: "Poppins_400Regular", color: colors.gray800,
    },
    inputFocus: { borderColor: colors.primary },
    addressNote: {
      fontSize: 12, fontFamily: "Poppins_400Regular", color: colors.gray400,
      marginTop: 8, lineHeight: 18,
    },
    datePicker: { flexDirection: "row", gap: 10, marginBottom: 20 },
    dateCard: {
      width: 58, height: 72, borderRadius: 12,
      borderWidth: 1.5, borderColor: colors.border, alignItems: "center", justifyContent: "center",
    },
    dateCardSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
    dateDay: { fontSize: 11, fontFamily: "Poppins_500Medium", color: colors.gray600 },
    dateDaySelected: { color: "rgba(255,255,255,0.8)" },
    dateNum: { fontSize: 20, fontFamily: "Poppins_700Bold", color: colors.gray800 },
    dateNumSelected: { color: "#fff" },
    dateMonth: { fontSize: 11, fontFamily: "Poppins_400Regular", color: colors.gray400 },
    dateMonthSelected: { color: "rgba(255,255,255,0.7)" },
    timeSlotsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    timeSlot: {
      width: "29%", height: 40, borderRadius: 8,
      borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center",
    },
    timeSlotSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
    timeSlotText: { fontSize: 12, fontFamily: "Poppins_500Medium", color: colors.gray800 },
    timeSlotTextSelected: { color: "#fff" },
    confirmCard: {
      backgroundColor: colors.gray50, borderRadius: 12, padding: 14, gap: 12,
    },
    confirmRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
    confirmLabel: { fontSize: 13, fontFamily: "Poppins_400Regular", color: colors.gray600 },
    confirmValue: {
      fontSize: 13, fontFamily: "Poppins_500Medium", color: colors.gray800,
      maxWidth: "55%", textAlign: "right",
    },
    divider: { height: 1, backgroundColor: colors.gray200 },
    homeBadge: {
      flexDirection: "row", alignItems: "center", gap: 6,
      backgroundColor: colors.successLight, borderRadius: 8, padding: 10, marginTop: 12,
    },
    homeBadgeText: { fontSize: 12, fontFamily: "Poppins_400Regular", color: colors.gray800, flex: 1 },
    bottomBar: {
      backgroundColor: colors.background, borderTopWidth: 1, borderTopColor: colors.gray100,
      paddingHorizontal: 16, paddingTop: 12,
      paddingBottom: (Platform.OS === "web" ? 34 : insets.bottom) + 12,
    },
    summary: {
      flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10,
    },
    summaryText: { fontSize: 13, fontFamily: "Poppins_400Regular", color: colors.gray600 },
    summaryPrice: { fontSize: 18, fontFamily: "Poppins_700Bold", color: colors.gray800 },
    nextBtn: {
      backgroundColor: colors.primary, borderRadius: 24, height: 50,
      alignItems: "center", justifyContent: "center",
    },
    nextBtnDisabled: { backgroundColor: colors.gray200 },
    nextBtnText: { fontSize: 15, fontFamily: "Poppins_600SemiBold", color: "#fff" },
  });

  return (
    <View style={s.container}>
      <View style={s.header}>
        <TouchableOpacity
          style={s.backBtn}
          onPress={() => (step > 0 ? setStep((s) => s - 1) : router.back())}
          activeOpacity={0.8}
        >
          <Ionicons name="arrow-back" size={18} color={colors.gray800} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Book — {provider.name}</Text>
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

      <ScrollView style={s.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {step === 0 && (
          <>
            <Text style={s.sectionTitle}>Where should we come?</Text>
            <Text style={s.label}>Flat / House No. & Building Name</Text>
            <TextInput
              style={s.input} value={flatNo} onChangeText={setFlatNo}
              placeholder="e.g. 204, Sunshine Apartments"
              placeholderTextColor={colors.gray400}
            />
            <Text style={s.label}>Area / City *</Text>
            <TextInput
              style={s.input} value={address} onChangeText={setAddress}
              placeholder="e.g. Andheri West, Mumbai"
              placeholderTextColor={colors.gray400}
            />
            <Text style={s.label}>Landmark (optional)</Text>
            <TextInput
              style={s.input} value={landmark} onChangeText={setLandmark}
              placeholder="e.g. Near Infiniti Mall"
              placeholderTextColor={colors.gray400}
            />
            <Text style={s.addressNote}>
              The service provider will contact you before arrival to confirm the address.
            </Text>
          </>
        )}

        {step === 1 && (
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
              {TIME_SLOTS_HOME.map((slot) => (
                <TouchableOpacity
                  key={slot}
                  style={[s.timeSlot, selectedTime === slot && s.timeSlotSelected]}
                  onPress={() => setSelectedTime(slot)}
                  activeOpacity={0.8}
                >
                  <Text style={[s.timeSlotText, selectedTime === slot && s.timeSlotTextSelected]}>
                    {slot}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        {step === 2 && (
          <>
            <Text style={s.sectionTitle}>Confirm Booking</Text>
            <View style={s.confirmCard}>
              <View style={s.confirmRow}>
                <Text style={s.confirmLabel}>Provider</Text>
                <Text style={s.confirmValue}>{provider.name}</Text>
              </View>
              <View style={s.divider} />
              <View style={s.confirmRow}>
                <Text style={s.confirmLabel}>Service Type</Text>
                <Text style={s.confirmValue}>{provider.categoryLabel}</Text>
              </View>
              <View style={s.divider} />
              <View style={s.confirmRow}>
                <Text style={s.confirmLabel}>Services</Text>
                <Text style={s.confirmValue}>{selectedServices.map((s) => s.name).join(", ")}</Text>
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
                <Text style={s.confirmLabel}>Address</Text>
                <Text style={s.confirmValue}>{fullAddress}</Text>
              </View>
              <View style={s.divider} />
              <View style={s.confirmRow}>
                <Text style={[s.confirmLabel, { fontFamily: "Poppins_600SemiBold", color: colors.gray800 }]}>Total</Text>
                <Text style={[s.confirmValue, { fontFamily: "Poppins_700Bold", color: colors.primary, fontSize: 16 }]}>
                  ₹{totalPrice}
                </Text>
              </View>
            </View>
            <View style={s.homeBadge}>
              <Ionicons name="home" size={16} color={colors.success} />
              <Text style={s.homeBadgeText}>
                The provider will travel to your address. Travel charges (if any) will be communicated before arrival.
              </Text>
            </View>
          </>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      <View style={s.bottomBar}>
        <View style={s.summary}>
          <Text style={s.summaryText}>
            {selectedServices.length} service{selectedServices.length > 1 ? "s" : ""} · {totalDuration} min
          </Text>
          <Text style={s.summaryPrice}>₹{totalPrice}</Text>
        </View>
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
