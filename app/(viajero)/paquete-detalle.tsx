import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";

export default function PaqueteDetalle() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const handleAceptar = () => {
    Alert.alert(
      "¿Aceptar paquete?",
      "Le avisaremos al remitente y te daremos su contacto para coordinar el retiro.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Sí, acepto",
          onPress: () => router.push("/(viajero)/viaje-activo"),
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity onPress={() => router.back()} style={styles.back}>
        <Text style={styles.backText}>← Volver</Text>
      </TouchableOpacity>

      <Text style={styles.titulo}>Detalle del paquete</Text>

      <View style={styles.card}>
        <View style={styles.ruta}>
          <View style={styles.punto}>
            <View style={[styles.dot, styles.dotOrigen]} />
            <Text style={styles.puntoTexto}>Pilar</Text>
          </View>
          <View style={styles.linea} />
          <View style={styles.punto}>
            <View style={[styles.dot, styles.dotDestino]} />
            <Text style={styles.puntoTexto}>Palermo, CABA</Text>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitulo}>Sobre el paquete</Text>
        <Row label="Descripción" value="Documentos importantes" />
        <Row label="Peso" value="Liviano (menos de 1kg)" />
        <Row label="Tamaño" value="Entra en una mochila" />
        <Row label="¿Es frágil?" value="No" />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitulo}>Coordinación</Text>
        <Row label="Retiro" value="Mañana 08:00 — en Pilar (te pasa dirección)" />
        <Row label="Entrega" value="En mano — Palermo (te pasa dirección)" />
        <Row label="Remitente" value="Laura G. ⭐ Nuevo" />
      </View>

      <View style={styles.ganancia}>
        <Text style={styles.gananciaLabel}>Vas a ganar</Text>
        <Text style={styles.gananciaNum}>$1.800</Text>
        <Text style={styles.gananciaDesc}>Transferencia al confirmar la entrega</Text>
      </View>

      <TouchableOpacity style={styles.btnAceptar} onPress={handleAceptar}>
        <Text style={styles.btnAceptarText}>Aceptar este paquete</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.btnRechazar} onPress={() => router.back()}>
        <Text style={styles.btnRechazarText}>No me conviene</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={rowStyles.container}>
      <Text style={rowStyles.label}>{label}</Text>
      <Text style={rowStyles.value}>{value}</Text>
    </View>
  );
}

const rowStyles = StyleSheet.create({
  container: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#F5F5F5" },
  label: { fontSize: 13, color: "#888", flex: 1 },
  value: { fontSize: 13, color: "#0A0A0A", fontWeight: "500", flex: 2, textAlign: "right" },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F9FA" },
  content: { padding: 20, paddingBottom: 48 },
  back: { marginBottom: 16, marginTop: 20 },
  backText: { fontSize: 16, color: "#0066FF", fontWeight: "600" },
  titulo: { fontSize: 26, fontWeight: "800", color: "#0A0A0A", marginBottom: 20 },
  card: { backgroundColor: "#FFF", borderRadius: 14, padding: 18, marginBottom: 12, borderWidth: 1, borderColor: "#F0F0F0" },
  cardTitulo: { fontSize: 15, fontWeight: "700", color: "#0A0A0A", marginBottom: 12 },
  ruta: { gap: 8 },
  punto: { flexDirection: "row", alignItems: "center", gap: 10 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  dotOrigen: { backgroundColor: "#0066FF" },
  dotDestino: { backgroundColor: "#00CC66" },
  linea: { width: 2, height: 20, backgroundColor: "#E5E5E5", marginLeft: 5 },
  puntoTexto: { fontSize: 16, fontWeight: "600", color: "#0A0A0A" },
  ganancia: { backgroundColor: "#F0F5FF", borderRadius: 14, padding: 20, alignItems: "center", marginBottom: 16 },
  gananciaLabel: { fontSize: 13, color: "#0066FF", fontWeight: "600" },
  gananciaNum: { fontSize: 40, fontWeight: "800", color: "#0066FF", marginVertical: 4 },
  gananciaDesc: { fontSize: 12, color: "#888" },
  btnAceptar: { backgroundColor: "#0066FF", borderRadius: 14, paddingVertical: 18, alignItems: "center", marginBottom: 12 },
  btnAceptarText: { color: "#FFF", fontSize: 17, fontWeight: "700" },
  btnRechazar: { borderRadius: 14, paddingVertical: 16, alignItems: "center" },
  btnRechazarText: { color: "#888", fontSize: 16 },
});
