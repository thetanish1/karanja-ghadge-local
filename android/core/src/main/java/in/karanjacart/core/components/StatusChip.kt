package in.karanjacart.core.components

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import in.karanjacart.core.theme.AlarmColor
import in.karanjacart.core.theme.AttentionContainer
import in.karanjacart.core.theme.AttentionOnContainer
import in.karanjacart.core.theme.DangerContainer
import in.karanjacart.core.theme.DangerOnContainer
import in.karanjacart.core.theme.Dimensions
import in.karanjacart.core.theme.EmeraldContainer
import in.karanjacart.core.theme.EmeraldPrimary

enum class OrderChipStatus {
    OPEN, PAUSED, PREPARING, DELIVERED, CANCELLED, ALARM
}

@Composable
fun StatusChip(
    status: OrderChipStatus,
    label: String,
    modifier: Modifier = Modifier
) {
    val (bgColor, textColor) = when (status) {
        OrderChipStatus.OPEN, OrderChipStatus.DELIVERED -> Pair(EmeraldContainer, EmeraldPrimary)
        OrderChipStatus.PREPARING -> Pair(AttentionContainer, AttentionOnContainer)
        OrderChipStatus.PAUSED, OrderChipStatus.CANCELLED -> Pair(DangerContainer, DangerOnContainer)
        OrderChipStatus.ALARM -> Pair(AlarmColor, Color.White)
    }

    Box(
        modifier = modifier
            .background(bgColor, shape = RoundedCornerShape(Dimensions.ChipCornerRadius))
            .padding(horizontal = 10.dp, vertical = 4.dp)
    ) {
        Text(
            text = label,
            color = textColor,
            style = MaterialTheme.typography.labelSmall
        )
    }
}
