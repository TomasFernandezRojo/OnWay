import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";

const DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const HORARIOS = ["06:00", "07:00", "08:00", "09:00", "10:00", "11:00", "17:00", "18:00", "19:00", "20:00", "21:00"];

export default function MiRuta() {
  const router = useRouter();
  const [origen, setOrigen] = useState<string | null>(null);
  const [destino, setDestino] = useState<string | null>(null);
  const [dias, setDias] = useState<string[]>([]);
  const [horario, setHorario] = useState<string | null>(null);

  const toggleDia = (dia: string) => {
    setDias((prev) =>
      prev.includes(dia) ? prev.filter((d) => d !== dia) : [...prev, dia]
    );
  };

  const puedeAvanzar = origen && destino && dias.length > 0 && horario;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.titulo}>Tu ruta habitual</Text>
      <Text style={styles.subtitulo}>
        Configurá el trayecto que hacés frecuentemente para recibir paquetes en el camino
      </Text>

      {/* Origen */}
      <Text style={styles.seccion}>¿Desde dónde salís?</Text>
      <View style={styles.opciones}>
        {["Pilar", "José C. Paz", "Palermo", "Retiro", "Otro"].map((lugar) => (
          <TouchableOpacity
            key={lugar}
            style={[styles.chip, origen === lugar && styles.chipActivo]}
            onPress={() => setOrigen(lugar)}
          >
            <Text style={[styles.chipText, origen === lugar && styles.chipTextActivo]}>
              {lugar}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Destino */}
      <Text style={styles.seccion}>¿Hasta dónde llegás?</Text>
      <View style={styles.opciones}>
        {["CABA Centro", "Palermo", "Microcentro", "Once", "Otro"].map((lugar) => (
          <TouchableOpacity
            key={lugar}
            style={[styles.chip, destino === lugar && styles.chipActivo]}
            onPress={() => setDestino(lugar)}
          >
            <Text style={[styles.chipText, destino === lugar && styles.chipTextActivo]}>
              {lugar}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Días */}
      <Text style={styles.seccion}>¿Qué días?</Text>
      <View style={styles.dias}>
        {DIAS.map((dia) => (
          <TouchableOpacity
            key={dia}
            style={[styles.diaChip, dias.includes(dia) && styles.chipActivo]}
            onPress={() => toggleDia(dia)}
          >
            <Text style={[styles.chipText, dias.includes(dia) && styles.chipTextActivo]}>
              {dia}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Horario */}
      <Text style={styles.seccion}>¿A qué hora salís?</Text>
      <View style={styles.opciones}>
        {HORARIOS.map((h) => (
          <TouchableOpacity
            key={h}
            style={[styles.chip, horario === h && styles.chipActivo]}
            onPress={() => setHorario(h)}
          >
            <Text style={[styles.chipText, horario === h && styles.chipTextActivo]}>
              {h}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Resumen */}
      {puedeAvanzar && (
        <View style={styles.resumen}>
          <Text style={styles.resumenTexto}>
            📍 {origen} → {destino}{"\n"}
            📅 {dias.join(", ")} a las {horario}
          </Text>
        </View>
      )}

      <TouchableOpacity
        style={[styles.btn, !puedeAvanzar && styles.btnDisabled]}
        disabled={!puedeAvanzar}
        onPress={() => router.push("/(viajero)/home")}
      >
        <Text style={styles.btnText}>Guardar mi ruta →</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  content: { padding: 28, paddingBottom: 48 },
  titulo: { fontSize: 28, fontWeight: "800", color: "#0A0A0A", marginTop: 20 },
  subtitulo: { fontSize: 15, color: "#666", marginTop: 8, marginBottom: 28, lineHeight: 22 },
  seccion: { fontSize: 15, fontWeight: "700", color: "#0A0A0A", marginBottom: 12, marginTop: 20 },
  opciones: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  dias: { flexDirection: "row", gap: 8 },
  chip: {
    borderWidth: 1.5,
    borderColor: "#E5E5E5",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  diaChip: {
    borderWidth: 1.5,
    borderColor: "#E5E5E5",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flex: 1,
    alignItems: "center",
  },
  chipActivo: { borderColor: "#0066FF", backgroundColor: "#F0F5FF" },
  chipText: { fontSize: 14, color: "#444", fontWeight: "500" },
  chipTextActivo: { color: "#0066FF", fontWeight: "700" },
  resumen: {
    backgroundColor: "#F0F5FF",
    borderRadius: 12,
    padding: 16,
    marginTop: 24,
  },
  resumenTexto: { fontSize: 15, color: "#0066FF", lineHeight: 24 },
  btn: {
    backgroundColor: "#0066FF",
    borderRadius: 14,
    paddingVertical: 18,
    alignItems: "center",
    marginTop: 28,
  },
  btnDisabled: { backgroundColor: "#C5D5F5" },
  btnText: { color: "#FFF", fontSize: 17, fontWeight: "700" },
});
