import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Platform,
  Animated,
  Switch,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import { OnboardingProgress } from "@/components/OnboardingProgress";
import { PrimaryButton } from "@/components/PrimaryButton";
import type { BusinessProfile, UserMode, Service, DayHours } from "@/context/AppContext";

type Step =
  | "welcome"
  | "name"
  | "phone"
  | "salon_name"
  | "salon_type"
  | "services"
  | "hours"
  | "freelancer_title"
  | "freelancer_services"
  | "freelancer_availability"
  | "complete";

const STEPS_SALON: Step[] = ["welcome", "name", "phone", "salon_name", "salon_type", "services", "hours", "complete"];
const STEPS_FREELANCER: Step[] = ["welcome", "name", "phone", "freelancer_title", "freelancer_services", "freelancer_availability", "complete"];

const SERVICE_CATEGORIES = ["Hair", "Beard & Shave", "Skin & Facial", "Spa & Massage", "Bridal", "Kids", "Combo", "Other"];

const FREELANCER_TITLES = [
  "Personal Barber",
  "Mehndi Artist",
  "Bridal Makeup Artist",
  "Party Makeup Artist",
  "Hair Stylist",
  "Spa Therapist",
  "Nail Artist",
  "Kids Grooming",
  "Men's Grooming",
  "Other",
];

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const DEFAULT_HOURS: Record<string, DayHours> = {
  Monday: { open: true, start: "09:00 AM", end: "09:00 PM" },
  Tuesday: { open: true, start: "09:00 AM", end: "09:00 PM" },
  Wednesday: { open: true, start: "09:00 AM", end: "09:00 PM" },
  Thursday: { open: true, start: "09:00 AM", end: "09:00 PM" },
  Friday: { open: true, start: "09:00 AM", end: "09:00 PM" },
  Saturday: { open: true, start: "09:00 AM", end: "08:00 PM" },
  Sunday: { open: false, start: "09:00 AM", end: "06:00 PM" },
};

