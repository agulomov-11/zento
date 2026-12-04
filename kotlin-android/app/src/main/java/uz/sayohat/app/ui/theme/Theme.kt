package uz.sayohat.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val Primary = Color(0xFF0E7C7B)
val PrimaryDark = Color(0xFF0A5E5D)
val PrimaryLight = Color(0xFFE3F2F1)
val Accent = Color(0xFFF4A259)
val Danger = Color(0xFFD64545)
val Bg = Color(0xFFF4F6F7)
val TextColor = Color(0xFF1C2B33)
val Muted = Color(0xFF6B7C85)
val BorderColor = Color(0xFFE1E6E9)
val Success = Color(0xFF2E9E5B)
val OnPrimarySoft = Color(0xFFCDE8E7)

private val scheme = lightColorScheme(
    primary = Primary,
    onPrimary = Color.White,
    primaryContainer = PrimaryLight,
    onPrimaryContainer = PrimaryDark,
    secondary = Accent,
    onSecondary = Color.White,
    background = Bg,
    onBackground = TextColor,
    surface = Color.White,
    onSurface = TextColor,
    onSurfaceVariant = Muted,
    outline = BorderColor,
    error = Danger,
)

@Composable
fun SayohatTheme(content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = scheme, content = content)
}
