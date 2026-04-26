import { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert, Linking } from "react-native";
import { useRouter } from "expo-router";

type Paso = "retiro" | "en-camino" | "entregado";

export default function ViajeActivo() {
  const router = useRouter();
  const [paso, setPaso] = useState<Paso>("retiro");

  const pasos: Record<Paso, { titulo: string; desc: string; accion: string; next: Paso | null }> = {
    retiro: {
      titulo: "Retirá el paquete",
      desc: "Coordiná con Laura para retirar el paquete antes de tu viaje. Sacá una foto cuando lo tengas.",
      accion: "Confirmar retiro 📦",
      next: "en-camino",
    },
    "en-camino": {
      titulo: "En camino",
      desc: "Tenés el paquete. Cuando llegues a destino, coordiná la entrega con Laura.",
      accion: "Confirmar entrega ✅",
      next: "entregado",
    },
    entregado: {
      titulo: "¡Entregado!",
      desc: "Excelente. La transferencia de $1.800 está en camino a tu cuenta.",
      accion: "Ver mis viajes",
      next: null,
    },
  };

  const actual = pasos[paso];

  const handleAccion = () => {
    if (actual.next) {
      if (paso === "retiro") {
        Alert.alert("¿Confirmás que retiraste el paquete?", "Asegurate de haber sacado una foto.", [
          { text: "Cancelar", style: "cancel" },
          { text: "Sí, lo tengo", onPress: () => setPaso(actual.next!) },
        ]);
      } else if (paso === "en-camino") {
        Alert.alert("¿Confirmás la entrega?", "El remitente recibirá una notificación.", [
          { text: "Cancelar", style: "cancel" },
          { text: "Sí, entregué", onPress: () => setPaso(actual.next!) },
        ]);
      }
    } else {
      router.push("/(viajero)/home");
    }
  };

  const progreso = paso === "retiro" ? 1 : paso === "en-camino" ? 2 : 3;

  return (
    <View style={styles.container}>
      {/* Progress */}
      <View style={styles.progress}>
        {[1, 2, 3].map((n) => (
          <View key={n} style={styles.progressItem}>
            <View style={[styles.progressDot, n <= progreso && styles.progressDotActivo]}>
              <Text style={[styles.progressNum, n <= progreso && styles.progressNumActivo]}>
                {n}
              </Text>
            </View>
            <Text style={styles.progressLabel}>
              {n === 1 ? "Retiro" : n === 2 ? "En camino" : "Entregado"}
            </Text>
          </View>
        ))}
      </View>

      {/* Estado */}
      <View style={styles.estado}>
        <Text style={styles.estadoTitulo}>{actual.titulo}</Text>
        <Text style={styles.estadoDesc}>{actual.desc}</Text>
      </View>

      {/* Info paquete */}
      <View style={styles.infoCard}>
        <Text style={styles.infoTitulo}>📦 Paquete activo</Text>
        <Text style={styles.infoLinea}>Documentos · Laura G.</Text>
        <Text style={styles.infoLinea}>📍 Pilar → Palermo</Text>
        <Text style={styles.infoLinea}>💰 $1.800 al confirmar entrega</Text>
      </View>

      {/* Contacto */}
      {paso !== "entregado" && (
        <TouchableOpacity
          style={styles.btnWA}
          onPress={() => Linking.openURL("https://wa.me/5491100000000")}
        >
          <Text style={styles.btnWAText}>💬 Hablar con Laura por WhatsApp</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity style={styles.btnAccion} onPress={handleAccion}>
        <Text style={styles.btnAccionText}>{actual.accion}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF", padding: 28, paddingTop: 60 },
  progress: { flexDirection: "row", justifyContent: "space-between", marginBottom: 40 },
  progressItem: { alignItems: "center", gap: 6 },
  progressDot: { width: 36, height: 36, borderRadius: 18, backgroundColor: "#F0F0F0", alignItems: "center", justifyContent: "center" },
  progressDotActivo: { backgroundColor: "#0066FF" },
  progressNum: { fontSize: 16, fontWeight: "700", color: "#888" },
  progressNumActivo: { color: "#FFF" },
  progressLabel: { fontSize: 11, color: "#888" },
  estado: { marginBottom: 28 },
  estadoTitulo: { fontSize: 28, fontWeight: "800", color: "#0A0A0A" },
  estadoDesc: { fontSize: 15, color: "#666", marginTop: 8, lineHeight: 22 },
  infoCard: { backgroundColor: "#F8F9FA", borderRadius: 14, padding: 18, gap: 8, marginBottom: 16 },
  infoTitulo: { fontSize: 15, fontWeight: "700", color: "#0A0A0A" },
  infoLinea: { fontSize: 14, color: "#555" },
  btnWA: { borderWidth: 1.5, borderColor: "#25D366", borderRadius: 14, paddingVertical: 16, alignItems: "center", marginBottom: 12 },
  btnWAText: { color: "#25D366", fontSize: 15, fontWeight: "600" },
  btnAccion: { backgroundColor: "#0066FF", borderRadius: 14, paddingVertical: 18, alignItems: "center", position: "absolute", bottom: 40, left: 28, right: 28 },
  btnAccionText: { color: "#FFF", fontSize: 17, fontWeight: "700" },
});
