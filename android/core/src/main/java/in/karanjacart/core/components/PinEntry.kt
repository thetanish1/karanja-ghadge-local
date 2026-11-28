package in.karanjacart.core.components

import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import in.karanjacart.core.theme.BorderOutline
import in.karanjacart.core.theme.Dimensions
import in.karanjacart.core.theme.EmeraldPrimary

/**
 * 4-Box PIN Display / Entry for Handover confirmation (Guide Page 19).
 */
@Composable
fun PinDisplay(
    pin: String,
    modifier: Modifier = Modifier
) {
    Row(
        modifier = modifier,
        horizontalArrangement = Arrangement.spacedBy(Dimensions.Grid1 + 4.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        val paddedPin = pin.padEnd(4, ' ')
        for (i in 0..3) {
            val char = paddedPin.getOrNull(i) ?: ' '
            Box(
                modifier = Modifier
                    .size(56.dp)
                    .border(
                        width = 2.dp,
                        color = if (char != ' ') EmeraldPrimary else BorderOutline,
                        shape = RoundedCornerShape(Dimensions.CardCornerRadius)
                    ),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = char.toString(),
                    style = MaterialTheme.typography.headlineMedium,
                    color = EmeraldPrimary
                )
            }
        }
    }
}
