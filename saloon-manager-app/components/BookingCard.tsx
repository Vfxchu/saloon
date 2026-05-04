import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import type { Booking, BookingStatus } from "@/context/AppContext";

type Props = {
  booking: Booking;
  onReschedule?: () => void;
  onCancel?: () => void;
  onComplete?: () => void;
  compact?: boolean;
};

const STATUS_COLORS: Record<BookingStatus, { border: string; label: string }> = {
  confirmed: { border: "#3B82F6", label: "Confirmed" },
  in_progress: { border: "#D4763C", label: "In Progress" },
  completed: { border: "#22C55E", label: "Completed" },
  cancelled: { border: "#EF4444", label: "Cancelled" },
  no_show: { border: "#F59E0B", label: "No Show" },
  walk_in: { border: "#888888", label: "Walk-in" },
};

export function BookingCard({ booking, onReschedule, onCancel, onComplete, compact }: Props) {
  const colors = useColors();
  const statusConfig = STATUS_COLORS[booking.status];

  const canAct = booking.status === "confirmed" || booking.status === "in_progress" || booking.status === "walk_in";

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderRadius: colors.radius,
          borderLeftColor: statusConfig.border,
        },
      ]}
    >
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={[styles.avatar, { backgroundColor: colors.primaryLight }]}>
            <Feather name="user" size={16} color={colors.primary} />
          </View>
          <View>
            <Text style={[styles.customerName, { color: colors.gray800 }]}>
              {booking.customerName}
            </Text>
            <Text style={[styles.services, { color: colors.gray600 }]}>
              {booking.services.join(" + ")}
            </Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <Text style={[styles.time, { color: colors.gray600 }]}>
            {booking.startTime}
          </Text>
          <Text style={[styles.duration, { color: colors.gray400 }]}>
            {booking.duration} min
          </Text>
        </View>
      </View>

      <View style={styles.metaRow}>
        <Text style={[styles.price, { color: colors.gray800 }]}>₹{booking.price}</Text>
        <View style={[styles.typeBadge, {
          backgroundColor: booking.type === "home" ? colors.infoLight : colors.gray100
        }]}>
          <Feather
            name={booking.type === "home" ? "home" : "scissors"}
            size={11}
            color={booking.type === "home" ? colors.info : colors.gray500}
          />
          <Text style={[styles.typeText, { color: booking.type === "home" ? colors.info : colors.gray500 }]}>
            {booking.type === "home" ? "At Home" : "Salon"}
          </Text>
        </View>
      </View>

      {booking.notes ? (
        <Text style={[styles.notes, { color: colors.gray500 }]} numberOfLines={1}>
          "{booking.notes}"
        </Text>
      ) : null}

      {booking.address ? (
        <View style={styles.addressRow}>
          <Feather name="map-pin" size={12} color={colors.gray400} />
          <Text style={[styles.address, { color: colors.gray500 }]} numberOfLines={1}>
            {booking.address}
          </Text>
        </View>
      ) : null}

      {!compact && canAct && (
        <View style={[styles.actions, { borderTopColor: colors.border }]}>
          {onReschedule && booking.status === "confirmed" && (
            <TouchableOpacity
              style={[styles.actionBtn, { borderColor: colors.border }]}
              onPress={onReschedule}
              activeOpacity={0.7}
            >
              <Text style={[styles.actionText, { color: colors.gray700 }]}>Reschedule</Text>
            </TouchableOpacity>
          )}
          {onCancel && (
            <TouchableOpacity
              style={[styles.actionBtn, { borderColor: colors.border }]}
              onPress={onCancel}
              activeOpacity={0.7}
            >
              <Text style={[styles.actionText, { color: colors.destructive }]}>Cancel</Text>
            </TouchableOpacity>
          )}
          {onComplete && (
            <TouchableOpacity
              style={[styles.actionBtnPrimary, { backgroundColor: colors.primary, borderRadius: 8 }]}
              onPress={onComplete}
              activeOpacity={0.8}
            >
              <Feather name="check" size={13} color="#fff" />
              <Text style={styles.actionTextPrimary}>Done</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderLeftWidth: 4,
    padding: 14,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    flex: 1,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  customerName: {
    fontSize: 15,
    fontFamily: "Poppins_600SemiBold",
    marginBottom: 2,
  },
  services: {
    fontSize: 13,
    fontFamily: "Poppins_400Regular",
  },
  headerRight: {
    alignItems: "flex-end",
  },
  time: {
    fontSize: 13,
    fontFamily: "Poppins_500Medium",
  },
  duration: {
    fontSize: 11,
    fontFamily: "Poppins_400Regular",
    marginTop: 2,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  price: {
    fontSize: 14,
    fontFamily: "Poppins_600SemiBold",
  },
  typeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  typeText: {
    fontSize: 11,
    fontFamily: "Poppins_500Medium",
  },
  notes: {
    fontSize: 12,
    fontFamily: "Poppins_400Regular",
    fontStyle: "italic",
    marginTop: 4,
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  address: {
    fontSize: 12,
    fontFamily: "Poppins_400Regular",
    flex: 1,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    alignItems: "center",
  },
  actionBtn: {
    flex: 1,
    height: 36,
    borderWidth: 1,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  actionText: {
    fontSize: 12,
    fontFamily: "Poppins_500Medium",
  },
  actionBtnPrimary: {
    flex: 1,
    height: 36,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  actionTextPrimary: {
    fontSize: 12,
    fontFamily: "Poppins_500Medium",
    color: "#fff",
  },
});
