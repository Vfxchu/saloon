import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Alert,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { useTranslation } from "@/hooks/useTranslation";
import { LANGUAGES } from "@/i18n/translations";

const SERVICE_OPTIONS = [
  "Haircut", "Hair Color", "Beard Trim", "Facial",
  "Head Massage", "Hair Spa", "Shave", "Waxing",
];

const FREQUENCY_OPTIONS = [
  "Weekly", "Every 2 weeks", "Monthly", "Every 2 months", "Rarely",
];

const FAQS = [
  {
    q: "How do I book an appointment?",
    a: "Browse salons on the Explore tab, select a salon, choose your services and time slot, then confirm your booking.",
  },
  {
    q: "Can I cancel a booking?",
    a: "Yes. Go to the Bookings tab, tap on your appointment, and select Cancel Booking.",
  },
  {
    q: "Is there a cancellation fee?",
    a: "Cancellations made more than 2 hours before the appointment are free. Late cancellations may incur a small fee.",
  },
  {
    q: "How do I save a salon as a favourite?",
    a: "Tap the heart icon on any salon card or salon detail page to save it to your Favourites tab.",
  },
  {
    q: "How do I change my name or phone number?",
    a: "Go to Profile → Edit Profile and update your details there.",
  },
];

type ModalType =
  | "editProfile" | "language" | "servicePreferences" | "visitFrequency"
  | "notifications" | "addresses" | "faq" | "reportIssue" | "about" | null;

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, setUser, bookings, signOut } = useApp();
  const { t } = useTranslation();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const upcomingCount = bookings.filter((b) => b.status === "upcoming").length;
  const completedCount = bookings.filter((b) => b.status === "completed").length;

  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [editName, setEditName] = useState(user?.name || "");
  const [editPhone, setEditPhone] = useState(user?.phone || "");
  const [editCity, setEditCity] = useState(user?.city || "");
  const [editGender, setEditGender] = useState(user?.gender || "");
  const [reportText, setReportText] = useState("");

  const openModal = (type: ModalType) => {
    if (type === "editProfile") {
      setEditName(user?.name || "");
      setEditPhone(user?.phone || "");
      setEditCity(user?.city || "");
      setEditGender(user?.gender || "");
    }
    setActiveModal(type);
  };
  const closeModal = () => setActiveModal(null);

  const saveProfile = () => {
    if (!editName.trim()) {
      Alert.alert("Name required", "Please enter your name.");
      return;
    }
    setUser({ ...(user as any), name: editName.trim(), phone: editPhone.trim(), city: editCity.trim(), gender: editGender });
    closeModal();
  };

  const toggleService = (service: string) => {
    const prefs = user?.servicePreferences || [];
    const next = prefs.includes(service) ? prefs.filter((s) => s !== service) : [...prefs, service];
    setUser({ ...(user as any), servicePreferences: next });
  };

  const selectFrequency = (freq: string) => {
    setUser({ ...(user as any), visitFrequency: freq });
    closeModal();
  };

  const selectLanguage = (lang: string) => {
    setUser({ ...(user as any), language: lang });
    closeModal();
  };

  const toggleNotifications = (val: boolean) => {
    setUser({ ...(user as any), notificationsEnabled: val });
  };

  const submitReport = () => {
    if (!reportText.trim()) {
      Alert.alert("Empty report", "Please describe the issue before submitting.");
      return;
    }
    setReportText("");
    closeModal();
    Alert.alert("Thank you", "Your report has been submitted. We'll look into it shortly.");
  };

  const currentLangLabel = LANGUAGES.find((l) => l.code === (user?.language || "en"))?.native || "English";

  const settingGroups = [
    {
      title: t("account"),
      items: [
        { icon: "person-outline", label: t("editProfile"), onPress: () => openModal("editProfile"), value: undefined as string | undefined },
        { icon: "location-outline", label: t("savedAddresses"), onPress: () => openModal("addresses"), value: user?.city || undefined },
        { icon: "language-outline", label: t("language"), onPress: () => openModal("language"), value: currentLangLabel },
      ],
    },
    {
      title: t("preferences"),
      items: [
        {
          icon: "cut-outline", label: t("servicePreferences"),
          onPress: () => openModal("servicePreferences"),
          value: user?.servicePreferences?.length ? t("nSelected", { n: user.servicePreferences.length }) : t("none"),
        },
        { icon: "calendar-outline", label: t("visitFrequency"), onPress: () => openModal("visitFrequency"), value: user?.visitFrequency || t("notSet") },
        { icon: "notifications-outline", label: t("notifications"), onPress: () => openModal("notifications"), value: user?.notificationsEnabled ? t("on") : t("off") },
      ],
    },
    {
      title: t("support"),
      items: [
        { icon: "help-circle-outline", label: t("helpFAQ"), onPress: () => openModal("faq"), value: undefined as string | undefined },
        { icon: "flag-outline", label: t("reportIssue"), onPress: () => openModal("reportIssue"), value: undefined as string | undefined },
        { icon: "information-circle-outline", label: t("aboutSalon"), onPress: () => openModal("about"), value: undefined as string | undefined },
      ],
    },
  ];

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.gray50 },
    header: {
      backgroundColor: colors.background,
      paddingTop: topPad + 8, paddingHorizontal: 16,
      paddingBottom: 24, borderBottomWidth: 1, borderBottomColor: colors.gray100,
    },
    profileRow: { flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 20 },
    avatar: {
      width: 64, height: 64, borderRadius: 32,
      backgroundColor: colors.gray100, alignItems: "center", justifyContent: "center",
    },
    avatarInitial: { fontSize: 26, fontFamily: "Poppins_700Bold", color: colors.primary },
    nameCol: { flex: 1 },
    name: { fontSize: 18, fontFamily: "Poppins_700Bold", color: colors.gray800 },
    phone: { fontSize: 13, fontFamily: "Poppins_400Regular", color: colors.gray600, marginTop: 2 },
    editBtn: { fontSize: 13, fontFamily: "Poppins_500Medium", color: colors.primary, marginTop: 4 },
    statsRow: { flexDirection: "row", gap: 12 },
    statCard: {
      flex: 1, backgroundColor: colors.gray50, borderRadius: 10,
      padding: 12, alignItems: "center",
    },
    statNum: { fontSize: 22, fontFamily: "Poppins_700Bold", color: colors.gray800 },
    statLabel: { fontSize: 11, fontFamily: "Poppins_400Regular", color: colors.gray600, marginTop: 2 },
    section: { marginTop: 16, marginHorizontal: 16 },
    sectionTitle: {
      fontSize: 11, fontFamily: "Poppins_600SemiBold", color: colors.gray400,
      letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 6, paddingHorizontal: 4,
    },
    sectionCard: {
      backgroundColor: colors.background, borderRadius: 12,
      overflow: "hidden", borderWidth: 1, borderColor: colors.gray100,
    },
    item: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 14 },
    itemDivider: { height: 1, backgroundColor: colors.gray100, marginLeft: 52 },
    itemLabel: { flex: 1, fontSize: 14, fontFamily: "Poppins_400Regular", color: colors.gray800 },
    itemValue: { fontSize: 13, fontFamily: "Poppins_400Regular", color: colors.gray400 },
    logoutSection: { marginTop: 16, marginHorizontal: 16 },
    logoutCard: {
      backgroundColor: colors.background, borderRadius: 12,
      overflow: "hidden", borderWidth: 1, borderColor: colors.gray100,
    },
    logoutItem: {
      flexDirection: "row", alignItems: "center", justifyContent: "center",
      paddingVertical: 14, gap: 8,
    },
    logoutText: { fontSize: 14, fontFamily: "Poppins_500Medium", color: colors.error },
    version: {
      textAlign: "center", fontSize: 12, fontFamily: "Poppins_400Regular",
      color: colors.gray400, marginTop: 16, marginBottom: 8,
    },
    bottomPad: { height: Platform.OS === "web" ? 118 : 80 + insets.bottom },
    overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" },
    sheet: { backgroundColor: colors.background, borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: "90%" },
    sheetHandle: {
      width: 40, height: 4, backgroundColor: colors.gray200,
      borderRadius: 2, alignSelf: "center", marginTop: 10, marginBottom: 4,
    },
    sheetHeader: {
      flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14,
      borderBottomWidth: 1, borderBottomColor: colors.gray100,
    },
    sheetTitle: { flex: 1, fontSize: 16, fontFamily: "Poppins_600SemiBold", color: colors.gray800, textAlign: "center" },
    sheetClose: { padding: 4 },
    sheetBody: { padding: 16 },
    label: { fontSize: 12, fontFamily: "Poppins_500Medium", color: colors.gray600, marginBottom: 6, marginTop: 14 },
    input: {
      backgroundColor: colors.gray50, borderRadius: 10, borderWidth: 1,
      borderColor: colors.gray200, paddingHorizontal: 14, paddingVertical: 11,
      fontSize: 14, fontFamily: "Poppins_400Regular", color: colors.gray800,
    },
    genderRow: { flexDirection: "row", gap: 10, marginTop: 6 },
    genderChip: { flex: 1, paddingVertical: 10, borderRadius: 10, borderWidth: 1, alignItems: "center" },
    genderChipText: { fontSize: 13, fontFamily: "Poppins_500Medium" },
    saveBtn: {
      marginTop: 22, backgroundColor: colors.primary, borderRadius: 12,
      paddingVertical: 14, alignItems: "center", marginBottom: 8,
    },
    saveBtnText: { fontSize: 15, fontFamily: "Poppins_600SemiBold", color: "#fff" },
    optionRow: {
      flexDirection: "row", alignItems: "center", paddingVertical: 14,
      paddingHorizontal: 4, borderBottomWidth: 1, borderBottomColor: colors.gray100,
    },
    optionLabel: { flex: 1, fontSize: 14, fontFamily: "Poppins_400Regular", color: colors.gray800 },
    optionSubLabel: { fontSize: 12, fontFamily: "Poppins_400Regular", color: colors.gray400 },
    chipGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 8 },
    chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
    chipText: { fontSize: 13, fontFamily: "Poppins_500Medium" },
    faqItem: { marginBottom: 16, backgroundColor: colors.gray50, borderRadius: 10, padding: 12 },
    faqQ: { fontSize: 13, fontFamily: "Poppins_600SemiBold", color: colors.gray800, marginBottom: 4 },
    faqA: { fontSize: 13, fontFamily: "Poppins_400Regular", color: colors.gray600, lineHeight: 20 },
    textarea: {
      backgroundColor: colors.gray50, borderRadius: 10, borderWidth: 1,
      borderColor: colors.gray200, paddingHorizontal: 14, paddingVertical: 11,
      fontSize: 14, fontFamily: "Poppins_400Regular", color: colors.gray800,
      minHeight: 120, textAlignVertical: "top",
    },
    aboutRow: {
      flexDirection: "row", justifyContent: "space-between",
      paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.gray100,
    },
    aboutLabel: { fontSize: 14, fontFamily: "Poppins_400Regular", color: colors.gray600 },
    aboutValue: { fontSize: 14, fontFamily: "Poppins_500Medium", color: colors.gray800 },
    notifRow: { flexDirection: "row", alignItems: "center", paddingVertical: 16 },
    notifLabel: { flex: 1, fontSize: 14, fontFamily: "Poppins_400Regular", color: colors.gray800 },
    notifDesc: { fontSize: 12, fontFamily: "Poppins_400Regular", color: colors.gray400, marginTop: 14, lineHeight: 18 },
    addrCard: {
      backgroundColor: colors.gray50, borderRadius: 10, padding: 14,
      marginBottom: 10, borderWidth: 1, borderColor: colors.gray200,
      flexDirection: "row", alignItems: "center", gap: 10,
    },
    addrText: { flex: 1, fontSize: 14, fontFamily: "Poppins_400Regular", color: colors.gray800 },
    addrHint: { fontSize: 13, fontFamily: "Poppins_400Regular", color: colors.gray400, textAlign: "center", marginTop: 8 },
  });

  const initial = user?.name?.charAt(0).toUpperCase() || "U";

  const ModalSheet = ({
    visible, title, children, onClose,
  }: {
    visible: boolean; title: string; children: React.ReactNode; onClose: () => void;
  }) => (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={s.overlay}>
        <TouchableOpacity
          style={StyleSheet.absoluteFillObject}
          activeOpacity={1}
          onPress={onClose}
        />
        <View style={s.sheet}>
          <View style={s.sheetHandle} />
          <View style={s.sheetHeader}>
            <View style={{ width: 28 }} />
            <Text style={s.sheetTitle}>{title}</Text>
            <TouchableOpacity style={s.sheetClose} onPress={onClose}>
              <Ionicons name="close" size={22} color={colors.gray600} />
            </TouchableOpacity>
          </View>
          <ScrollView
            style={{ maxHeight: 560 }}
            contentContainerStyle={s.sheetBody}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={s.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={s.header}>
          <View style={s.profileRow}>
            <TouchableOpacity style={s.avatar} onPress={() => openModal("editProfile")} activeOpacity={0.8}>
              <Text style={s.avatarInitial}>{initial}</Text>
            </TouchableOpacity>
            <View style={s.nameCol}>
              <Text style={s.name}>{user?.name || "Your Name"}</Text>
              <Text style={s.phone}>+91 {user?.phone || "00000 00000"}</Text>
              <TouchableOpacity onPress={() => openModal("editProfile")} activeOpacity={0.7}>
                <Text style={s.editBtn}>{t("editProfile")}</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={s.statsRow}>
            <View style={s.statCard}>
              <Text style={s.statNum}>{completedCount}</Text>
              <Text style={s.statLabel}>{t("visits")}</Text>
            </View>
            <View style={s.statCard}>
              <Text style={s.statNum}>{upcomingCount}</Text>
              <Text style={s.statLabel}>{t("upcoming")}</Text>
            </View>
            <View style={s.statCard}>
              <Text style={s.statNum}>{user?.servicePreferences?.length ?? 0}</Text>
              <Text style={s.statLabel}>{t("interests")}</Text>
            </View>
          </View>
        </View>

        {settingGroups.map((group) => (
          <View key={group.title} style={s.section}>
            <Text style={s.sectionTitle}>{group.title}</Text>
            <View style={s.sectionCard}>
              {group.items.map((item, idx) => (
                <View key={item.label}>
                  <TouchableOpacity style={s.item} onPress={item.onPress} activeOpacity={0.7}>
                    <Ionicons name={item.icon as any} size={20} color={colors.gray600} />
                    <Text style={s.itemLabel}>{item.label}</Text>
                    {item.value !== undefined && <Text style={s.itemValue}>{item.value}</Text>}
                    <Ionicons name="chevron-forward" size={16} color={colors.gray400} />
                  </TouchableOpacity>
                  {idx < group.items.length - 1 && <View style={s.itemDivider} />}
                </View>
              ))}
            </View>
          </View>
        ))}

        <View style={s.logoutSection}>
          <View style={s.logoutCard}>
            <TouchableOpacity
              style={s.logoutItem}
              onPress={() =>
                Alert.alert("Logout", "Are you sure you want to logout?", [
                  { text: "Cancel", style: "cancel" },
                  { text: "Logout", style: "destructive", onPress: () => signOut() },
                ])
              }
              activeOpacity={0.7}
            >
              <Ionicons name="log-out-outline" size={20} color={colors.error} />
              <Text style={s.logoutText}>{t("logout")}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={s.version}>Salon v1.0.0</Text>
        <View style={s.bottomPad} />
      </ScrollView>

      {/* Edit Profile Modal */}
      <ModalSheet visible={activeModal === "editProfile"} title={t("editProfile")} onClose={closeModal}>
        <Text style={s.label}>Full Name</Text>
        <TextInput
          style={s.input} value={editName} onChangeText={setEditName}
          placeholder="Enter your name" placeholderTextColor={colors.gray400}
        />
        <Text style={s.label}>Phone Number</Text>
        <TextInput
          style={s.input} value={editPhone} onChangeText={setEditPhone}
          placeholder="10-digit number" placeholderTextColor={colors.gray400}
          keyboardType="phone-pad" maxLength={10}
        />
        <Text style={s.label}>City</Text>
        <TextInput
          style={s.input} value={editCity} onChangeText={setEditCity}
          placeholder="e.g. Mumbai" placeholderTextColor={colors.gray400}
        />
        <Text style={s.label}>Gender</Text>
        <View style={s.genderRow}>
          {["Male", "Female", "Other"].map((g) => {
            const active = editGender === g;
            return (
              <TouchableOpacity
                key={g}
                style={[s.genderChip, { backgroundColor: active ? colors.primary : colors.gray50, borderColor: active ? colors.primary : colors.gray200 }]}
                onPress={() => setEditGender(g)}
                activeOpacity={0.7}
              >
                <Text style={[s.genderChipText, { color: active ? "#fff" : colors.gray600 }]}>{g}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <TouchableOpacity style={s.saveBtn} onPress={saveProfile} activeOpacity={0.85}>
          <Text style={s.saveBtnText}>{t("saveChanges")}</Text>
        </TouchableOpacity>
      </ModalSheet>

      {/* Language Modal — all 8 languages */}
      <ModalSheet visible={activeModal === "language"} title={t("language")} onClose={closeModal}>
        {LANGUAGES.map((lang) => {
          const selected = (user?.language || "en") === lang.code;
          return (
            <TouchableOpacity
              key={lang.code}
              style={s.optionRow}
              onPress={() => selectLanguage(lang.code)}
              activeOpacity={0.7}
            >
              <View style={{ flex: 1 }}>
                <Text style={s.optionLabel}>{lang.native}</Text>
                <Text style={s.optionSubLabel}>{lang.name}</Text>
              </View>
              {selected && <Ionicons name="checkmark-circle" size={20} color={colors.primary} />}
            </TouchableOpacity>
          );
        })}
      </ModalSheet>

      {/* Service Preferences Modal */}
      <ModalSheet visible={activeModal === "servicePreferences"} title={t("servicePreferences")} onClose={closeModal}>
        <Text style={{ fontSize: 13, fontFamily: "Poppins_400Regular", color: colors.gray600, marginBottom: 4 }}>
          Select the services you're interested in.
        </Text>
        <View style={s.chipGrid}>
          {SERVICE_OPTIONS.map((service) => {
            const selected = user?.servicePreferences?.includes(service) ?? false;
            return (
              <TouchableOpacity
                key={service}
                style={[s.chip, { backgroundColor: selected ? colors.primary : colors.gray50, borderColor: selected ? colors.primary : colors.gray200 }]}
                onPress={() => toggleService(service)}
                activeOpacity={0.7}
              >
                <Text style={[s.chipText, { color: selected ? "#fff" : colors.gray600 }]}>{service}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <TouchableOpacity style={s.saveBtn} onPress={closeModal} activeOpacity={0.85}>
          <Text style={s.saveBtnText}>{t("done")}</Text>
        </TouchableOpacity>
      </ModalSheet>

      {/* Visit Frequency Modal */}
      <ModalSheet visible={activeModal === "visitFrequency"} title={t("visitFrequency")} onClose={closeModal}>
        <Text style={{ fontSize: 13, fontFamily: "Poppins_400Regular", color: colors.gray600, marginBottom: 4 }}>
          How often do you typically visit a salon?
        </Text>
        {FREQUENCY_OPTIONS.map((freq) => {
          const selected = user?.visitFrequency === freq;
          return (
            <TouchableOpacity key={freq} style={s.optionRow} onPress={() => selectFrequency(freq)} activeOpacity={0.7}>
              <Text style={s.optionLabel}>{freq}</Text>
              {selected && <Ionicons name="checkmark-circle" size={20} color={colors.primary} />}
            </TouchableOpacity>
          );
        })}
      </ModalSheet>

      {/* Notifications Modal */}
      <ModalSheet visible={activeModal === "notifications"} title={t("notifications")} onClose={closeModal}>
        <View style={s.notifRow}>
          <Text style={s.notifLabel}>{t("enableNotifications")}</Text>
          <Switch
            value={user?.notificationsEnabled ?? true}
            onValueChange={toggleNotifications}
            trackColor={{ false: colors.gray200, true: colors.primary }}
            thumbColor="#fff"
          />
        </View>
        <Text style={s.notifDesc}>
          When enabled, you'll receive reminders about upcoming bookings, offers from your favourite salons, and important account alerts.
        </Text>
      </ModalSheet>

      {/* Saved Addresses Modal */}
      <ModalSheet visible={activeModal === "addresses"} title={t("savedAddresses")} onClose={closeModal}>
        {user?.city ? (
          <View style={s.addrCard}>
            <Ionicons name="home-outline" size={20} color={colors.primary} />
            <Text style={s.addrText}>{user.city}</Text>
            <TouchableOpacity onPress={() => openModal("editProfile")} activeOpacity={0.7}>
              <Ionicons name="pencil-outline" size={18} color={colors.gray400} />
            </TouchableOpacity>
          </View>
        ) : null}
        <Text style={s.addrHint}>
          Your city is used to show nearby salons.{"\n"}
          <Text
            style={{ color: colors.primary }}
            onPress={() => { closeModal(); setTimeout(() => openModal("editProfile"), 300); }}
          >
            {t("editProfile")}
          </Text>{" "}to update your city.
        </Text>
      </ModalSheet>

      {/* Help & FAQ Modal */}
      <ModalSheet visible={activeModal === "faq"} title={t("helpFAQ")} onClose={closeModal}>
        {FAQS.map((faq, i) => (
          <View key={i} style={s.faqItem}>
            <Text style={s.faqQ}>{faq.q}</Text>
            <Text style={s.faqA}>{faq.a}</Text>
          </View>
        ))}
      </ModalSheet>

      {/* Report an Issue Modal */}
      <ModalSheet visible={activeModal === "reportIssue"} title={t("reportIssue")} onClose={closeModal}>
        <Text style={{ fontSize: 13, fontFamily: "Poppins_400Regular", color: colors.gray600, marginBottom: 12 }}>
          Describe the problem you're experiencing and we'll get back to you shortly.
        </Text>
        <TextInput
          style={s.textarea} value={reportText} onChangeText={setReportText}
          placeholder="Describe the issue..." placeholderTextColor={colors.gray400}
          multiline numberOfLines={5}
        />
        <TouchableOpacity style={s.saveBtn} onPress={submitReport} activeOpacity={0.85}>
          <Text style={s.saveBtnText}>Submit Report</Text>
        </TouchableOpacity>
      </ModalSheet>

      {/* About Modal */}
      <ModalSheet visible={activeModal === "about"} title={t("aboutSalon")} onClose={closeModal}>
        <View style={s.aboutRow}><Text style={s.aboutLabel}>App Version</Text><Text style={s.aboutValue}>1.0.0</Text></View>
        <View style={s.aboutRow}><Text style={s.aboutLabel}>Build</Text><Text style={s.aboutValue}>2026.04</Text></View>
        <View style={s.aboutRow}>
          <Text style={s.aboutLabel}>Platform</Text>
          <Text style={s.aboutValue}>{Platform.OS === "web" ? "Web" : Platform.OS === "ios" ? "iOS" : "Android"}</Text>
        </View>
        <View style={[s.aboutRow, { borderBottomWidth: 0 }]}>
          <Text style={s.aboutLabel}>Made with ❤️ in India</Text>
        </View>
        <Text style={{ fontSize: 12, fontFamily: "Poppins_400Regular", color: colors.gray400, marginTop: 16, lineHeight: 18 }}>
          Salon helps you discover and book appointments at the best salons near you.
        </Text>
      </ModalSheet>
    </View>
  );
}
