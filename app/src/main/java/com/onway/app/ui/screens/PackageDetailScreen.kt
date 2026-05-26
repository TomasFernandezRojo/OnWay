package com.onway.app.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.firestore.FirebaseFirestore

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PackageDetailScreen(shipmentId: String, onAccepted: () -> Unit) {
    val db = FirebaseFirestore.getInstance()
    var shipment by remember { mutableStateOf<Shipment?>(null) }
    var accepting by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }

    LaunchedEffect(shipmentId) {
        db.collection("shipments").document(shipmentId)
            .addSnapshotListener { doc, _ ->
                doc?.let { shipment = it.toObject(Shipment::class.java)?.copy(id = it.id) }
            }
    }

    Scaffold(
        topBar = { TopAppBar(title = { Text("Detalle del paquete") }) }
    ) { padding ->
        shipment?.let { s ->
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(padding)
                    .padding(24.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Text(s.description, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                Divider()
                DetailRow("Origen", s.origin)
                DetailRow("Destino", s.destination)
                DetailRow("Peso", "${s.weight} kg")
                DetailRow("Ganás", "$${s.earnings} ARS")
                Spacer(Modifier.weight(1f))

                error?.let { Text(it, color = MaterialTheme.colorScheme.error) }

                Button(
                    onClick = {
                        accepting = true
                        val uid = FirebaseAuth.getInstance().currentUser?.uid ?: return@Button
                        db.collection("shipments").document(shipmentId)
                            .update(mapOf("status" to "accepted", "travelerId" to uid))
                            .addOnSuccessListener { onAccepted() }
                            .addOnFailureListener { error = it.message; accepting = false }
                    },
                    modifier = Modifier.fillMaxWidth(),
                    enabled = !accepting
                ) {
                    Text(if (accepting) "Aceptando..." else "Aceptar paquete")
                }
            }
        } ?: Box(Modifier.fillMaxSize()) {
            CircularProgressIndicator()
        }
    }
}

@Composable
fun DetailRow(label: String, value: String) {
    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
        Text(label, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.6f))
        Text(value, fontWeight = FontWeight.Medium)
    }
}
