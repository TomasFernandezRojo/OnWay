package com.onway.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.onway.app.ui.screens.AuthScreen
import com.onway.app.ui.screens.HomeScreen
import com.onway.app.ui.screens.IdUploadScreen
import com.onway.app.ui.screens.PackageDetailScreen
import com.onway.app.ui.screens.RouteSetupScreen
import com.onway.app.ui.theme.OnWayTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            OnWayTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    OnWayNavigation()
                }
            }
        }
    }
}

@Composable
fun OnWayNavigation() {
    val navController = rememberNavController()

    NavHost(navController = navController, startDestination = "auth") {
        // 1. Auth — registro OTP por teléfono
        composable("auth") {
            AuthScreen(onAuthSuccess = { navController.navigate("id_upload") })
        }

        // 2. Subir foto DNI
        composable("id_upload") {
            IdUploadScreen(onUploadSuccess = { navController.navigate("route_setup") })
        }

        // 3. Configurar ruta recurrente
        composable("route_setup") {
            RouteSetupScreen(onRouteSet = { navController.navigate("home") })
        }

        // 4. Home — lista de paquetes disponibles
        composable("home") {
            HomeScreen(onPackageClick = { shipmentId ->
                navController.navigate("detail/$shipmentId")
            })
        }

        // 5. Detalle del paquete + botón aceptar
        composable(
            route = "detail/{shipmentId}",
            arguments = listOf(navArgument("shipmentId") { type = NavType.StringType })
        ) { backStackEntry ->
            val shipmentId = backStackEntry.arguments?.getString("shipmentId") ?: ""
            PackageDetailScreen(
                shipmentId = shipmentId,
                onAccepted = { navController.popBackStack("home", inclusive = false) }
            )
        }
    }
}