export default function OnboardingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { completeOnboarding } = useApp();

  const [mode, setMode] = useState<UserMode | null>(null);
  const [step, setStep] = useState<Step>("welcome");
  const [ownerName, setOwnerName] = useState("");
  const [phone, setPhone] = useState("");
  const [salonName, setSalonName] = useState("");
  const [salonType, setSalonType] = useState<"mens" | "womens" | "unisex" | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [hours, setHours] = useState<Record<string, DayHours>>(DEFAULT_HOURS);
  const [freelancerTitles, setFreelancerTitles] = useState<string[]>([]);
  const [addingService, setAddingService] = useState(false);
  const [newServiceName, setNewServiceName] = useState("");
  const [newServiceCategory, setNewServiceCategory] = useState(SERVICE_CATEGORIES[0]);
  const [newServiceDuration, setNewServiceDuration] = useState(30);
  const [newServicePrice, setNewServicePrice] = useState("");

  const steps = mode === "freelancer" ? STEPS_FREELANCER : STEPS_SALON;
  const currentIndex = steps.indexOf(step);
  const progress = step === "welcome" ? 8 : Math.round(((currentIndex) / (steps.length - 1)) * 100);

  const next = (nextStep?: Step) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const idx = steps.indexOf(step);
    const ns = nextStep ?? steps[idx + 1];
    if (ns) setStep(ns);
  };

  const handleComplete = async () => {
    const isFreelancer = mode === "freelancer";
    const trimmedOwner = ownerName.trim();
    const trimmedSalon = salonName.trim();
    const displayName = isFreelancer
      ? (trimmedOwner || "Freelancer")
      : (trimmedSalon || "My Salon");
    const profile: BusinessProfile = {
      mode: mode ?? "salon_owner",
      ownerName: trimmedOwner,
      phone,
      salonName: displayName,
      salonType: salonType ?? "unisex",
      address: isFreelancer ? "Home services" : "123 MG Road, Bengaluru",
      city: "Bengaluru",
      hours,
      services,
      staff: [],
      totalStaff: isFreelancer ? 1 : 2,
      slotDuration: 30,
      parallelCapacity: isFreelancer ? 1 : 2,
      breakDuration: 0,
      bio: isFreelancer ? freelancerTitles.join(" · ") : "",
      travelRadius: 10,
      isOnline: true,
      notificationCount: 3,
    };
    await completeOnboarding(profile);
    router.replace("/(tabs)");
  };

  const addService = () => {
    if (!newServiceName || !newServicePrice) return;
    const svc: Service = {
      id: Date.now().toString(),
      category: newServiceCategory,
      name: newServiceName,
      duration: newServiceDuration,
      price: parseInt(newServicePrice),
    };
    setServices((prev) => [...prev, svc]);
    setNewServiceName("");
    setNewServicePrice("");
    setAddingService(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPad = insets.bottom + (Platform.OS === "web" ? 34 : 0);

  const renderStep = () => {
    switch (step) {
      case "welcome":
        return (
          <View style={styles.stepContainer}>
            <Text style={[styles.bigHeading, { color: colors.gray800 }]}>Welcome to</Text>
            <Text style={[styles.brandName, { color: colors.primary }]}>Salon Business</Text>
            <Text style={[styles.subheading, { color: colors.gray500 }]}>
              Set up your business and start receiving bookings
            </Text>
            <View style={styles.modeCards}>
              {(
                [
                  {
                    value: "salon_owner" as UserMode,
                    icon: "scissors",
                    title: "I own a Salon",
                    sub: "Manage your shop, staff, and bookings",
                  },
                  {
                    value: "freelancer" as UserMode,
                    icon: "briefcase",
                    title: "I'm a Freelancer",
                    sub: "Offer home services — makeup, mehndi, barber",
                  },
                ] as { value: UserMode; icon: any; title: string; sub: string }[]
              ).map((m) => (
                <TouchableOpacity
                  key={m.value}
                  onPress={() => {
                    setMode(m.value);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                  activeOpacity={0.8}
                  style={[
                    styles.modeCard,
                    {
                      backgroundColor: mode === m.value ? colors.primaryLight : colors.card,
                      borderColor: mode === m.value ? colors.primary : colors.border,
                      borderRadius: colors.radius,
                    },
                  ]}
                >
                  <View style={[styles.modeIconWrap, { backgroundColor: mode === m.value ? colors.primary : colors.gray100 }]}>
                    <Feather name={m.icon} size={22} color={mode === m.value ? "#fff" : colors.gray600} />
                  </View>
                  <View style={styles.modeTextWrap}>
                    <Text style={[styles.modeTitle, { color: colors.gray800 }]}>{m.title}</Text>
                    <Text style={[styles.modeSub, { color: colors.gray500 }]}>{m.sub}</Text>
                  </View>
                  {mode === m.value && (
                    <View style={[styles.modeCheck, { backgroundColor: colors.primary }]}>
                      <Feather name="check" size={14} color="#fff" />
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      case "name":
        return (
          <View style={styles.stepContainer}>
            <Text style={[styles.heading, { color: colors.gray800 }]}>What's your name?</Text>
            <Text style={[styles.subheading, { color: colors.gray500 }]}>
              This won't be shown to customers
            </Text>
            <TextInput
              autoFocus
              value={ownerName}
              onChangeText={setOwnerName}
              placeholder="Your full name"
              placeholderTextColor={colors.gray400}
              style={[styles.input, { borderColor: colors.border, color: colors.gray800, backgroundColor: colors.card, borderRadius: 10 }]}
            />
          </View>
        );

      case "phone":
        return (
          <View style={styles.stepContainer}>
            <Text style={[styles.heading, { color: colors.gray800 }]}>Your phone number</Text>
            <Text style={[styles.subheading, { color: colors.gray500 }]}>
              Customers will use this to reach you
            </Text>
            <View style={[styles.phoneRow, { borderColor: colors.border, backgroundColor: colors.card, borderRadius: 10 }]}>
              <Text style={[styles.phonePrefix, { color: colors.gray600 }]}>+91</Text>
              <View style={[styles.phoneDivider, { backgroundColor: colors.border }]} />
              <TextInput
                value={phone}
                onChangeText={setPhone}
                placeholder="Enter 10-digit number"
                placeholderTextColor={colors.gray400}
                keyboardType="phone-pad"
                maxLength={10}
                style={[styles.phoneInput, { color: colors.gray800 }]}
              />
            </View>
          </View>
        );

      case "salon_name":
        return (
          <View style={styles.stepContainer}>
            <Text style={[styles.heading, { color: colors.gray800 }]}>What's your salon called?</Text>
            <Text style={[styles.subheading, { color: colors.gray500 }]}>
              This is the name customers will see
            </Text>
            <TextInput
              autoFocus
              value={salonName}
              onChangeText={setSalonName}
              placeholder="e.g., Blade & Co."
              placeholderTextColor={colors.gray400}
              style={[styles.input, { borderColor: colors.border, color: colors.gray800, backgroundColor: colors.card, borderRadius: 10 }]}
            />
          </View>
        );

      case "salon_type":
        return (
          <View style={styles.stepContainer}>
            <Text style={[styles.heading, { color: colors.gray800 }]}>Who does your salon serve?</Text>
            <View style={styles.typeRow}>
              {([
                { value: "mens", icon: "user", label: "Men's" },
                { value: "womens", icon: "user", label: "Women's" },
                { value: "unisex", icon: "users", label: "Unisex" },
              ] as { value: "mens" | "womens" | "unisex"; icon: any; label: string }[]).map((t) => (
                <TouchableOpacity
                  key={t.value}
                  onPress={() => {
                    setSalonType(t.value);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                  activeOpacity={0.8}
                  style={[
                    styles.typeCard,
                    {
                      backgroundColor: salonType === t.value ? colors.primaryLight : colors.card,
                      borderColor: salonType === t.value ? colors.primary : colors.border,
                      borderRadius: 10,
                    },
                  ]}
                >
                  <Feather name={t.icon} size={20} color={salonType === t.value ? colors.primary : colors.gray600} />
                  <Text style={[styles.typeLabel, { color: salonType === t.value ? colors.primary : colors.gray700 }]}>
                    {t.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      case "services":
      case "freelancer_services":
        return (
          <View style={styles.stepContainer}>
            <Text style={[styles.heading, { color: colors.gray800 }]}>What services do you offer?</Text>
            <Text style={[styles.subheading, { color: colors.gray500 }]}>
              Add your services with prices — edit anytime
            </Text>
            {services.map((svc) => (
              <View key={svc.id} style={[styles.serviceItem, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: 10 }]}>
                <View style={styles.serviceInfo}>
                  <Text style={[styles.serviceName, { color: colors.gray800 }]}>{svc.name}</Text>
                  <Text style={[styles.serviceMeta, { color: colors.gray500 }]}>
                    {svc.duration} min · ₹{svc.price}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => setServices((p) => p.filter((s) => s.id !== svc.id))}>
                  <Feather name="trash-2" size={16} color={colors.gray400} />
                </TouchableOpacity>
              </View>
            ))}
            {addingService ? (
              <View style={[styles.addServiceForm, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: 10 }]}>
                <Text style={[styles.formLabel, { color: colors.gray600 }]}>Category</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
                  <View style={{ flexDirection: "row", gap: 8 }}>
                    {SERVICE_CATEGORIES.map((cat) => (
                      <TouchableOpacity
                        key={cat}
                        onPress={() => setNewServiceCategory(cat)}
                        style={[
                          styles.chip,
                          {
                            backgroundColor: newServiceCategory === cat ? colors.primary : colors.gray100,
                            borderColor: newServiceCategory === cat ? colors.primary : colors.border,
                          },
                        ]}
                      >
                        <Text style={[styles.chipText, { color: newServiceCategory === cat ? "#fff" : colors.gray700 }]}>
                          {cat}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
                <TextInput
                  value={newServiceName}
                  onChangeText={setNewServiceName}
                  placeholder="Service name"
                  placeholderTextColor={colors.gray400}
                  style={[styles.formInput, { borderColor: colors.border, color: colors.gray800, borderRadius: 8 }]}
                />
                <View style={styles.formRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.formLabel, { color: colors.gray600 }]}>Duration (min)</Text>
                    <View style={styles.stepperRow}>
                      {[15, 30, 45, 60, 90, 120].map((d) => (
                        <TouchableOpacity
                          key={d}
                          onPress={() => setNewServiceDuration(d)}
                          style={[
                            styles.durationChip,
                            {
                              backgroundColor: newServiceDuration === d ? colors.primary : colors.gray100,
                              borderRadius: 6,
                            },
                          ]}
                        >
                          <Text style={[styles.chipText, { color: newServiceDuration === d ? "#fff" : colors.gray700 }]}>
                            {d}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                </View>
                <Text style={[styles.formLabel, { color: colors.gray600 }]}>Price (₹)</Text>
                <TextInput
                  value={newServicePrice}
                  onChangeText={setNewServicePrice}
                  placeholder="e.g. 300"
                  placeholderTextColor={colors.gray400}
                  keyboardType="numeric"
                  style={[styles.formInput, { borderColor: colors.border, color: colors.gray800, borderRadius: 8 }]}
                />
                <View style={{ flexDirection: "row", gap: 10, marginTop: 4 }}>
                  <TouchableOpacity
                    onPress={() => setAddingService(false)}
                    style={[styles.formCancelBtn, { borderColor: colors.border, borderRadius: 8 }]}
                  >
                    <Text style={[styles.formCancelText, { color: colors.gray600 }]}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={addService}
                    disabled={!newServiceName || !newServicePrice}
                    style={[
                      styles.formSaveBtn,
                      {
                        backgroundColor: newServiceName && newServicePrice ? colors.primary : colors.gray200,
                        borderRadius: 8,
                      },
                    ]}
                  >
                    <Text style={styles.formSaveText}>Save Service</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <TouchableOpacity
                onPress={() => setAddingService(true)}
                style={[styles.addServiceBtn, { borderColor: colors.primary, borderRadius: 10 }]}
              >
                <Feather name="plus" size={16} color={colors.primary} />
                <Text style={[styles.addServiceText, { color: colors.primary }]}>Add Service</Text>
              </TouchableOpacity>
            )}
          </View>
        );

      case "hours":
      case "freelancer_availability":
        return (
          <View style={styles.stepContainer}>
            <Text style={[styles.heading, { color: colors.gray800 }]}>
              {step === "freelancer_availability" ? "When are you available?" : "Set your working hours"}
            </Text>
            {DAYS.map((day) => {
              const h = hours[day];
              return (
                <View key={day} style={[styles.dayRow, { borderBottomColor: colors.border }]}>
                  <View style={styles.dayLeft}>
                    <Switch
                      value={h.open}
                      onValueChange={(v) => setHours((prev) => ({ ...prev, [day]: { ...prev[day], open: v } }))}
                      trackColor={{ false: colors.gray200, true: colors.primary }}
                      thumbColor="#fff"
                    />
                    <Text style={[styles.dayLabel, { color: h.open ? colors.gray800 : colors.gray400 }]}>
                      {day.slice(0, 3)}
                    </Text>
                  </View>
                  {h.open ? (
                    <Text style={[styles.dayHours, { color: colors.gray600 }]}>
                      {h.start} — {h.end}
                    </Text>
                  ) : (
                    <Text style={[styles.closedText, { color: colors.gray400 }]}>Closed</Text>
                  )}
                </View>
              );
            })}
          </View>
        );

      case "freelancer_title":
        return (
          <View style={styles.stepContainer}>
            <Text style={[styles.heading, { color: colors.gray800 }]}>What do you do?</Text>
            <Text style={[styles.subheading, { color: colors.gray500 }]}>
              Select all that apply
            </Text>
            <View style={styles.titleGrid}>
              {FREELANCER_TITLES.map((title) => {
                const selected = freelancerTitles.includes(title);
                return (
                  <TouchableOpacity
                    key={title}
                    onPress={() => {
                      setFreelancerTitles((prev) =>
                        selected ? prev.filter((t) => t !== title) : [...prev, title]
                      );
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }}
                    activeOpacity={0.8}
                    style={[
                      styles.titleChip,
                      {
                        backgroundColor: selected ? colors.primaryLight : colors.card,
                        borderColor: selected ? colors.primary : colors.border,
                        borderRadius: 10,
                      },
                    ]}
                  >
                    <Text style={[styles.titleChipText, { color: selected ? colors.primary : colors.gray700 }]}>
                      {title}
                    </Text>
                    {selected && <Feather name="check" size={13} color={colors.primary} />}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        );

      case "complete":
        return (
          <View style={[styles.stepContainer, styles.completeContainer]}>
            <View style={[styles.completeIcon, { backgroundColor: colors.successLight }]}>
              <Feather name="check-circle" size={56} color={colors.success} />
            </View>
            <Text style={[styles.completeHeading, { color: colors.success }]}>
              {mode === "freelancer" ? "You're live!" : "Your salon is live!"}
            </Text>
            <Text style={[styles.completeSub, { color: colors.gray500 }]}>
              {mode === "freelancer"
                ? "Customers in your area can now book your services"
                : "Customers can now discover and book your salon"}
            </Text>
            <View style={[styles.summaryCard, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
              <View style={styles.summaryRow}>
                <Feather name="user" size={14} color={colors.gray400} />
                <Text style={[styles.summaryText, { color: colors.gray700 }]}>{ownerName || "You"}</Text>
              </View>
              {mode === "salon_owner" && (
                <View style={styles.summaryRow}>
                  <Feather name="scissors" size={14} color={colors.gray400} />
                  <Text style={[styles.summaryText, { color: colors.gray700 }]}>{salonName || "Your Salon"}</Text>
                </View>
              )}
              {mode === "freelancer" && (
                <View style={styles.summaryRow}>
                  <Feather name="briefcase" size={14} color={colors.gray400} />
                  <Text style={[styles.summaryText, { color: colors.gray700 }]}>{freelancerTitles.join(", ") || "Freelancer"}</Text>
                </View>
              )}
              <View style={styles.summaryRow}>
                <Feather name="list" size={14} color={colors.gray400} />
                <Text style={[styles.summaryText, { color: colors.gray700 }]}>{services.length} services listed</Text>
              </View>
            </View>
          </View>
        );
    }
  };

  const canProceed = () => {
    switch (step) {
      case "welcome": return mode !== null;
      case "name": return ownerName.length >= 2;
      case "phone": return phone.length === 10;
      case "salon_name": return salonName.length >= 2;
      case "salon_type": return salonType !== null;
      case "services":
      case "freelancer_services": return services.length >= 1 && !addingService;
      case "hours":
      case "freelancer_availability": return true;
      case "freelancer_title": return freelancerTitles.length >= 1;
      case "complete": return true;
      default: return true;
    }
  };

  const handleNext = () => {
    if (step === "complete") {
      handleComplete();
      return;
    }
    next();
  };

  const ctaLabel = () => {
    if (step === "welcome") return "Continue";
    if (step === "complete") return "Go to Dashboard";
    return "Next";
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={{ paddingTop: topPad }}>
        {step !== "welcome" && step !== "complete" && (
          <View style={styles.topBar}>
            <TouchableOpacity
              onPress={() => {
                const idx = steps.indexOf(step);
                if (idx > 0) setStep(steps[idx - 1]);
              }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Feather name="arrow-left" size={22} color={colors.gray700} />
            </TouchableOpacity>
          </View>
        )}
        {step !== "welcome" && step !== "complete" && (
          <View style={{ marginTop: 8 }}>
            <OnboardingProgress progress={progress} />
          </View>
        )}
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: 140 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {renderStep()}
      </ScrollView>

      <View
        style={[
          styles.ctaWrap,
          {
            backgroundColor: colors.background,
            paddingBottom: botPad + 16,
            borderTopColor: colors.border,
          },
        ]}
      >
        <PrimaryButton
          label={ctaLabel()}
          onPress={handleNext}
          disabled={!canProceed()}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  stepContainer: {
    padding: 24,
  },
  bigHeading: {
    fontSize: 28,
    fontFamily: "Poppins_700Bold",
    marginTop: 20,
  },
  brandName: {
    fontSize: 32,
    fontFamily: "Poppins_700Bold",
    marginBottom: 8,
  },
  heading: {
    fontSize: 24,
    fontFamily: "Poppins_700Bold",
    marginTop: 16,
    marginBottom: 8,
  },
  subheading: {
    fontSize: 14,
    fontFamily: "Poppins_400Regular",
    marginBottom: 24,
    lineHeight: 20,
  },
  modeCards: {
    gap: 14,
    marginTop: 12,
  },
  modeCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderWidth: 1.5,
    gap: 14,
  },
  modeIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  modeTextWrap: {
    flex: 1,
  },
  modeTitle: {
    fontSize: 16,
    fontFamily: "Poppins_600SemiBold",
    marginBottom: 2,
  },
  modeSub: {
    fontSize: 13,
    fontFamily: "Poppins_400Regular",
    lineHeight: 18,
  },
  modeCheck: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  input: {
    height: 52,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    fontSize: 16,
    fontFamily: "Poppins_400Regular",
  },
  phoneRow: {
    flexDirection: "row",
    alignItems: "center",
    height: 52,
    borderWidth: 1.5,
    paddingHorizontal: 16,
  },
  phonePrefix: {
    fontSize: 16,
    fontFamily: "Poppins_500Medium",
    marginRight: 8,
  },
  phoneDivider: {
    width: 1,
    height: 20,
    marginRight: 12,
  },
  phoneInput: {
    flex: 1,
    fontSize: 16,
    fontFamily: "Poppins_400Regular",
  },
  linkText: {
    fontSize: 14,
    fontFamily: "Poppins_500Medium",
    marginTop: 12,
    textAlign: "center",
  },
  typeRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
  },
  typeCard: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    gap: 6,
    borderWidth: 1.5,
  },
  typeLabel: {
    fontSize: 13,
    fontFamily: "Poppins_500Medium",
    textAlign: "center",
  },
  serviceItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
  },
  serviceInfo: { flex: 1 },
  serviceName: {
    fontSize: 14,
    fontFamily: "Poppins_500Medium",
    marginBottom: 2,
  },
  serviceMeta: {
    fontSize: 12,
    fontFamily: "Poppins_400Regular",
  },
  addServiceBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 14,
    borderWidth: 1.5,
    borderStyle: "dashed",
    marginTop: 4,
  },
  addServiceText: {
    fontSize: 15,
    fontFamily: "Poppins_500Medium",
  },
  addServiceForm: {
    padding: 16,
    borderWidth: 1,
    marginTop: 4,
    gap: 4,
  },
  formLabel: {
    fontSize: 12,
    fontFamily: "Poppins_500Medium",
    marginBottom: 6,
    marginTop: 8,
  },
  formInput: {
    height: 44,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 14,
    fontFamily: "Poppins_400Regular",
    marginBottom: 4,
  },
  formRow: {
    flexDirection: "row",
    gap: 10,
  },
  stepperRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 6,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderRadius: 20,
  },
  chipText: {
    fontSize: 12,
    fontFamily: "Poppins_500Medium",
  },
  durationChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  formCancelBtn: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  formCancelText: {
    fontSize: 13,
    fontFamily: "Poppins_500Medium",
  },
  formSaveBtn: {
    flex: 2,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  formSaveText: {
    fontSize: 13,
    fontFamily: "Poppins_600SemiBold",
    color: "#fff",
  },
  dayRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  dayLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  dayLabel: {
    fontSize: 14,
    fontFamily: "Poppins_500Medium",
    width: 36,
  },
  dayHours: {
    fontSize: 13,
    fontFamily: "Poppins_400Regular",
  },
  closedText: {
    fontSize: 13,
    fontFamily: "Poppins_400Regular",
    fontStyle: "italic",
  },
  titleGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  titleChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1.5,
  },
  titleChipText: {
    fontSize: 13,
    fontFamily: "Poppins_500Medium",
  },
  completeContainer: {
    alignItems: "center",
    paddingTop: 60,
  },
  completeIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  completeHeading: {
    fontSize: 28,
    fontFamily: "Poppins_700Bold",
    marginBottom: 8,
    textAlign: "center",
  },
  completeSub: {
    fontSize: 14,
    fontFamily: "Poppins_400Regular",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  summaryCard: {
    width: "100%",
    padding: 20,
    borderWidth: 1,
    gap: 12,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  summaryText: {
    fontSize: 15,
    fontFamily: "Poppins_400Regular",
  },
  ctaWrap: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    paddingTop: 16,
    borderTopWidth: 1,
  },
});
