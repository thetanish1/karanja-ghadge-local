package in.karanjacart.core.theme

import androidx.compose.ui.unit.dp

// 8 dp Grid System & Touch Target Specifications (Guide Page 19)
object Dimensions {
    val Grid1 = 8.dp
    val Grid2 = 16.dp
    val Grid3 = 24.dp
    val Grid4 = 32.dp

    val CardCornerRadius = 14.dp
    val ButtonCornerRadius = 12.dp
    val ChipCornerRadius = 999.dp // fully round chips

    val MinTouchTarget = 48.dp
    val RiderButtonHeight = 52.dp // Primary buttons 52 dp tall for riders with gloves
}
