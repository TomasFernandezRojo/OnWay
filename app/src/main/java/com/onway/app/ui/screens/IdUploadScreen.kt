package com.onway.app.ui.screens

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.storage.FirebaseStorage

@Composable
fun IdUploadScreen(onUploadSuccess: () -> Unit) {
    var imageUri by remember { mutableStateOf<Uri?>(null) }
    var uploading by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }

    val launcher = rememberLauncherForActivityResult(ActivityResultContracts.TakePicture()) { success ->
        if (!success) error = "No se pudo tomar la foto"
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(32.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        Text("Verificá tu identidad", style = MaterialTheme.typography.headlineMedium)
        Spacer(Modifier.height(8.dp))
        Text("Sacá una foto de tu DNI (frente)",
            color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.6f))
        Spacer(Modifier.height(32.dp))

        Button(
            onClick = { /* launch camera */ },
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Abrir cámara")
        }

        imageUri?.let {
            Spacer(Modifier.height(16.dp))
            Button(
                onClick = {
                    uploading = true
                    val uid = FirebaseAuth.getInstance().currentUser?.uid ?: return@Button
                    FirebaseStorage.getInstance()
                        .reference.child("ids/$uid.jpg")
                        .putFile(it)
                        .addOnSuccessListener { onUploadSuccess() }
                        .addOnFailureListener { e -> error = e.message; uploading = false }
                },
                modifier = Modifier.fillMaxWidth(),
                enabled = !uploading
            ) {
                Text(if (uploading) "Subiendo..." else "Subir foto")
            }
        }

        error?.let {
            Spacer(Modifier.height(12.dp))
            Text(it, color = MaterialTheme.colorScheme.error)
        }
    }
}
