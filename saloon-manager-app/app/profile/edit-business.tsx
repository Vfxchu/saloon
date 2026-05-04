import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import { useT } from "@/hooks/useT";
import { PrimaryButton } from "@/components/PrimaryButton";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function EditBusinessScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const t = useT();
  const { profile, updateProfile } = useApp();

  const [salonName, setSalonName] = useState(profile?.salonName ?? "");
  const [ownerName, setOwnerName] = useState(profile?.ownerName ?? "");
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [address, setAddress] = useState(profile?.address ?? "");
  const [city, setCity] = useState(profile?.city ?? "");
  const [bio, setBio] = useState(profile?.bio ?? "");
  const [salonType, setSalonType] = useState<"mens" | "womens" | "unisex">(profile?.salonType ?? "unisex");
  const [hours, setHours] = useState(profile?.hours ?? {});
  const [totalStaff, setTotalStaff] = useState(String(profile?.totalStaff ?? 1));
  const [parallelCapacity, setParallelCapacity] = useState(String(profile?.parallelCapacity ?? 1));
  const [slotDuration, setSlotDuration] = useState(String(profile?.slotDuration ?? 30));
  const [savedFlash, setSavedFlash] = useState(false);

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPad = insets.bottom + (Platform.OS === "web" ? 34 : 0);

  if (!profile) return null;

  const save = () => {
    updateProfile({
      salonName: salonName.trim() || profile.salonName,
      ownerName: ownerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      city: city.trim(),
      bio: bio.trim(),
      salonType,
      hours,
      totalStaff: parseInt(totalStaff || "1") || 1,
      parallelCapacity: parseInt(parallelCapacity || "1") || 1,
      slotDuration: parseInt(slotDuration || "30") || 30,
    });
    setSavedFlash(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setTimeout(() => setSavedFlash(false), 1500);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Feather name="arrow-left" size={22} color={colors.gray800} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.gray800 }]}>{t("edit_business_title")}</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: botPad + 100 }} showsVerticalScrollIndicator={false}>
        {savedFlash && (
          <View style={[styles.flash, { backgroundColor: colors.successLight, borderColor: colors.success }]}>
            <Feather name="check-circle" size={14} color={colors.success} />
            <Text style={[styles.flashText, { color: colors.success }]}>{t("saved")}</Text>
          </View>
        )}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.gray500 }]}>{t("business_info")}</Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Field label={t("business_name")} value={salonName} onChange={setSalonName} colors={colors} />
            <Field label={t("owner_name")} value={ownerName} onChange={setOwnerName} colors={colors} />
            <Field label={t("phone_number")} value={phone} onChange={setPhone} keyboardType="phone-pad" colors={colors} />
            <Field label={t("address")} value={address} onChange={setAddress} colors={colors} />
            <Field label={t("city")} value={city} onChange={setCity} colors={colors} />
            <Field label={t("bio")} value={bio} onChange={setBio} multiline placeholder={t("bio_placeholder")} colors={colors} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.gray500 }]}>{t("salon_type")}</Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, padding: 12 }]}>
            <View style={{ flexDirection: "row", gap: 10 }}>
              {([
                { value: "mens", icon: "user", label: t("type_mens") },
                { value: "womens", icon: "user", label: t("type_womens") },
                { value: "unisex", icon: "users", label: t("type_unisex") },
              ] as const).map((tp) => (
                <TouchableOpacity
                  key={tp.value}
                  onPress={() => setSalonType(tp.value)}
                  style={[
                    styles.typeCard,
                    {
                      backgroundColor: salonType === tp.value ? colors.primaryLight : colors.gray50,
                      borderColor: salonType === tp.value ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Feather name={tp.icon as any} size={18} color={salonType === tp.value ? colors.primary : colors.gray600} />
                  <Text style={[styles.typeLabel, { color: salonType === tp.value ? colors.primary : colors.gray700 }]}>
                    {tp.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.gray500 }]}>CAPACITY</Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Field label="Total staff seats" value={totalStaff} onChange={setTotalStaff} keyboardType="numeric" colors={colors} />
            <Field label="Parallel customers" value={parallelCapacity} onChange={setParallelCapacity} keyboardType="numeric" colors={colors} />
            <Field label="Default slot (min)" value={slotDuration} onChange={setSlotDuration} keyboardType="numeric" colors={colors} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.gray500 }]}>{t("working_hours")}</Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {DAYS.map((day, i) => {
              const h = hours[day] ?? { open: false, start: "09:00 AM", end: "06:00 PM" };
              return (
                <View
                  key={day}
                  style={[
                    styles.hoursRow,
                    i < DAYS.length - 1 && { borderBottomColor: colors.border, borderBottomWidth: 1 },
                  ]}
                >
                  <View style={styles.hoursLeft}>
                    <Switch
                      value={h.open}
                      onValueChange={(v) => setHours((prev) => ({ ...prev, [day]: { ...h, open: v } }))}
                      trackColor={{ false: colors.gray200, true: colors.primary }}
                      thumbColor="#fff"
                    />
                    <Text style={[styles.dayName, { color: h.open ? colors.gray800 : colors.gray400 }]}>
                      {day.slice(0, 3)}
                    </Text>
                  </View>
                  {h.open ? (
                    <View style={styles.timesRow}>
                      <TextInput
                        value={h.start}
                        onChangeText={(v) => setHours((prev) => ({ ...prev, [day]: { ...h, start: v } }))}
                        style={[styles.timeInput, { borderColor: colors.border, color: colors.gray800 }]}
                      />
                      <Text style={{ color: colors.gray400 }}>—</Text>
                      <TextInput
                        value={h.end}
                        onChangeText={(v) => setHours((prev) => ({ ...prev, [day]: { ...h, end: v } }))}
                        style={[styles.timeInput, { borderColor: colors.border, color: colors.gray800 }]}
                      />
                    </View>
                  ) : (
                    <Text style={[{ color: colors.gray400, fontFamily: "Poppins_400Regular", fontStyle: "italic" }]}>
                      {t("closed")}
                    </Text>
                  )}
                </View>
              );
            })}
          </View>
        </View>

        <View style={[styles.section, { marginTop: 24 }]}>
          <PrimaryButton label={t("save_changes")} onPress={save} />
        </View>
      </ScrollView>
    </View>
  );
}

