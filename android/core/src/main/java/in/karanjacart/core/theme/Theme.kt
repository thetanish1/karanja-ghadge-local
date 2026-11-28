package in.karanjacart.core.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable

private val LightColorScheme = lightColorScheme(
    primary = EmeraldPrimary,
    onPrimary = AppSurface,
    primaryContainer = EmeraldContainer,
    onPrimaryContainer = EmeraldPrimary,
    background = AppBackground,
    onBackground = TextOnSurface,
    surface = AppSurface,
    onSurface = TextOnSurface,
    surfaceVariant = AppSurface,
    onSurfaceVariant = TextSecondary,
    outline = BorderOutline
)

private val DarkColorScheme = darkColorScheme(
    primary = EmeraldPrimary,
    onPrimary = DarkSurface,
    primaryContainer = EmeraldPrimary,
    onPrimaryContainer = EmeraldContainer,
    background = DarkBackground,
    onBackground = DarkTextOnSurface,
    surface = DarkSurface,
    onSurface = DarkTextOnSurface,
    surfaceVariant = DarkSurface,
    onSurfaceVariant = DarkTextSecondary,
    outline = BorderOutline
)

@Composable
fun AapnaCartTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    val colorScheme = if (darkTheme) DarkColorScheme else LightColorScheme

    MaterialTheme(
        colorScheme = colorScheme,
        typography = Typography,
        content = content
    )
}
