import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import { BookingCard } from "@/components/BookingCard";
import type { Booking } from "@/context/AppContext";

type ViewMode = "calendar" | "list";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

export default function BookingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { bookings, updateBooking } = useApp();
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const today = new Date();
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState(today.toISOString().split("T")[0]);

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPad = insets.bottom + (Platform.OS === "web" ? 34 : 0);

  const daysInMonth = getDaysInMonth(calYear, calMonth);
  const firstDay = getFirstDayOfMonth(calYear, calMonth);

  const bookingDateSet = new Set(bookings.map((b) => b.date));

  const selectedBookings = bookings.filter((b) => b.date === selectedDate);

  const groupedBookings = React.useMemo(() => {
    const todayStr = today.toISOString().split("T")[0];
    const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split("T")[0];

    const groups: { label: string; items: Booking[] }[] = [];
    const seen = new Set<string>();
    const sorted = [...bookings].sort((a, b) => (a.date > b.date ? -1 : 1));

    sorted.forEach((b) => {
      let label = b.date;
      if (b.date === todayStr) label = "Today";
      else if (b.date === tomorrowStr) label = "Tomorrow";
      else {
        const d = new Date(b.date);
        label = d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
      }

      if (!seen.has(label)) {
        seen.add(label);
        const group = groups.find((g) => g.label === label);
        if (!group) groups.push({ label, items: [b] });
        else group.items.push(b);
      } else {
        const group = groups.find((g) => g.label === label);
        if (group) group.items.push(b);
      }
    });

    return groups;
  }, [bookings]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.gray800 }]}>Bookings</Text>
        <View style={[styles.segmented, { backgroundColor: colors.gray100, borderRadius: 10 }]}>
          {(["calendar", "list"] as ViewMode[]).map((mode) => (
            <TouchableOpacity
              key={mode}
              onPress={() => {
                setViewMode(mode);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={[
                styles.segmentBtn,
                viewMode === mode && { backgroundColor: colors.card },
                { borderRadius: 8 },
              ]}
            >
              <Feather
                name={mode === "calendar" ? "calendar" : "list"}
                size={14}
                color={viewMode === mode ? colors.primary : colors.gray500}
              />
              <Text
                style={[
                  styles.segmentText,
                  { color: viewMode === mode ? colors.primary : colors.gray500 },
                ]}
              >
                {mode === "calendar" ? "Calendar" : "List"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {viewMode === "calendar" ? (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: botPad + 80 }}>
          <View style={[styles.calendarContainer, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
            <View style={styles.calNavRow}>
              <TouchableOpacity
                onPress={() => {
                  if (calMonth === 0) { setCalMonth(11); setCalYear((y) => y - 1); }
                  else setCalMonth((m) => m - 1);
                }}
              >
                <Feather name="chevron-left" size={22} color={colors.gray600} />
              </TouchableOpacity>
              <Text style={[styles.calMonthLabel, { color: colors.gray800 }]}>
                {MONTHS[calMonth]} {calYear}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  if (calMonth === 11) { setCalMonth(0); setCalYear((y) => y + 1); }
                  else setCalMonth((m) => m + 1);
                }}
              >
                <Feather name="chevron-right" size={22} color={colors.gray600} />
              </TouchableOpacity>
            </View>
            <View style={styles.weekdayRow}>
              {WEEKDAYS.map((d, i) => (
                <View key={i} style={styles.weekdayCell}>
                  <Text style={[styles.weekdayText, { color: colors.gray400 }]}>{d}</Text>
                </View>
              ))}
            </View>
            <View style={styles.daysGrid}>
              {Array.from({ length: firstDay }).map((_, i) => (
                <View key={`empty-${i}`} style={styles.dayCell} />
              ))}
              {Array.from({ length: daysInMonth }, (_, i) => {
                const day = i + 1;
                const dateStr = `${calYear}-${String(calMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                const isToday = dateStr === today.toISOString().split("T")[0];
                const isSelected = dateStr === selectedDate;
                const hasBookings = bookingDateSet.has(dateStr);
                return (
                  <TouchableOpacity
                    key={day}
                    style={[
                      styles.dayCell,
                      isSelected && { backgroundColor: colors.primary, borderRadius: 20 },
                      isToday && !isSelected && { backgroundColor: colors.primaryLight, borderRadius: 20 },
                    ]}
                    onPress={() => setSelectedDate(dateStr)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        { color: isSelected ? "#fff" : isToday ? colors.primary : colors.gray700 },
                      ]}
                    >
                      {day}
                    </Text>
                    {hasBookings && !isSelected && (
                      <View style={[styles.dotIndicator, { backgroundColor: colors.primary }]} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={{ padding: 16 }}>
            <Text style={[styles.dateHeader, { color: colors.gray700 }]}>
              {selectedDate === today.toISOString().split("T")[0]
                ? "Today"
                : new Date(selectedDate + "T00:00:00").toLocaleDateString("en-IN", {
                    weekday: "long",
                    day: "numeric",
                    month: "short",
                  })}
            </Text>
            {selectedBookings.length === 0 ? (
              <View style={[styles.emptyState, { backgroundColor: colors.card, borderRadius: colors.radius }]}>
                <Feather name="calendar" size={28} color={colors.gray300} />
                <Text style={[styles.emptyText, { color: colors.gray500 }]}>No bookings on this day</Text>
              </View>
            ) : (
              selectedBookings.map((b) => (
                <BookingCard
                  key={b.id}
                  booking={b}
                  onComplete={
                    b.status === "confirmed" || b.status === "in_progress" || b.status === "walk_in"
                      ? () => updateBooking(b.id, { status: "completed" })
                      : undefined
                  }
                  onCancel={
                    b.status === "confirmed" || b.status === "in_progress" || b.status === "walk_in"
                      ? () => updateBooking(b.id, { status: "cancelled" })
                      : undefined
                  }
                  onReschedule={b.status === "confirmed" ? () => {} : undefined}
                />
              ))
            )}
          </View>
        </ScrollView>
      ) : (
        <FlatList
          data={groupedBookings}
          keyExtractor={(item) => item.label}
          contentContainerStyle={{ padding: 16, paddingBottom: botPad + 80 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View>
              <View style={[styles.groupHeader, { borderLeftColor: colors.primary }]}>
                <Text style={[styles.groupLabel, { color: colors.gray600 }]}>{item.label}</Text>
                <View style={[styles.groupCount, { backgroundColor: colors.primaryLight }]}>
                  <Text style={[styles.groupCountText, { color: colors.primary }]}>
                    {item.items.length}
                  </Text>
                </View>
              </View>
              {item.items.map((b) => (
                <BookingCard
                  key={b.id}
                  booking={b}
                  onComplete={
                    b.status === "confirmed" || b.status === "in_progress" || b.status === "walk_in"
                      ? () => updateBooking(b.id, { status: "completed" })
                      : undefined
                  }
                  onCancel={
                    b.status === "confirmed" || b.status === "in_progress" || b.status === "walk_in"
                      ? () => updateBooking(b.id, { status: "cancelled" })
                      : undefined
                  }
                  onReschedule={b.status === "confirmed" ? () => {} : undefined}
                />
              ))}
            </View>
          )}
          ListEmptyComponent={
            <View style={[styles.emptyState, { backgroundColor: colors.card, borderRadius: colors.radius }]}>
              <Feather name="calendar" size={32} color={colors.gray300} />
              <Text style={[styles.emptyText, { color: colors.gray500 }]}>No bookings yet</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontFamily: "Poppins_700Bold",
  },
  segmented: {
    flexDirection: "row",
    padding: 3,
  },
  segmentBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 4,
  },
  segmentText: {
    fontSize: 13,
    fontFamily: "Poppins_500Medium",
  },
  calendarContainer: {
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  calNavRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  calMonthLabel: {
    fontSize: 16,
    fontFamily: "Poppins_600SemiBold",
  },
  weekdayRow: {
    flexDirection: "row",
    paddingHorizontal: 10,
    marginBottom: 4,
  },
  weekdayCell: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 4,
  },
  weekdayText: {
    fontSize: 12,
    fontFamily: "Poppins_500Medium",
  },
  daysGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 10,
  },
  dayCell: {
    width: `${100 / 7}%` as any,
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  dayText: {
    fontSize: 14,
    fontFamily: "Poppins_400Regular",
  },
  dotIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    position: "absolute",
    bottom: 4,
  },
  dateHeader: {
    fontSize: 16,
    fontFamily: "Poppins_600SemiBold",
    marginBottom: 14,
  },
  groupHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
    marginTop: 16,
    borderLeftWidth: 3,
    paddingLeft: 10,
  },
  groupLabel: {
    fontSize: 14,
    fontFamily: "Poppins_600SemiBold",
    flex: 1,
  },
  groupCount: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 20,
  },
  groupCountText: {
    fontSize: 12,
    fontFamily: "Poppins_700Bold",
  },
  emptyState: {
    alignItems: "center",
    padding: 40,
    gap: 10,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Poppins_400Regular",
  },
});
