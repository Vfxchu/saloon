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
import { BottomSheet } from "@/components/BottomSheet";
import { PrimaryButton } from "@/components/PrimaryButton";
import type { Employee, Leave } from "@/context/AppContext";

export default function EmployeesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const t = useT();
  const { employees, leaves, profile, addEmployee, updateEmployee, removeEmployee, addLeave, removeLeave } = useApp();

  const [editing, setEditing] = useState<Employee | null>(null);
  const [empSheet, setEmpSheet] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("");
  const [specs, setSpecs] = useState<string[]>([]);
  const [isActive, setIsActive] = useState(true);

  const [leaveEmployee, setLeaveEmployee] = useState<Employee | null>(null);
  const [leaveStart, setLeaveStart] = useState("");
  const [leaveEnd, setLeaveEnd] = useState("");
  const [leaveReason, setLeaveReason] = useState("");
  const [leaveSheet, setLeaveSheet] = useState(false);

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPad = insets.bottom + (Platform.OS === "web" ? 34 : 0);

  const today = new Date().toISOString().split("T")[0];
  const onLeaveTodayIds = new Set(
    leaves
      .filter((l) => l.status === "approved" && l.startDate <= today && l.endDate >= today)
      .map((l) => l.employeeId),
  );

  const openAdd = () => {
    setEditing(null);
    setName("");
    setPhone("");
    setRole("");
    setSpecs([]);
    setIsActive(true);
    setEmpSheet(true);
  };

  const openEdit = (e: Employee) => {
    setEditing(e);
    setName(e.name);
    setPhone(e.phone);
    setRole(e.role);
    setSpecs(e.specializations);
    setIsActive(e.isActive);
    setEmpSheet(true);
  };

  const saveEmployee = () => {
    if (!name.trim() || !role.trim()) return;
    if (editing) {
      updateEmployee(editing.id, { name: name.trim(), phone: phone.trim(), role: role.trim(), specializations: specs, isActive });
    } else {
      addEmployee({
        id: `e-${Date.now()}`,
        name: name.trim(),
        phone: phone.trim(),
        role: role.trim(),
        specializations: specs,
        joinedDate: today,
        isActive,
      });
    }
    setEmpSheet(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const toggleSpec = (s: string) => {
    setSpecs((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  };

  const openLeaveSheet = (e: Employee) => {
    setLeaveEmployee(e);
    const ts = new Date(Date.now() + 86400000).toISOString().split("T")[0];
    setLeaveStart(ts);
    setLeaveEnd(ts);
    setLeaveReason("");
    setLeaveSheet(true);
  };

  const saveLeave = () => {
    if (!leaveEmployee || !leaveStart || !leaveEnd) return;
    addLeave({
      id: `l-${Date.now()}`,
      employeeId: leaveEmployee.id,
      startDate: leaveStart,
      endDate: leaveEnd,
      reason: leaveReason.trim(),
      status: "approved",
    });
    setLeaveSheet(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const employeeLeaves = (id: string) => leaves.filter((l) => l.employeeId === id);
  const activeCount = employees.filter((e) => e.isActive && !onLeaveTodayIds.has(e.id)).length;
  const onLeaveCount = onLeaveTodayIds.size;

  const serviceNames = (profile?.services ?? []).map((s) => s.name);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Feather name="arrow-left" size={22} color={colors.gray800} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.gray800 }]}>{t("employees_title")}</Text>
        <TouchableOpacity onPress={openAdd} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Feather name="plus" size={22} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: botPad + 40 }} showsVerticalScrollIndicator={false}>
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statValue, { color: colors.gray800 }]}>{employees.length}</Text>
            <Text style={[styles.statLabel, { color: colors.gray500 }]}>{t("total_employees")}</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statValue, { color: colors.success }]}>{activeCount}</Text>
            <Text style={[styles.statLabel, { color: colors.gray500 }]}>{t("available")}</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statValue, { color: colors.warning }]}>{onLeaveCount}</Text>
            <Text style={[styles.statLabel, { color: colors.gray500 }]}>{t("on_leave_today")}</Text>
          </View>
        </View>

        {employees.length === 0 ? (
          <View style={[styles.empty, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="users" size={36} color={colors.gray300} />
            <Text style={[styles.emptyTitle, { color: colors.gray700 }]}>{t("no_employees")}</Text>
            <Text style={[styles.emptySub, { color: colors.gray500 }]}>{t("no_employees_sub")}</Text>
            <PrimaryButton label={t("add_employee")} onPress={openAdd} fullWidth={false} />
          </View>
        ) : (
          employees.map((e) => {
            const onLeave = onLeaveTodayIds.has(e.id);
            const empLeaves = employeeLeaves(e.id);
            return (
              <View key={e.id} style={[styles.empCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.empTop}>
                  <View style={[styles.avatar, { backgroundColor: colors.primaryLight }]}>
                    <Text style={[styles.avatarText, { color: colors.primary }]}>
                      {e.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.empName, { color: colors.gray800 }]}>{e.name}</Text>
                    <Text style={[styles.empRole, { color: colors.gray500 }]}>{e.role}</Text>
                  </View>
                  <View style={[styles.statusPill, {
                    backgroundColor: onLeave ? colors.warningLight : e.isActive ? colors.successLight : colors.gray100,
                  }]}>
                    <Text style={[styles.statusPillText, {
                      color: onLeave ? colors.warning : e.isActive ? colors.success : colors.gray500,
                    }]}>
                      {onLeave ? t("on_leave_today") : e.isActive ? t("active") : t("inactive")}
                    </Text>
                  </View>
                </View>

                {e.specializations.length > 0 && (
                  <View style={styles.specRow}>
                    {e.specializations.slice(0, 4).map((s) => (
                      <View key={s} style={[styles.specChip, { backgroundColor: colors.gray100 }]}>
                        <Text style={[styles.specChipText, { color: colors.gray700 }]}>{s}</Text>
                      </View>
                    ))}
                  </View>
                )}

                <View style={styles.empMeta}>
                  <View style={styles.metaItem}>
                    <Feather name="phone" size={12} color={colors.gray400} />
                    <Text style={[styles.metaText, { color: colors.gray500 }]}>+91 {e.phone || "—"}</Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Feather name="calendar" size={12} color={colors.gray400} />
                    <Text style={[styles.metaText, { color: colors.gray500 }]}>{t("joined_on")} {e.joinedDate}</Text>
                  </View>
                </View>

                {empLeaves.length > 0 && (
                  <View style={[styles.leavesBox, { backgroundColor: colors.gray50, borderColor: colors.border }]}>
                    <Text style={[styles.leavesTitle, { color: colors.gray600 }]}>{t("leaves_title")}</Text>
                    {empLeaves.map((l) => (
                      <View key={l.id} style={styles.leaveRow}>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.leaveDates, { color: colors.gray700 }]}>
                            {l.startDate} → {l.endDate}
                          </Text>
                          {l.reason ? (
                            <Text style={[styles.leaveReason, { color: colors.gray500 }]}>{l.reason}</Text>
                          ) : null}
                        </View>
                        <TouchableOpacity onPress={() => removeLeave(l.id)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                          <Feather name="x" size={14} color={colors.gray400} />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                )}

                <View style={styles.empActions}>
                  <TouchableOpacity onPress={() => openLeaveSheet(e)} style={[styles.actionBtn, { borderColor: colors.border }]}>
                    <Feather name="calendar" size={13} color={colors.gray700} />
                    <Text style={[styles.actionBtnText, { color: colors.gray700 }]}>{t("add_leave")}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => openEdit(e)} style={[styles.actionBtn, { borderColor: colors.border }]}>
                    <Feather name="edit-2" size={13} color={colors.gray700} />
                    <Text style={[styles.actionBtnText, { color: colors.gray700 }]}>{t("edit")}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => removeEmployee(e.id)} style={[styles.actionBtn, { borderColor: colors.border }]}>
                    <Feather name="trash-2" size={13} color={colors.error} />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      <BottomSheet visible={empSheet} onClose={() => setEmpSheet(false)} title={editing ? t("edit_employee") : t("add_employee")}>
        <View style={{ padding: 20, gap: 12 }}>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder={t("employee_name")}
            placeholderTextColor={colors.gray400}
            style={[styles.input, { borderColor: colors.border, color: colors.gray800 }]}
          />
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder={t("employee_phone")}
            placeholderTextColor={colors.gray400}
            keyboardType="phone-pad"
            style={[styles.input, { borderColor: colors.border, color: colors.gray800 }]}
          />
          <TextInput
            value={role}
            onChangeText={setRole}
            placeholder={t("role") + ", e.g. Senior Stylist"}
            placeholderTextColor={colors.gray400}
            style={[styles.input, { borderColor: colors.border, color: colors.gray800 }]}
          />
          {serviceNames.length > 0 && (
            <View>
              <Text style={[styles.label, { color: colors.gray600 }]}>{t("specializations")}</Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
                {serviceNames.map((s) => {
                  const sel = specs.includes(s);
                  return (
                    <TouchableOpacity
                      key={s}
                      onPress={() => toggleSpec(s)}
                      style={[
                        styles.specToggle,
                        {
                          backgroundColor: sel ? colors.primaryLight : colors.gray100,
                          borderColor: sel ? colors.primary : colors.border,
                        },
                      ]}
                    >
                      <Text style={[styles.specToggleText, { color: sel ? colors.primary : colors.gray700 }]}>{s}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}
          <View style={[styles.activeRow, { borderColor: colors.border }]}>
            <Text style={[styles.label, { color: colors.gray700 }]}>{t("active")}</Text>
            <Switch value={isActive} onValueChange={setIsActive} trackColor={{ false: colors.gray200, true: colors.primary }} thumbColor="#fff" />
          </View>
          <PrimaryButton label={editing ? t("save_changes") : t("add_employee")} onPress={saveEmployee} disabled={!name.trim() || !role.trim()} />
        </View>
      </BottomSheet>

      <BottomSheet visible={leaveSheet} onClose={() => setLeaveSheet(false)} title={t("add_leave")}>
        <View style={{ padding: 20, gap: 12 }}>
          {leaveEmployee && (
            <Text style={[styles.label, { color: colors.gray500 }]}>For: {leaveEmployee.name}</Text>
          )}
          <Text style={[styles.label, { color: colors.gray600 }]}>{t("leave_start")} (YYYY-MM-DD)</Text>
          <TextInput
            value={leaveStart}
            onChangeText={setLeaveStart}
            placeholder="2026-04-25"
            placeholderTextColor={colors.gray400}
            style={[styles.input, { borderColor: colors.border, color: colors.gray800 }]}
          />
          <Text style={[styles.label, { color: colors.gray600 }]}>{t("leave_end")} (YYYY-MM-DD)</Text>
          <TextInput
            value={leaveEnd}
            onChangeText={setLeaveEnd}
            placeholder="2026-04-26"
            placeholderTextColor={colors.gray400}
            style={[styles.input, { borderColor: colors.border, color: colors.gray800 }]}
          />
          <Text style={[styles.label, { color: colors.gray600 }]}>{t("leave_reason")}</Text>
          <TextInput
            value={leaveReason}
            onChangeText={setLeaveReason}
            placeholder={t("leave_reason") + " (" + t("optional") + ")"}
            placeholderTextColor={colors.gray400}
            style={[styles.input, { borderColor: colors.border, color: colors.gray800 }]}
          />
          <PrimaryButton label={t("add_leave")} onPress={saveLeave} disabled={!leaveStart || !leaveEnd} />
        </View>
      </BottomSheet>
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
  statsRow: { flexDirection: "row", gap: 10, padding: 16 },
  statCard: { flex: 1, padding: 14, borderRadius: 12, borderWidth: 1, alignItems: "center" },
  statValue: { fontSize: 22, fontFamily: "Poppins_700Bold" },
  statLabel: { fontSize: 11, fontFamily: "Poppins_400Regular", marginTop: 2, textAlign: "center" },
  empty: {
    margin: 16,
    padding: 30,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    gap: 12,
  },
  emptyTitle: { fontSize: 16, fontFamily: "Poppins_600SemiBold" },
  emptySub: { fontSize: 13, fontFamily: "Poppins_400Regular", textAlign: "center", marginBottom: 8 },
  empCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  empTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 16, fontFamily: "Poppins_700Bold" },
  empName: { fontSize: 15, fontFamily: "Poppins_600SemiBold" },
  empRole: { fontSize: 12, fontFamily: "Poppins_400Regular", marginTop: 2 },
  statusPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12 },
  statusPillText: { fontSize: 10, fontFamily: "Poppins_600SemiBold" },
  specRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  specChip: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  specChipText: { fontSize: 11, fontFamily: "Poppins_500Medium" },
  empMeta: { flexDirection: "row", gap: 14, flexWrap: "wrap" },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaText: { fontSize: 11, fontFamily: "Poppins_400Regular" },
  leavesBox: { padding: 10, borderRadius: 8, borderWidth: 1, gap: 6 },
  leavesTitle: { fontSize: 11, fontFamily: "Poppins_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5 },
  leaveRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  leaveDates: { fontSize: 12, fontFamily: "Poppins_500Medium" },
  leaveReason: { fontSize: 11, fontFamily: "Poppins_400Regular", marginTop: 1 },
  empActions: { flexDirection: "row", gap: 8 },
  actionBtn: {
    flex: 1,
    height: 36,
    borderWidth: 1,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  actionBtnText: { fontSize: 12, fontFamily: "Poppins_500Medium" },
  input: {
    height: 46,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    fontFamily: "Poppins_400Regular",
  },
  label: { fontSize: 13, fontFamily: "Poppins_500Medium" },
  specToggle: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 14, borderWidth: 1 },
  specToggleText: { fontSize: 12, fontFamily: "Poppins_500Medium" },
  activeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
});
