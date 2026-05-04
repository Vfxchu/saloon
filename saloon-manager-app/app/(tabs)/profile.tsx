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
import { LANGUAGES } from "@/i18n/translations";
import { BottomSheet } from "@/components/BottomSheet";
import { PrimaryButton } from "@/components/PrimaryButton";
import type { Service } from "@/context/AppContext";

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const t = useT();
  const { profile, employees, products, language, updateProfile, signOut } = useApp();
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [addServiceSheet, setAddServiceSheet] = useState(false);
  const [newServiceName, setNewServiceName] = useState("");
  const [newServicePrice, setNewServicePrice] = useState("");
  const [newServiceDuration, setNewServiceDuration] = useState(30);

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPad = insets.bottom + (Platform.OS === "web" ? 34 : 0);

  if (!profile) return null;

  const handleLogout = () => signOut();

  const handleSaveService = () => {
    if (!newServiceName || !newServicePrice) return;
    if (editingService) {
      const updated = (profile.services ?? []).map((s) =>
        s.id === editingService.id
          ? { ...s, name: newServiceName, price: parseInt(newServicePrice), duration: newServiceDuration }
          : s
      );
      updateProfile({ services: updated });
    } else {
      const svc: Service = {
        id: Date.now().toString(),
        category: "Other",
        name: newServiceName,
        duration: newServiceDuration,
        price: parseInt(newServicePrice),
      };
      updateProfile({ services: [...(profile.services ?? []), svc] });
    }
    setAddServiceSheet(false);
    setEditingService(null);
    setNewServiceName("");
    setNewServicePrice("");
    setNewServiceDuration(30);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const deleteService = (id: string) => {
    updateProfile({ services: (profile.services ?? []).filter((s) => s.id !== id) });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const lowStockTotal = products.filter((p) => p.stock === 0 || p.stock <= p.lowStockThreshold).length;
  const langLabel = LANGUAGES.find((l) => l.code === language)?.nativeLabel ?? "English";

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          { paddingTop: topPad, backgroundColor: colors.card, borderBottomColor: colors.border },
        ]}
      >
        <Text style={[styles.headerTitle, { color: colors.gray800 }]}>{t("profile_title")}</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: botPad + 80 }}>
        <View style={[styles.profileHeader, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <View style={[styles.profileAvatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.profileAvatarText}>
              {profile.salonName.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.profileName, { color: colors.gray800 }]}>{profile.salonName}</Text>
            <View style={styles.profileMeta}>
              <View style={[styles.modeBadge, { backgroundColor: colors.primaryLight }]}>
                <Feather
                  name={profile.mode === "freelancer" ? "briefcase" : "scissors"}
                  size={12}
                  color={colors.primary}
                />
                <Text style={[styles.modeBadgeText, { color: colors.primary }]}>
                  {profile.mode === "freelancer" ? t("freelancer") : t("salon_owner")}
                </Text>
              </View>
              <View style={[styles.statusBadge, {
                backgroundColor: profile.isOnline ? colors.successLight : colors.errorLight
              }]}>
                <View style={[styles.statusDot, {
                  backgroundColor: profile.isOnline ? colors.success : colors.error
                }]} />
                <Text style={[styles.statusText, {
                  color: profile.isOnline ? colors.success : colors.error
                }]}>
                  {profile.isOnline ? t("online") : t("offline")}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.gray500 }]}>{t("business_status")}</Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <Feather name="power" size={18} color={colors.gray600} />
                <View>
                  <Text style={[styles.settingLabel, { color: colors.gray800 }]}>
                    {profile.mode === "freelancer" ? t("accept_bookings") : t("salon_online")}
                  </Text>
                  <Text style={[styles.settingDesc, { color: colors.gray400 }]}>
                    {profile.isOnline ? t("visible_to_customers") : t("hidden_from_search")}
                  </Text>
                </View>
              </View>
              <Switch
                value={profile.isOnline}
                onValueChange={(v) => {
                  updateProfile({ isOnline: v });
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                }}
                trackColor={{ false: colors.gray200, true: colors.primary }}
                thumbColor="#fff"
              />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.gray500 }]}>{t("business_info")}</Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
            <NavRow
              icon="edit-3"
              label={t("edit_business_info")}
              desc={t("edit_business_desc")}
              onPress={() => router.push("/profile/edit-business")}
              colors={colors}
            />
          </View>
        </View>

        {profile.mode === "salon_owner" && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.gray500 }]}>{t("team")}</Text>
            <View style={[styles.card, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
              <NavRow
                icon="users"
                label={t("manage_employees")}
                desc={`${employees.length} ${employees.length === 1 ? "member" : "members"} · ${t("manage_employees_desc")}`}
                onPress={() => router.push("/profile/employees")}
                colors={colors}
                badge={employees.length > 0 ? employees.length.toString() : undefined}
              />
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.gray500 }]}>{t("inventory")}</Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
            <NavRow
              icon="package"
              label={t("manage_products")}
              desc={`${products.length} ${products.length === 1 ? "product" : "products"} · ${t("manage_products_desc")}`}
              onPress={() => router.push("/profile/products")}
              colors={colors}
              badge={lowStockTotal > 0 ? `${lowStockTotal} ${t("low_stock")}` : undefined}
              badgeColor={colors.warning}
              badgeBg={colors.warningLight}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.gray500 }]}>{t("services")}</Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
            {(profile.services ?? []).map((svc, i) => (
              <View
                key={svc.id}
                style={[
                  styles.serviceItem,
                  i < (profile.services ?? []).length - 1 && { borderBottomColor: colors.border, borderBottomWidth: 1 },
                ]}
              >
                <View style={styles.serviceInfo}>
                  <Text style={[styles.serviceName, { color: colors.gray800 }]}>{svc.name}</Text>
                  <Text style={[styles.serviceMeta, { color: colors.gray500 }]}>
                    {svc.duration} min · ₹{svc.price}
                  </Text>
                </View>
                <View style={styles.serviceActions}>
                  <TouchableOpacity
                    onPress={() => {
                      setEditingService(svc);
                      setNewServiceName(svc.name);
                      setNewServicePrice(svc.price.toString());
                      setNewServiceDuration(svc.duration);
                      setAddServiceSheet(true);
                    }}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Feather name="edit-2" size={15} color={colors.gray400} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => deleteService(svc.id)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Feather name="trash-2" size={15} color={colors.gray400} />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
            <TouchableOpacity
              onPress={() => {
                setEditingService(null);
                setNewServiceName("");
                setNewServicePrice("");
                setNewServiceDuration(30);
                setAddServiceSheet(true);
              }}
              style={[styles.addBtn, { borderTopColor: colors.border }]}
            >
              <Feather name="plus" size={16} color={colors.primary} />
              <Text style={[styles.addBtnText, { color: colors.primary }]}>{t("add_service")}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.gray500 }]}>{t("settings")}</Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
            <NavRow
              icon="globe"
              label={t("language")}
              desc={langLabel}
              onPress={() => router.push("/profile/language")}
              colors={colors}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.gray500 }]}>{t("account")}</Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
            {[
              { icon: "user", label: profile.ownerName || "—", sub: t("owner_name") },
              { icon: "phone", label: "+91 " + profile.phone, sub: t("phone_number") },
              { icon: "map-pin", label: profile.city || profile.address || "—", sub: t("business_location") },
            ].map((row, i) => (
              <View
                key={i}
                style={[
                  styles.settingRow,
                  i < 2 && { borderBottomColor: colors.border, borderBottomWidth: 1 },
                ]}
              >
                <View style={styles.settingLeft}>
                  <Feather name={row.icon as any} size={18} color={colors.gray400} />
                  <View>
                    <Text style={[styles.settingLabel, { color: colors.gray800 }]}>{row.label}</Text>
                    <Text style={[styles.settingDesc, { color: colors.gray400 }]}>{row.sub}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={[styles.section, { marginBottom: 20 }]}>
          <TouchableOpacity
            onPress={handleLogout}
            style={[styles.logoutBtn, { borderColor: colors.error, borderRadius: colors.radius }]}
          >
            <Feather name="log-out" size={16} color={colors.error} />
            <Text style={[styles.logoutText, { color: colors.error }]}>{t("sign_out")}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <BottomSheet
        visible={addServiceSheet}
        onClose={() => {
          setAddServiceSheet(false);
          setEditingService(null);
        }}
        title={editingService ? t("edit_service") : t("add_service")}
      >
        <View style={{ padding: 20, gap: 14 }}>
          <TextInput
            value={newServiceName}
            onChangeText={setNewServiceName}
            placeholder={t("service_name")}
            placeholderTextColor={colors.gray400}
            style={[styles.sheetInput, { borderColor: colors.border, color: colors.gray800, borderRadius: 8 }]}
          />
          <View>
            <Text style={[styles.sheetLabel, { color: colors.gray600 }]}>{t("duration")}</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
              {[15, 30, 45, 60, 90, 120].map((d) => (
                <TouchableOpacity
                  key={d}
                  onPress={() => setNewServiceDuration(d)}
                  style={[
                    styles.durationChip,
                    {
                      backgroundColor: newServiceDuration === d ? colors.primary : colors.gray100,
                      borderRadius: 8,
                    },
                  ]}
                >
                  <Text style={[styles.durationChipText, { color: newServiceDuration === d ? "#fff" : colors.gray700 }]}>
                    {d} min
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <TextInput
            value={newServicePrice}
            onChangeText={setNewServicePrice}
            placeholder={t("price")}
            placeholderTextColor={colors.gray400}
            keyboardType="numeric"
            style={[styles.sheetInput, { borderColor: colors.border, color: colors.gray800, borderRadius: 8 }]}
          />
          <PrimaryButton
            label={editingService ? t("save_changes") : t("add_service")}
            onPress={handleSaveService}
            disabled={!newServiceName || !newServicePrice}
          />
        </View>
      </BottomSheet>
    </View>
  );
}

function NavRow({
  icon,
  label,
  desc,
  onPress,
  colors,
  badge,
  badgeColor,
  badgeBg,
}: {
  icon: string;
  label: string;
  desc?: string;
  onPress: () => void;
  colors: ReturnType<typeof useColors>;
  badge?: string;
  badgeColor?: string;
  badgeBg?: string;
}) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={styles.navRow}>
      <Feather name={icon as any} size={18} color={colors.gray600} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.navLabel, { color: colors.gray800 }]}>{label}</Text>
        {desc ? <Text style={[styles.navDesc, { color: colors.gray500 }]} numberOfLines={1}>{desc}</Text> : null}
      </View>
      {badge ? (
        <View style={[styles.navBadge, { backgroundColor: badgeBg ?? colors.primaryLight }]}>
          <Text style={[styles.navBadgeText, { color: badgeColor ?? colors.primary }]}>{badge}</Text>
        </View>
      ) : null}
      <Feather name="chevron-right" size={18} color={colors.gray400} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontFamily: "Poppins_700Bold",
  },
  profileHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    gap: 16,
    borderBottomWidth: 1,
  },
  profileAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  profileAvatarText: {
    fontSize: 24,
    fontFamily: "Poppins_700Bold",
    color: "#fff",
  },
  profileName: {
    fontSize: 18,
    fontFamily: "Poppins_700Bold",
    marginBottom: 6,
  },
  profileMeta: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  modeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  modeBadgeText: {
    fontSize: 11,
    fontFamily: "Poppins_500Medium",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 11,
    fontFamily: "Poppins_500Medium",
  },
  section: {
    paddingHorizontal: 16,
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Poppins_600SemiBold",
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  card: {
    borderWidth: 1,
    overflow: "hidden",
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  settingLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  settingLabel: {
    fontSize: 15,
    fontFamily: "Poppins_500Medium",
    marginBottom: 2,
  },
  settingDesc: {
    fontSize: 12,
    fontFamily: "Poppins_400Regular",
  },
  navRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  navLabel: {
    fontSize: 15,
    fontFamily: "Poppins_500Medium",
    marginBottom: 2,
  },
  navDesc: {
    fontSize: 12,
    fontFamily: "Poppins_400Regular",
  },
  navBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  navBadgeText: {
    fontSize: 11,
    fontFamily: "Poppins_600SemiBold",
  },
  serviceItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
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
  serviceActions: {
    flexDirection: "row",
    gap: 16,
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 14,
    borderTopWidth: 1,
  },
  addBtnText: {
    fontSize: 14,
    fontFamily: "Poppins_500Medium",
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 50,
    borderWidth: 1.5,
  },
  logoutText: {
    fontSize: 15,
    fontFamily: "Poppins_600SemiBold",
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
  durationChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  durationChipText: {
    fontSize: 12,
    fontFamily: "Poppins_500Medium",
  },
});
