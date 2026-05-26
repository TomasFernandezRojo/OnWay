# OnWay

Marketplace de logística colaborativa. Conecta remitentes con viajeros que ya hacen el trayecto Pilar → CABA de forma recurrente.

**Stack:** Android nativo — Kotlin + Jetpack Compose + Firebase

---

## Stack técnico

| Capa | Tecnología |
|------|-----------|
| Mobile | Android — Kotlin + Jetpack Compose |
| Auth | Firebase Authentication (OTP SMS) |
| Base de datos | Cloud Firestore |
| Storage | Firebase Storage (fotos DNI, paquetes) |
| Pagos | MercadoPago Marketplace (escrow + split 65/35) |
| Notificaciones | Firebase Cloud Messaging + Geofencing |
| Cámara | CameraX |

## Firebase

- Proyecto: `onway-d3ea2`
- App ID: `com.onway.app`
- Región Firestore: `southamerica-east1` (São Paulo)

**Agregar `google-services.json` en `/app/` antes de compilar** (no se commitea).

## Flujos principales

### Viajero
1. Registro OTP → foto DNI → configurar ruta recurrente
2. Geofencing detecta salida de Pilar → push notification con paquetes disponibles
3. Acepta paquete → foto al retirar → foto al entregar → cobro liberado

### Remitente
1. Registro OTP → publicar envío con foto y descripción
2. Paga en escrow → tracking en tiempo real
3. Confirma entrega → califica viajero

## Geofences (corredor Pilar → CABA)

| Punto | Lat | Lng |
|-------|-----|-----|
| Pilar salida | -34.4587 | -58.9142 |
| Acceso Norte km 50 | -34.4100 | -58.8000 |
| Palermo | -34.5757 | -58.4229 |
| Microcentro | -34.6037 | -58.3816 |

## Modelo de negocio

- Viajero: 65% del valor del envío
- OnWay fee: 35% (menos ~4.83% MercadoPago = ~30% neto)
- ~$603 ARS neto por envío en corredor inicial

## Fundadores

Tomas Fernandez Rojo + Santiago Nannizzi — Pilar, Buenos Aires
