import { View, Text, TouchableOpacity, StyleSheet, ScrollView, FlatList } from "react-native";
import { useRouter } from "expo-router";

const PAQUETES_MOCK = [
  {
    id: "1",
    remitente: "Laura G.",
    origen: "Pilar",
    destino: "Palermo",
    descripcion: "Documentos importantes",
    precio: 1800,
    fecha: "Mañana 08:00",
    peso: "Liviano (<1kg)",
  },
  {
    id: "2",
    remitente: "Carlos M.",
    origen: "Pilar",
    destino: "Microcentro",
    descripcion: "Libro + ropa",
    precio: 2200,
    fecha: "Mañana 07:00",
    peso: "Mediano (1-3kg)",
  },
  {
    id: "3",
    remitente: "Ana R.",
    origen: "José C. Paz",
    destino: "CABA Centro",
    descripcion: "Regalo cumpleaños",
    precio: 1500,
    fecha: "Jueves 09:00",
    peso: "Liviano (<1kg)",
  },
];

export default function HomeViajero() {
  const router = useRouter();

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.saludo}>Hola, Santiago 👋</Text>
          <Text style={styles.ruta}>Pilar → CABA · Lun-Vie · 08:00</Text>
        </View>
        <View style={styles.estadoBadge}>
          <Text style={styles.estadoTexto}>Activo</Text>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.stats}>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>$0</Text>
          <Text style={styles.statLabel}>Ganado este mes</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>0</Text>
          <Text style={styles.statLabel}>Viajes completados</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>—</Text>
          <Text style={styles.statLabel}>Reputación</Text>
        </View>
      </View>

      {/* Paquetes disponibles */}
      <View style={styles.seccion}>
        <Text style={styles.seccionTitulo}>Paquetes disponibles en tu ruta</Text>
        <Text style={styles.seccionSub}>{PAQUETES_MOCK.length} paquetes esperando un viajero</Text>
      </View>

      {PAQUETES_MOCK.map((p) => (
        <TouchableOpacity
          key={p.id}
          style={styles.paqueteCard}
          onPress={() => router.push({ pathname: "/(viajero)/paquete-detalle", params: { id: p.id } })}
        >
          <View style={styles.paqueteHeader}>
            <Text style={styles.paqueteRuta}>
              📍 {p.origen} → {p.destino}
            </Text>
            <Text style={styles.paquetePrecio}>${p.precio.toLocaleString()}</Text>
          </View>
          <Text style={styles.paqueteDesc}>{p.descripcion} · {p.peso}</Text>
          <View style={styles.paqueteFooter}>
            <Text style={styles.paqueteFecha}>🕐 {p.fecha}</Text>
            <Text style={styles.paqueteRemitente}>De: {p.remitente}</Text>
          </View>
        </TouchableOpacity>
      ))}

      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F9FA" },
  header: {
    backgroundColor: "#0066FF",
    padding: 28,
    paddingTop: 60,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  saludo: { fontSize: 22, fontWeight: "800", color: "#FFF" },
  ruta: { fontSize: 13, color: "rgba(255,255,255,0.75)", marginTop: 4 },
  estadoBadge: {
    backgroundColor: "#00CC66",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  estadoTexto: { color: "#FFF", fontSize: 12, fontWeight: "700" },
  stats: {
    flexDirection: "row",
    gap: 12,
    padding: 20,
    backgroundColor: "#FFF",
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  statCard: { flex: 1, alignItems: "center" },
  statNum: { fontSize: 20, fontWeight: "800", color: "#0A0A0A" },
  statLabel: { fontSize: 11, color: "#888", marginTop: 2, textAlign: "center" },
  seccion: { padding: 20, paddingBottom: 4 },
  seccionTitulo: { fontSize: 18, fontWeight: "800", color: "#0A0A0A" },
  seccionSub: { fontSize: 13, color: "#888", marginTop: 2 },
  paqueteCard: {
    backgroundColor: "#FFF",
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#F0F0F0",
    gap: 8,
  },
  paqueteHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  paqueteRuta: { fontSize: 15, fontWeight: "700", color: "#0A0A0A" },
  paquetePrecio: { fontSize: 18, fontWeight: "800", color: "#0066FF" },
  paqueteDesc: { fontSize: 13, color: "#666" },
  paqueteFooter: { flexDirection: "row", justifyContent: "space-between" },
  paqueteFecha: { fontSize: 12, color: "#888" },
  paqueteRemitente: { fontSize: 12, color: "#888" },
});
