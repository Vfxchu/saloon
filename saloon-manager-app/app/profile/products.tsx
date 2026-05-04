import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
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
import type { Product } from "@/context/AppContext";

const CATEGORIES = ["Hair Care", "Hair Color", "Skin Care", "Tools", "Spa", "General"];

export default function ProductsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const t = useT();
  const { products, addProduct, updateProduct, removeProduct } = useApp();

  const [editing, setEditing] = useState<Product | null>(null);
  const [sheet, setSheet] = useState(false);
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [stock, setStock] = useState("");
  const [unit, setUnit] = useState("piece");
  const [price, setPrice] = useState("");
  const [cost, setCost] = useState("");
  const [threshold, setThreshold] = useState("5");

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPad = insets.bottom + (Platform.OS === "web" ? 34 : 0);

  const openAdd = () => {
    setEditing(null);
    setName("");
    setBrand("");
    setCategory(CATEGORIES[0]);
    setStock("");
    setUnit("piece");
    setPrice("");
    setCost("");
    setThreshold("5");
    setSheet(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setName(p.name);
    setBrand(p.brand);
    setCategory(p.category);
    setStock(p.stock.toString());
    setUnit(p.unit);
    setPrice(p.unitPrice.toString());
    setCost(p.costPrice.toString());
    setThreshold(p.lowStockThreshold.toString());
    setSheet(true);
  };

  const save = () => {
    if (!name.trim() || !price) return;
    const data = {
      name: name.trim(),
      brand: brand.trim(),
      category,
      stock: parseInt(stock || "0"),
      unit: unit.trim() || "piece",
      unitPrice: parseInt(price || "0"),
      costPrice: parseInt(cost || "0"),
      lowStockThreshold: parseInt(threshold || "0"),
    };
    if (editing) {
      updateProduct(editing.id, data);
    } else {
      addProduct({ id: `p-${Date.now()}`, ...data });
    }
    setSheet(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const adjustStock = (p: Product, delta: number) => {
    const next = Math.max(0, p.stock + delta);
    updateProduct(p.id, { stock: next });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const totalValue = products.reduce((acc, p) => acc + p.stock * p.unitPrice, 0);
  const lowStockCount = products.filter((p) => p.stock > 0 && p.stock <= p.lowStockThreshold).length;
  const outCount = products.filter((p) => p.stock === 0).length;

  const stockStatus = (p: Product) => {
    if (p.stock === 0) return { label: t("out_of_stock"), color: colors.error, bg: colors.errorLight };
    if (p.stock <= p.lowStockThreshold) return { label: t("low_stock"), color: colors.warning, bg: colors.warningLight };
    return { label: t("in_stock"), color: colors.success, bg: colors.successLight };
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Feather name="arrow-left" size={22} color={colors.gray800} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.gray800 }]}>{t("products_title")}</Text>
        <TouchableOpacity onPress={openAdd} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Feather name="plus" size={22} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: botPad + 40 }} showsVerticalScrollIndicator={false}>
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statValue, { color: colors.gray800 }]}>{products.length}</Text>
            <Text style={[styles.statLabel, { color: colors.gray500 }]}>{t("total_products")}</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statValue, { color: colors.primary }]}>₹{totalValue.toLocaleString("en-IN")}</Text>
            <Text style={[styles.statLabel, { color: colors.gray500 }]}>{t("total_stock_value")}</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statValue, { color: lowStockCount + outCount > 0 ? colors.warning : colors.success }]}>
              {lowStockCount + outCount}
            </Text>
            <Text style={[styles.statLabel, { color: colors.gray500 }]}>{t("low_stock_count")}</Text>
          </View>
        </View>

        {products.length === 0 ? (
          <View style={[styles.empty, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="package" size={36} color={colors.gray300} />
            <Text style={[styles.emptyTitle, { color: colors.gray700 }]}>{t("no_products")}</Text>
            <Text style={[styles.emptySub, { color: colors.gray500 }]}>{t("no_products_sub")}</Text>
            <PrimaryButton label={t("add_product")} onPress={openAdd} fullWidth={false} />
          </View>
        ) : (
          products.map((p) => {
            const status = stockStatus(p);
            return (
              <View key={p.id} style={[styles.prodCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.prodTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.prodName, { color: colors.gray800 }]} numberOfLines={2}>{p.name}</Text>
                    <Text style={[styles.prodMeta, { color: colors.gray500 }]}>
                      {p.brand}{p.brand ? " · " : ""}{p.category}
                    </Text>
                  </View>
                  <View style={[styles.statusPill, { backgroundColor: status.bg }]}>
                    <Text style={[styles.statusPillText, { color: status.color }]}>{status.label}</Text>
                  </View>
                </View>

                <View style={styles.priceRow}>
                  <View style={styles.priceCol}>
                    <Text style={[styles.priceLabel, { color: colors.gray400 }]}>{t("unit_price")}</Text>
                    <Text style={[styles.priceValue, { color: colors.gray800 }]}>₹{p.unitPrice}</Text>
                  </View>
                  <View style={styles.priceCol}>
                    <Text style={[styles.priceLabel, { color: colors.gray400 }]}>{t("cost_price")}</Text>
                    <Text style={[styles.priceValue, { color: colors.gray700 }]}>₹{p.costPrice}</Text>
                  </View>
                  <View style={styles.priceCol}>
                    <Text style={[styles.priceLabel, { color: colors.gray400 }]}>{t("unit")}</Text>
                    <Text style={[styles.priceValue, { color: colors.gray700 }]}>{p.unit}</Text>
                  </View>
                </View>

                <View style={[styles.stockRow, { borderColor: colors.border }]}>
                  <Text style={[styles.stockLabel, { color: colors.gray600 }]}>{t("stock")}</Text>
                  <View style={styles.stockControls}>
                    <TouchableOpacity
                      onPress={() => adjustStock(p, -1)}
                      style={[styles.stockBtn, { backgroundColor: colors.gray100 }]}
                    >
                      <Feather name="minus" size={14} color={colors.gray700} />
                    </TouchableOpacity>
                    <Text style={[styles.stockValue, { color: colors.gray800 }]}>{p.stock}</Text>
                    <TouchableOpacity
                      onPress={() => adjustStock(p, 1)}
                      style={[styles.stockBtn, { backgroundColor: colors.gray100 }]}
                    >
                      <Feather name="plus" size={14} color={colors.gray700} />
                    </TouchableOpacity>
                  </View>
                  <View style={{ flexDirection: "row", gap: 8 }}>
                    <TouchableOpacity onPress={() => openEdit(p)} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
                      <Feather name="edit-2" size={15} color={colors.gray500} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => removeProduct(p.id)} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
                      <Feather name="trash-2" size={15} color={colors.gray500} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      <BottomSheet visible={sheet} onClose={() => setSheet(false)} title={editing ? t("edit_product") : t("add_product")}>
        <View style={{ padding: 20, gap: 12 }}>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder={t("product_name")}
            placeholderTextColor={colors.gray400}
            style={[styles.input, { borderColor: colors.border, color: colors.gray800 }]}
          />
          <TextInput
            value={brand}
            onChangeText={setBrand}
            placeholder={t("brand")}
            placeholderTextColor={colors.gray400}
            style={[styles.input, { borderColor: colors.border, color: colors.gray800 }]}
          />
          <Text style={[styles.label, { color: colors.gray600 }]}>{t("category")}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={{ flexDirection: "row", gap: 8 }}>
              {CATEGORIES.map((c) => (
                <TouchableOpacity
                  key={c}
                  onPress={() => setCategory(c)}
                  style={[
                    styles.catChip,
                    {
                      backgroundColor: category === c ? colors.primary : colors.gray100,
                      borderColor: category === c ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.catChipText, { color: category === c ? "#fff" : colors.gray700 }]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
          <View style={{ flexDirection: "row", gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: colors.gray600 }]}>{t("stock")}</Text>
              <TextInput
                value={stock}
                onChangeText={setStock}
                placeholder="0"
                placeholderTextColor={colors.gray400}
                keyboardType="numeric"
                style={[styles.input, { borderColor: colors.border, color: colors.gray800, marginTop: 6 }]}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: colors.gray600 }]}>{t("unit")}</Text>
              <TextInput
                value={unit}
                onChangeText={setUnit}
                placeholder="piece"
                placeholderTextColor={colors.gray400}
                style={[styles.input, { borderColor: colors.border, color: colors.gray800, marginTop: 6 }]}
              />
            </View>
          </View>
          <View style={{ flexDirection: "row", gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: colors.gray600 }]}>{t("unit_price")}</Text>
              <TextInput
                value={price}
                onChangeText={setPrice}
                placeholder="0"
                placeholderTextColor={colors.gray400}
                keyboardType="numeric"
                style={[styles.input, { borderColor: colors.border, color: colors.gray800, marginTop: 6 }]}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: colors.gray600 }]}>{t("cost_price")}</Text>
              <TextInput
                value={cost}
                onChangeText={setCost}
                placeholder="0"
                placeholderTextColor={colors.gray400}
                keyboardType="numeric"
                style={[styles.input, { borderColor: colors.border, color: colors.gray800, marginTop: 6 }]}
              />
            </View>
          </View>
          <Text style={[styles.label, { color: colors.gray600 }]}>{t("low_stock_threshold")}</Text>
          <TextInput
            value={threshold}
            onChangeText={setThreshold}
            placeholder="5"
            placeholderTextColor={colors.gray400}
            keyboardType="numeric"
            style={[styles.input, { borderColor: colors.border, color: colors.gray800 }]}
          />
          <PrimaryButton label={editing ? t("save_changes") : t("add_product")} onPress={save} disabled={!name.trim() || !price} />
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
  statValue: { fontSize: 18, fontFamily: "Poppins_700Bold" },
  statLabel: { fontSize: 10, fontFamily: "Poppins_400Regular", marginTop: 4, textAlign: "center" },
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
  prodCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  prodTop: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  prodName: { fontSize: 14, fontFamily: "Poppins_600SemiBold" },
  prodMeta: { fontSize: 11, fontFamily: "Poppins_400Regular", marginTop: 2 },
  statusPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12 },
  statusPillText: { fontSize: 10, fontFamily: "Poppins_600SemiBold" },
  priceRow: { flexDirection: "row", gap: 14 },
  priceCol: { flex: 1 },
  priceLabel: { fontSize: 10, fontFamily: "Poppins_400Regular", textTransform: "uppercase", letterSpacing: 0.4 },
  priceValue: { fontSize: 13, fontFamily: "Poppins_600SemiBold", marginTop: 2 },
  stockRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 10,
    borderTopWidth: 1,
  },
  stockLabel: { fontSize: 12, fontFamily: "Poppins_500Medium" },
  stockControls: { flexDirection: "row", alignItems: "center", gap: 12 },
  stockBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  stockValue: { fontSize: 16, fontFamily: "Poppins_700Bold", minWidth: 30, textAlign: "center" },
  input: {
    height: 46,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    fontFamily: "Poppins_400Regular",
  },
  label: { fontSize: 13, fontFamily: "Poppins_500Medium" },
  catChip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16, borderWidth: 1 },
  catChipText: { fontSize: 12, fontFamily: "Poppins_500Medium" },
});
