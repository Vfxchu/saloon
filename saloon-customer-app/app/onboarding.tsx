import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  FadeIn,
  FadeInRight,
  FadeOutLeft,
  SlideInRight,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const TOTAL_STEPS = 8;

const LANGUAGES = [
  { code: "en", name: "English", native: "English" },
  { code: "hi", name: "Hindi", native: "हिंदी" },
  { code: "ta", name: "Tamil", native: "தமிழ்" },
  { code: "te", name: "Telugu", native: "తెలుగు" },
  { code: "kn", name: "Kannada", native: "ಕನ್ನಡ" },
  { code: "ml", name: "Malayalam", native: "മലയാളം" },
  { code: "bn", name: "Bengali", native: "বাংলা" },
  { code: "mr", name: "Marathi", native: "मराठी" },
];

const GENDERS = [
  { id: "male", label: "Male", icon: "man" as const },
  { id: "female", label: "Female", icon: "woman" as const },
  { id: "non-binary", label: "Non-binary", icon: "sparkles" as const },
  { id: "prefer-not", label: "Prefer not to say", icon: "ellipsis-horizontal" as const },
];

const CITIES = ["Mumbai", "Delhi", "Bangalore", "Chennai", "Hyderabad", "Kolkata", "Pune", "Kochi"];

const SERVICES = [
  { id: "haircut", label: "Haircut", icon: "cut" as const },
  { id: "beard", label: "Beard Trim", icon: "man" as const },
  { id: "color", label: "Hair Color", icon: "color-palette" as const },
  { id: "facial", label: "Facial", icon: "happy" as const },
  { id: "spa", label: "Spa", icon: "leaf" as const },
  { id: "bridal", label: "Bridal", icon: "heart" as const },
  { id: "kids", label: "Kids Cut", icon: "people" as const },
  { id: "massage", label: "Head Massage", icon: "body" as const },
  { id: "straightening", label: "Straightening", icon: "resize" as const },
  { id: "nails", label: "Nails", icon: "hand-left" as const },
];

const FREQUENCIES = [
  { id: "weekly", label: "Every week" },
  { id: "biweekly", label: "Every 2 weeks" },
  { id: "monthly", label: "Once a month" },
  { id: "occasional", label: "Occasionally" },
];

