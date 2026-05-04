import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";

type Period = "week" | "month" | "last_month";

export default function InsightsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { bookings, profile } = useApp();
  const [period, setPeriod] = useState<Period>("month");

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPad = insets.bottom + (Platform.OS === "web" ? 34 : 0);

  const today = new Date();

  const getDateRange = (p: Period): [Date, Date] => {
    const start = new Date();
    const end = new Date();
    if (p === "week") {
      start.setDate(today.getDate() - today.getDay());
      start.setHours(0, 0, 0, 0);
      end.setDate(start.getDate() + 6);
      end.setHours(23, 59, 59, 999);
    } else if (p === "month") {
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
      end.setMonth(today.getMonth() + 1, 0);
      end.setHours(23, 59, 59, 999);
    } else {
      start.setMonth(today.getMonth() - 1, 1);
      start.setHours(0, 0, 0, 0);
      end.setMonth(today.getMonth(), 0);
      end.setHours(23, 59, 59, 999);
    }
    return [start, end];
  };

  const [start, end] = getDateRange(period);
  const filteredBookings = bookings.filter((b) => {
    const d = new Date(b.date + "T00:00:00");
    return d >= start && d <= end;
  });

  const totalBookings = filteredBookings.length;
  const completedBookings = filteredBookings.filter((b) => b.status === "completed");
  const totalRevenue = completedBookings.reduce((a, b) => a + b.price, 0);
  const avgRating = 4.6;
  const uniqueCustomers = new Set(filteredBookings.map((b) => b.customerPhone)).size;
  const cancellationRate = totalBookings > 0
    ? Math.round((filteredBookings.filter((b) => b.status === "cancelled" || b.status === "no_show").length / totalBookings) * 100)
    : 0;

  const topServices = React.useMemo(() => {
    const map = new Map<string, { count: number; revenue: number }>();
    completedBookings.forEach((b) => {
      b.services.forEach((s) => {
        const prev = map.get(s) ?? { count: 0, revenue: 0 };
        map.set(s, {
          count: prev.count + 1,
          revenue: prev.revenue + (b.price / b.services.length),
        });
      });
    });
    return Array.from(map.entries())
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [completedBookings]);

  const maxServiceCount = Math.max(...topServices.map((s) => s.count), 1);

  const DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const weeklyData = DAYS_SHORT.map((day, i) => {
    const count = bookings.filter((b) => {
      const d = new Date(b.date + "T00:00:00");
      return d.getDay() === i && d >= start && d <= end;
    }).length;
    return { day, count };
  });
  const maxWeeklyCount = Math.max(...weeklyData.map((d) => d.count), 1);

  const periodLabel =
    period === "week"
      ? `This Week · ${today.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`
      : period === "month"
      ? `${today.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}`
      : `Last Month`;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: topPad,
            backgroundColor: colors.card,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.headerTitle, { color: colors.gray800 }]}>Insights</Text>
        <View style={[styles.segmented, { backgroundColor: colors.gray100, borderRadius: 10 }]}>
          {([
            { id: "week", label: "Week" },
            { id: "month", label: "Month" },
            { id: "last_month", label: "Last" },
          ] as { id: Period; label: string }[]).map((p) => (
            <TouchableOpacity
              key={p.id}
              onPress={() => {
                setPeriod(p.id);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={[
                styles.segmentBtn,
                period === p.id && { backgroundColor: colors.card },
                { borderRadius: 8 },
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  { color: period === p.id ? colors.primary : colors.gray500 },
                ]}
              >
                {p.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16, paddingBottom: botPad + 80 }}
      >
        <Text style={[styles.periodLabel, { color: colors.gray500 }]}>{periodLabel}</Text>

        <View style={styles.metricsGrid}>
          {[
            {
              value: totalBookings.toString(),
              label: "Bookings",
              sub: completedBookings.length + " completed",
              icon: "calendar",
              color: colors.primary,
              bg: colors.primaryLight,
            },
            {
              value: `₹${(totalRevenue / 1000).toFixed(1)}K`,
              label: "Revenue",
              sub: "from completed",
              icon: "trending-up",
              color: colors.success,
              bg: colors.successLight,
            },
            {
              value: avgRating.toString() + " ★",
              label: "Avg Rating",
              sub: "42 reviews",
              icon: "star",
              color: colors.warning,
              bg: colors.warningLight,
            },
            {
              value: uniqueCustomers.toString(),
              label: "Customers",
              sub: "unique clients",
              icon: "users",
              color: colors.info,
              bg: colors.infoLight,
            },
          ].map((m, i) => (
            <View
              key={i}
              style={[
                styles.metricCard,
                { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border },
              ]}
            >
              <View style={[styles.metricIconWrap, { backgroundColor: m.bg }]}>
                <Feather name={m.icon as any} size={18} color={m.color} />
              </View>
              <Text style={[styles.metricValue, { color: colors.gray800 }]}>{m.value}</Text>
              <Text style={[styles.metricLabel, { color: colors.gray600 }]}>{m.label}</Text>
              <Text style={[styles.metricSub, { color: colors.gray400 }]}>{m.sub}</Text>
            </View>
          ))}
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.gray800 }]}>Bookings by Day</Text>
          <View style={styles.weekBarChart}>
            {weeklyData.map((d, i) => {
              const heightPct = d.count === 0 ? 4 : (d.count / maxWeeklyCount) * 80;
              return (
                <View key={i} style={styles.weekBarCol}>
                  <View style={styles.weekBarWrapper}>
                    <View
                      style={[
                        styles.weekBar,
                        {
                          height: `${heightPct}%` as any,
                          backgroundColor: d.count > 0 ? colors.primary : colors.gray100,
                          borderRadius: 4,
                          minHeight: 4,
                        },
                      ]}
                    />
                  </View>
                  <Text style={[styles.weekBarLabel, { color: colors.gray400 }]}>{d.day.slice(0, 2)}</Text>
                  <Text style={[styles.weekBarCount, { color: colors.gray600 }]}>{d.count || "—"}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {topServices.length > 0 && (
          <View style={[styles.card, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.gray800 }]}>Top Services</Text>
            {topServices.map((svc, i) => (
              <View key={svc.name} style={styles.serviceRow}>
                <View style={[styles.serviceRank, { backgroundColor: i === 0 ? colors.primary : colors.gray100 }]}>
                  <Text style={[styles.serviceRankText, { color: i === 0 ? "#fff" : colors.gray500 }]}>
                    {i + 1}
                  </Text>
                </View>
                <View style={styles.serviceInfo}>
                  <View style={styles.serviceTopRow}>
                    <Text style={[styles.serviceName, { color: colors.gray800 }]}>{svc.name}</Text>
                    <Text style={[styles.serviceCount, { color: colors.primary }]}>{svc.count}x</Text>
                  </View>
                  <View style={[styles.serviceBar, { backgroundColor: colors.gray100 }]}>
                    <View
                      style={[
                        styles.serviceBarFill,
                        {
                          width: `${(svc.count / maxServiceCount) * 100}%` as any,
                          backgroundColor: colors.primary,
                        },
                      ]}
                    />
                  </View>
                  <Text style={[styles.serviceRevenue, { color: colors.gray400 }]}>
                    ₹{Math.round(svc.revenue)} earned
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={[styles.card, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.gray800 }]}>Overview</Text>
          {[
            { label: "Completion Rate", value: totalBookings > 0 ? `${Math.round((completedBookings.length / totalBookings) * 100)}%` : "—", icon: "check-circle", color: colors.success },
            { label: "Cancellation Rate", value: `${cancellationRate}%`, icon: "x-circle", color: colors.error },
            { label: "Avg Booking Value", value: completedBookings.length > 0 ? `₹${Math.round(totalRevenue / completedBookings.length)}` : "—", icon: "dollar-sign", color: colors.warning },
          ].map((item) => (
            <View key={item.label} style={[styles.overviewRow, { borderBottomColor: colors.border }]}>
              <View style={styles.overviewLeft}>
                <Feather name={item.icon as any} size={16} color={item.color} />
                <Text style={[styles.overviewLabel, { color: colors.gray600 }]}>{item.label}</Text>
              </View>
              <Text style={[styles.overviewValue, { color: colors.gray800 }]}>{item.value}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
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
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  segmentText: {
    fontSize: 12,
    fontFamily: "Poppins_500Medium",
  },
  periodLabel: {
    fontSize: 13,
    fontFamily: "Poppins_500Medium",
    marginBottom: 14,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 16,
  },
  metricCard: {
    width: "48%",
    padding: 16,
    borderWidth: 1,
  },
  metricIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  metricValue: {
    fontSize: 22,
    fontFamily: "Poppins_700Bold",
    marginBottom: 2,
  },
  metricLabel: {
    fontSize: 13,
    fontFamily: "Poppins_500Medium",
    marginBottom: 2,
  },
  metricSub: {
    fontSize: 11,
    fontFamily: "Poppins_400Regular",
  },
  card: {
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 15,
    fontFamily: "Poppins_600SemiBold",
    marginBottom: 14,
  },
  weekBarChart: {
    flexDirection: "row",
    height: 100,
    alignItems: "flex-end",
    gap: 4,
  },
  weekBarCol: {
    flex: 1,
    alignItems: "center",
    height: "100%",
    justifyContent: "flex-end",
  },
  weekBarWrapper: {
    flex: 1,
    width: "70%",
    justifyContent: "flex-end",
  },
  weekBar: {
    width: "100%",
  },
  weekBarLabel: {
    fontSize: 10,
    fontFamily: "Poppins_500Medium",
    marginTop: 4,
  },
  weekBarCount: {
    fontSize: 10,
    fontFamily: "Poppins_400Regular",
  },
  serviceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 14,
  },
  serviceRank: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  serviceRankText: {
    fontSize: 12,
    fontFamily: "Poppins_700Bold",
  },
  serviceInfo: { flex: 1 },
  serviceTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  serviceName: {
    fontSize: 14,
    fontFamily: "Poppins_500Medium",
  },
  serviceCount: {
    fontSize: 14,
    fontFamily: "Poppins_700Bold",
  },
  serviceBar: {
    height: 4,
    borderRadius: 2,
    marginBottom: 4,
    overflow: "hidden",
  },
  serviceBarFill: {
    height: "100%",
    borderRadius: 2,
  },
  serviceRevenue: {
    fontSize: 11,
    fontFamily: "Poppins_400Regular",
  },
  overviewRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  overviewLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  overviewLabel: {
    fontSize: 14,
    fontFamily: "Poppins_400Regular",
  },
  overviewValue: {
    fontSize: 14,
    fontFamily: "Poppins_600SemiBold",
  },
});
