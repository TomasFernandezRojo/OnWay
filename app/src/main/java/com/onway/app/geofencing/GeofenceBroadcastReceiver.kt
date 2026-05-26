package com.onway.app.geofencing

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import com.google.android.gms.location.Geofence
import com.google.android.gms.location.GeofencingEvent

// Geofences del corredor Pilar → CABA
object OnWayGeofences {
    const val PILAR_DEPARTURE = "pilar_departure"   // lat -34.4587, lng -58.9142
    const val ACCESO_NORTE_KM50 = "acceso_norte_50" // lat -34.4100, lng -58.8000
    const val PALERMO = "palermo"                    // lat -34.5757, lng -58.4229
    const val MICROCENTRO = "microcentro"            // lat -34.6037, lng -58.3816
}

class GeofenceBroadcastReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val event = GeofencingEvent.fromIntent(intent) ?: return
        if (event.hasError()) return

        val transition = event.geofenceTransition
        val triggeringGeofences = event.triggeringGeofences ?: return

        if (transition == Geofence.GEOFENCE_TRANSITION_EXIT) {
            triggeringGeofences.forEach { geofence ->
                if (geofence.requestId == OnWayGeofences.PILAR_DEPARTURE) {
                    // Viajero saliendo de Pilar → buscar paquetes disponibles
                    // TODO: llamar a Cloud Function que envía push con paquetes del día
                }
            }
        }
    }
}
