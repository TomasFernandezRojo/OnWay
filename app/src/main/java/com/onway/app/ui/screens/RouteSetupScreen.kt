package com.onway.app.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.firestore.FirebaseFirestore

@Composable
fun RouteSetupScreen(onRouteSet: () -> Unit) {
    var origin by remember { mutableStateOf("Pilar") }
    var destination by remember { mutableStateOf("CABA") }
    var departureTime by remember { mutableStateOf("08:00") }
    var saving by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(32.dp),
        verticalArrangement = Arrangement.Center
    ) {
        Text("Tu ruta recurrente", style = MaterialTheme.typography.headlineMedium)
        Spacer(Modifier.height(8.dp))
        Text("Te avisamos cuando haya paquetes en tu camino",
            color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.6f))
        Spacer(Modifier.height(32.dp))

        OutlinedTextField(
            value = origin, onValueChange = { origin = it },
            label = { Text("Origen") },
            modifier = Modifier.fillMaxWidth()
        )
        Spacer(Modifier.height(12.dp))
        OutlinedTextField(
            value = destination, onValueChange = { destination = it },
            label = { Text("Destino") },
            modifier = Modifier.fillMaxWidth()
        )
        Spacer(Modifier.height(12.dp))
        OutlinedTextField(
            value = departureTime, onValueChange = { departureTime = it },
            label = { Text("Hora de salida habitual (HH:MM)") },
            modifier = Modifier.fillMaxWidth()
        )
        Spacer(Modifier.height(24.dp))

        Button(
            onClick = {
                saving = true
                val uid = FirebaseAuth.getInstance().currentUser?.uid ?: return@Button
                FirebaseFirestore.getInstance()
                    .collection("travelers").document(uid)
                    .set(mapOf(
                        "origin" to origin,
                        "destination" to destination,
                        "departureTime" to departureTime,
                        "active" to true
                    ))
                    .addOnSuccessListener { onRouteSet() }
            },
            modifier = Modifier.fillMaxWidth(),
            enabled = !saving
        ) {
            Text(if (saving) "Guardando..." else "Confirmar ruta")
        }
    }
}