function Field({
  label,
  value,
  onChange,
  keyboardType,
  multiline,
  placeholder,
  colors,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  keyboardType?: any;
  multiline?: boolean;
  placeholder?: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={[styles.fieldRow, { borderBottomColor: colors.border }]}>
      <Text style={[styles.fieldLabel, { color: colors.gray500 }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        keyboardType={keyboardType}
        multiline={multiline}
        placeholder={placeholder}
        placeholderTextColor={colors.gray400}
        style={[styles.fieldInput, { color: colors.gray800, height: multiline ? 70 : undefined }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 18, fontFamily: "Poppins_600SemiBold" },
  section: { paddingHorizontal: 16, marginTop: 18 },
  sectionTitle: { fontSize: 11, fontFamily: "Poppins_600SemiBold", letterSpacing: 0.6, marginBottom: 8 },
  card: { borderWidth: 1, borderRadius: 12, overflow: "hidden" },
  fieldRow: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  fieldLabel: { fontSize: 11, fontFamily: "Poppins_500Medium", marginBottom: 2 },
  fieldInput: {
    fontSize: 15,
    fontFamily: "Poppins_500Medium",
    paddingVertical: 4,
  },
  typeCard: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: "center",
    gap: 6,
  },
  typeLabel: { fontSize: 12, fontFamily: "Poppins_500Medium" },
  hoursRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  hoursLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  dayName: { fontSize: 14, fontFamily: "Poppins_500Medium", width: 38 },
  timesRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  timeInput: {
    width: 90,
    height: 34,
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    fontSize: 12,
    fontFamily: "Poppins_500Medium",
    textAlign: "center",
  },
  flash: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    margin: 16,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  flashText: { fontSize: 13, fontFamily: "Poppins_500Medium" },
});