export default function OnboardingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { completeOnboarding } = useApp();

  const [step, setStep] = useState(0);
  const [language, setLanguage] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState("");
  const [city, setCity] = useState("");
  const [servicePrefs, setServicePrefs] = useState<string[]>([]);
  const [frequency, setFrequency] = useState("");

  function nextStep() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (step < TOTAL_STEPS - 1) {
      setStep((s) => s + 1);
    } else {
      finishOnboarding();
    }
  }

  function prevStep() {
    if (step > 0) setStep((s) => s - 1);
  }

  function finishOnboarding() {
    completeOnboarding({
      name,
      phone,
      gender,
      language,
      city,
      servicePreferences: servicePrefs,
      visitFrequency: frequency,
      notificationsEnabled: false,
    });
    router.replace("/(tabs)");
  }

  async function detectLocation() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status === "granted") {
      setCity("Mumbai");
      nextStep();
    } else {
      Alert.alert("Location denied", "Please select your city manually.");
    }
  }

  function toggleService(id: string) {
    setServicePrefs((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  }

  const progress = step / (TOTAL_STEPS - 1);

  const s = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    progressBar: {
      height: 3,
      backgroundColor: colors.gray100,
    },
    progressFill: {
      height: 3,
      backgroundColor: colors.primary,
      width: `${progress * 100}%`,
    },
    content: {
      flex: 1,
      paddingHorizontal: 24,
      paddingTop: 32,
    },
    heading: {
      fontSize: 24,
      fontFamily: "Poppins_700Bold",
      color: colors.gray800,
      marginBottom: 8,
    },
    subheading: {
      fontSize: 14,
      fontFamily: "Poppins_400Regular",
      color: colors.gray600,
      marginBottom: 28,
    },
    footer: {
      paddingHorizontal: 24,
      paddingBottom: insets.bottom + 24,
      gap: 12,
    },
    primaryBtn: {
      backgroundColor: colors.primary,
      borderRadius: 24,
      height: 50,
      justifyContent: "center",
      alignItems: "center",
    },
    primaryBtnDisabled: {
      backgroundColor: colors.gray200,
    },
    primaryBtnText: {
      fontSize: 15,
      fontFamily: "Poppins_500Medium",
      color: "#fff",
    },
    primaryBtnTextDisabled: {
      color: colors.gray400,
    },
    secondaryBtn: {
      alignItems: "center",
      height: 40,
      justifyContent: "center",
    },
    secondaryBtnText: {
      fontSize: 14,
      fontFamily: "Poppins_500Medium",
      color: colors.primary,
    },
    langGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 12,
    },
    langCard: {
      width: "46%",
      borderWidth: 1.5,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 14,
    },
    langCardSelected: {
      backgroundColor: colors.primaryLight,
      borderColor: colors.primary,
    },
    langNative: {
      fontSize: 18,
      fontFamily: "Poppins_600SemiBold",
      color: colors.gray800,
      marginBottom: 2,
    },
    langEnglish: {
      fontSize: 12,
      fontFamily: "Poppins_400Regular",
      color: colors.gray600,
    },
    textInput: {
      borderWidth: 1.5,
      borderColor: colors.border,
      borderRadius: 12,
      height: 50,
      paddingHorizontal: 16,
      fontSize: 14,
      fontFamily: "Poppins_400Regular",
      color: colors.gray800,
    },
    textInputFocused: {
      borderColor: colors.primary,
    },
    genderCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      borderWidth: 1.5,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 14,
      marginBottom: 10,
    },
    genderCardSelected: {
      backgroundColor: colors.primaryLight,
      borderColor: colors.primary,
    },
    genderLabel: {
      fontSize: 15,
      fontFamily: "Poppins_500Medium",
      color: colors.gray800,
    },
    locationBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      backgroundColor: colors.primary,
      borderRadius: 12,
      height: 52,
      marginBottom: 16,
    },
    locationBtnText: {
      fontSize: 15,
      fontFamily: "Poppins_500Medium",
      color: "#fff",
    },
    cityGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    cityChip: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 20,
      paddingHorizontal: 14,
      paddingVertical: 8,
    },
    cityChipSelected: {
      backgroundColor: colors.primaryLight,
      borderColor: colors.primary,
    },
    cityChipText: {
      fontSize: 13,
      fontFamily: "Poppins_500Medium",
      color: colors.gray800,
    },
    cityChipTextSelected: {
      color: colors.primaryDark,
    },
    servicesGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    serviceChip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 20,
      paddingHorizontal: 12,
      paddingVertical: 8,
    },
    serviceChipSelected: {
      backgroundColor: colors.primaryLight,
      borderColor: colors.primary,
    },
    serviceChipText: {
      fontSize: 13,
      fontFamily: "Poppins_500Medium",
      color: colors.gray800,
    },
    freqCard: {
      borderWidth: 1.5,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 14,
      marginBottom: 10,
    },
    freqCardSelected: {
      backgroundColor: colors.primaryLight,
      borderColor: colors.primary,
    },
    freqText: {
      fontSize: 15,
      fontFamily: "Poppins_400Regular",
      color: colors.gray800,
    },
    freqTextSelected: {
      fontFamily: "Poppins_500Medium",
      color: colors.primaryDark,
    },
    completionContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 24,
    },
    checkCircle: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: colors.successLight,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 24,
    },
    completionHeading: {
      fontSize: 26,
      fontFamily: "Poppins_700Bold",
      color: colors.gray800,
      textAlign: "center",
      marginBottom: 10,
    },
    completionSub: {
      fontSize: 15,
      fontFamily: "Poppins_400Regular",
      color: colors.gray600,
      textAlign: "center",
    },
    backBtn: {
      paddingHorizontal: 24,
      paddingTop: insets.top + 12,
    },
  });

  function renderStep() {
    switch (step) {
      case 0:
        return (
          <Animated.View entering={FadeInRight} key="lang">
            <Text style={s.heading}>Choose your language</Text>
            <Text style={s.subheading}>You can change this anytime in Settings</Text>
            <View style={s.langGrid}>
              {LANGUAGES.map((l) => (
                <TouchableOpacity
                  key={l.code}
                  style={[s.langCard, language === l.code && s.langCardSelected]}
                  onPress={() => setLanguage(l.code)}
                  activeOpacity={0.8}
                >
                  <Text style={s.langNative}>{l.native}</Text>
                  <Text style={s.langEnglish}>{l.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>
        );
      case 1:
        return (
          <Animated.View entering={FadeInRight} key="name">
            <Ionicons name="person-outline" size={56} color={colors.primary} style={{ marginBottom: 24 }} />
            <Text style={s.heading}>What's your name?</Text>
            <Text style={s.subheading}>So we can personalize your experience</Text>
            <TextInput
              style={s.textInput}
              value={name}
              onChangeText={setName}
              placeholder="Your full name"
              placeholderTextColor={colors.gray400}
              autoFocus
              returnKeyType="next"
            />
          </Animated.View>
        );
      case 2:
        return (
          <Animated.View entering={FadeInRight} key="phone">
            <Ionicons name="phone-portrait-outline" size={56} color={colors.primary} style={{ marginBottom: 24 }} />
            <Text style={s.heading}>Your phone number</Text>
            <Text style={s.subheading}>We'll send a verification code</Text>
            <View style={[s.textInput, { flexDirection: "row", alignItems: "center", height: 50 }]}>
              <Text style={{ fontFamily: "Poppins_500Medium", color: colors.gray800, marginRight: 8 }}>+91</Text>
              <TextInput
                style={{ flex: 1, fontSize: 14, fontFamily: "Poppins_400Regular", color: colors.gray800 }}
                value={phone}
                onChangeText={(t) => setPhone(t.replace(/\D/g, "").slice(0, 10))}
                placeholder="10-digit number"
                placeholderTextColor={colors.gray400}
                keyboardType="number-pad"
                autoFocus
              />
            </View>
          </Animated.View>
        );
      case 3:
        return (
          <Animated.View entering={FadeInRight} key="gender">
            <Text style={s.heading}>How should we personalize your experience?</Text>
            <Text style={s.subheading}>This helps us show relevant salons</Text>
            {GENDERS.map((g) => (
              <TouchableOpacity
                key={g.id}
                style={[s.genderCard, gender === g.id && s.genderCardSelected]}
                onPress={() => setGender(g.id)}
                activeOpacity={0.8}
              >
                <Ionicons
                  name={g.icon}
                  size={22}
                  color={gender === g.id ? colors.primary : colors.gray600}
                />
                <Text style={[s.genderLabel, gender === g.id && { color: colors.primaryDark }]}>
                  {g.label}
                </Text>
              </TouchableOpacity>
            ))}
          </Animated.View>
        );
      case 4:
        return (
          <Animated.View entering={FadeInRight} key="location">
            <Ionicons name="location-outline" size={56} color={colors.primary} style={{ marginBottom: 24 }} />
            <Text style={s.heading}>Where are you located?</Text>
            <Text style={s.subheading}>Find salons near you</Text>
            <TouchableOpacity style={s.locationBtn} onPress={detectLocation} activeOpacity={0.9}>
              <Ionicons name="navigate" size={20} color="#fff" />
              <Text style={s.locationBtnText}>Detect my location</Text>
            </TouchableOpacity>
            <Text style={{ textAlign: "center", color: colors.gray400, fontSize: 13, fontFamily: "Poppins_400Regular", marginBottom: 16 }}>
              or choose your city
            </Text>
            <View style={s.cityGrid}>
              {CITIES.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[s.cityChip, city === c && s.cityChipSelected]}
                  onPress={() => setCity(c)}
                  activeOpacity={0.8}
                >
                  <Text style={[s.cityChipText, city === c && s.cityChipTextSelected]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>
        );
      case 5:
        return (
          <Animated.View entering={FadeInRight} key="services">
            <Text style={s.heading}>What services interest you?</Text>
            <Text style={s.subheading}>Select all that apply</Text>
            <View style={s.servicesGrid}>
              {SERVICES.map((sv) => {
                const selected = servicePrefs.includes(sv.id);
                return (
                  <TouchableOpacity
                    key={sv.id}
                    style={[s.serviceChip, selected && s.serviceChipSelected]}
                    onPress={() => toggleService(sv.id)}
                    activeOpacity={0.8}
                  >
                    <Ionicons
                      name={sv.icon}
                      size={16}
                      color={selected ? colors.primary : colors.gray600}
                    />
                    <Text style={[s.serviceChipText, selected && { color: colors.primaryDark }]}>
                      {sv.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Animated.View>
        );
      case 6:
        return (
          <Animated.View entering={FadeInRight} key="freq">
            <Ionicons name="calendar-outline" size={56} color={colors.primary} style={{ marginBottom: 24 }} />
            <Text style={s.heading}>How often do you visit a salon?</Text>
            <Text style={s.subheading}>Help us give you better recommendations</Text>
            {FREQUENCIES.map((f) => (
              <TouchableOpacity
                key={f.id}
                style={[s.freqCard, frequency === f.id && s.freqCardSelected]}
                onPress={() => setFrequency(f.id)}
                activeOpacity={0.8}
              >
                <Text style={[s.freqText, frequency === f.id && s.freqTextSelected]}>{f.label}</Text>
              </TouchableOpacity>
            ))}
          </Animated.View>
        );
      case 7:
        return (
          <Animated.View style={s.completionContainer} entering={FadeIn} key="complete">
            <View style={s.checkCircle}>
              <Ionicons name="checkmark" size={52} color={colors.success} />
            </View>
            <Text style={s.completionHeading}>You're all set, {name || "there"}!</Text>
            <Text style={s.completionSub}>Let's find you the perfect salon</Text>
          </Animated.View>
        );
      default:
        return null;
    }
  }

  const canProceed = (): boolean => {
    switch (step) {
      case 0: return !!language;
      case 1: return name.trim().length >= 2;
      case 2: return phone.length === 10;
      case 3: return !!gender;
      case 4: return !!city;
      case 5: return true;
      case 6: return true;
      case 7: return true;
      default: return false;
    }
  };

  return (
    <View style={[s.container, { paddingTop: insets.top }]}>
      {step > 0 && step < 7 && (
        <View style={s.backBtn}>
          <TouchableOpacity onPress={prevStep} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={24} color={colors.gray800} />
          </TouchableOpacity>
        </View>
      )}
      {step > 0 && <View style={s.progressBar}><View style={s.progressFill} /></View>}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView style={s.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          {renderStep()}
          <View style={{ height: 40 }} />
        </ScrollView>
        <View style={s.footer}>
          <TouchableOpacity
            style={[s.primaryBtn, !canProceed() && s.primaryBtnDisabled]}
            onPress={nextStep}
            disabled={!canProceed()}
            activeOpacity={0.85}
          >
            <Text style={[s.primaryBtnText, !canProceed() && s.primaryBtnTextDisabled]}>
              {step === 7 ? "Start Exploring" : step === 5 || step === 6 ? "Next" : "Continue"}
            </Text>
          </TouchableOpacity>
          {(step === 5 || step === 6) && (
            <TouchableOpacity style={s.secondaryBtn} onPress={nextStep} activeOpacity={0.7}>
              <Text style={s.secondaryBtnText}>Skip</Text>
            </TouchableOpacity>
          )}
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
