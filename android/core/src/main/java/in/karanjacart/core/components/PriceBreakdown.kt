package in.karanjacart.core.components

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Divider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import in.karanjacart.core.theme.Dimensions
import in.karanjacart.core.theme.EmeraldPrimary

/**
 * PriceBreakdown shows item total, delivery fee, platform fee and grand total.
 * In Pilot mode, delivery and platform fees are struck through with FREE badge (Guide Page 19).
 */
@Composable
fun PriceBreakdown(
    itemTotalPaise: Long,
    deliveryFeePaise: Long = 0,
    platformFeePaise: Long = 0,
    modifier: Modifier = Modifier
) {
    val grandTotalPaise = itemTotalPaise + deliveryFeePaise + platformFeePaise

    Column(
        modifier = modifier
            .fillMaxWidth()
            .padding(Dimensions.Grid2),
        verticalArrangement = Arrangement.spacedBy(Dimensions.Grid1)
    ) {
        // Item Total
        PriceRow(
            label = "Items Total",
            valueText = formatPaiseToRupees(itemTotalPaise)
        )

        // Delivery Fee (Struck through in Pilot)
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(text = "Delivery Fee", style = MaterialTheme.typography.bodyMedium)
            Row(horizontalArrangement = Arrangement.spacedBy(Dimensions.Grid1)) {
                Text(
                    text = "₹25.00",
                    style = MaterialTheme.typography.bodyMedium.copy(
                        textDecoration = TextDecoration.LineThrough,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                )
                Text(
                    text = "FREE",
                    style = MaterialTheme.typography.bodyMedium.copy(
                        fontWeight = FontWeight.Bold,
                        color = EmeraldPrimary
                    )
                )
            }
        }

        // Platform Fee (Struck through in Pilot)
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(text = "Platform Fee", style = MaterialTheme.typography.bodyMedium)
            Row(horizontalArrangement = Arrangement.spacedBy(Dimensions.Grid1)) {
                Text(
                    text = "₹5.00",
                    style = MaterialTheme.typography.bodyMedium.copy(
                        textDecoration = TextDecoration.LineThrough,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                )
                Text(
                    text = "FREE",
                    style = MaterialTheme.typography.bodyMedium.copy(
                        fontWeight = FontWeight.Bold,
                        color = EmeraldPrimary
                    )
                )
            }
        }

        Divider(modifier = Modifier.padding(vertical = Dimensions.Grid1 / 2))

        // Grand Total
        PriceRow(
            label = "To Pay",
            valueText = formatPaiseToRupees(grandTotalPaise),
            isBold = true
        )
    }
}

@Composable
private fun PriceRow(
    label: String,
    valueText: String,
    isBold: Boolean = false
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Text(
            text = label,
            style = if (isBold) MaterialTheme.typography.titleMedium else MaterialTheme.typography.bodyMedium,
            fontWeight = if (isBold) FontWeight.Bold else FontWeight.Normal
        )
        Text(
            text = valueText,
            style = if (isBold) MaterialTheme.typography.titleMedium else MaterialTheme.typography.bodyMedium,
            fontWeight = if (isBold) FontWeight.Bold else FontWeight.Normal
        )
    }
}

fun formatPaiseToRupees(paise: Long): String {
    val rupees = paise / 100.0
    return "₹" + String.format("%.2f", rupees)
}
