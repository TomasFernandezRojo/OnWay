package com.onway.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val OnWayColorScheme = darkColorScheme(
    primary = Color(0xFF00C853),
    secondary = Color(0xFF00E676),
    background = Color(0xFF121212),
    surface = Color(0xFF1E1E1E),
    onPrimary = Color.Black,
    onBackground = Color.White,
    onSurface = Color.White,
)

@Composable
fun OnWayTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = OnWayColorScheme,
        content = content
    )
}
