package com.onway.app.ui.screens

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.google.firebase.firestore.FirebaseFirestore

data class Shipment(
    val id: String = "",
    val description: String = "",
    val weight: Double = 0.0,
    val earnings: Long = 0L,
    val origin: String = "",
    val destination: String = ""
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HomeScreen(onPackageClick: (String) -> Unit) {
    val db = FirebaseFirestore.getInstance()
    var shipments by remember { mutableStateOf<List<Shipment>>(emptyList()) }

    LaunchedEffect(Unit) {
        db.collection("shipments")
            .whereEqualTo("status", "pending")
            .addSnapshotListener { snap, _ ->
                snap?.let {
                    shipments = it.documents.mapNotNull { doc ->
                        doc.toObject(Shipment::class.java)?.copy(id = doc.id)
                    }
                }
            }
    }

    Scaffold(
        topBar = {
            TopAppBar(title = { Text("Paquetes disponibles") })
        }
    ) { padding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .padding(horizontal = 16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            items(shipments) { shipment ->
                ShipmentCard(shipment = shipment, onClick = { onPackageClick(shipment.id) })
            }
        }
    }
}

@Composable
fun ShipmentCard(shipment: Shipment, onClick: () -> Unit) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(shipment.description, fontWeight = FontWeight.Bold, fontSize = 16.sp)
            Spacer(Modifier.height(4.dp))
            Text("${shipment.origin} → ${shipment.destination}",
                color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f))
            Spacer(Modifier.height(8.dp))
            Text("Ganás: $${shipment.earnings} ARS",
                color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Bold)
            Text("${shipment.weight} kg")
        }
    }
}
