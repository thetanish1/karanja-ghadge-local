package in.karanjacart.customer.ui.location

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.ShoppingCart
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import in.karanjacart.core.components.PrimaryButton
import in.karanjacart.core.theme.*

/**
 * Delivery location confirmation screen matching the exact Karanja Lad Figma specification.
 * Displays vector radar map with store pins, "You are here" user marker,
 * and bottom sheet with "Use current location", search input, and confirmation CTA.
 */
@Composable
fun DeliveryLocationScreen(
    currentAddress: String = "Civil Lines, Karanja Lad",
    onBackClick: () -> Unit,
    onConfirmLocation: (address: String) -> Unit,
    modifier: Modifier = Modifier
) {
    var searchQuery by remember { mutableStateOf("") }
    var selectedLocation by remember { mutableStateOf(currentAddress) }

    Column(
        modifier = modifier
            .fillMaxSize()
            .background(AppBackground)
    ) {
        // 1. Top Header Bar
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(AppSurface)
                .statusBarsPadding()
                .padding(horizontal = 16.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(
                onClick = onBackClick,
                modifier = Modifier
                    .size(40.dp)
                    .clip(CircleShape)
                    .background(Color(0xFFF8FAF7))
                    .border(1.dp, BorderOutline, CircleShape)
            ) {
                Icon(
                    imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                    contentDescription = "Back",
                    tint = TextOnSurface,
                    modifier = Modifier.size(20.dp)
                )
            }

            Text(
                text = "Delivery location",
                style = MaterialTheme.typography.titleMedium.copy(
                    fontWeight = FontWeight.Bold,
                    fontSize = 17.sp
                ),
                color = TextOnSurface,
                modifier = Modifier
                    .weight(1f)
                    .padding(end = 40.dp),
                textAlign = androidx.compose.ui.text.style.TextAlign.Center
            )
        }

        // 2. Map Section (Top Half Vector Terrain & Streets)
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .weight(1f)
                .background(Color(0xFFDBE8DE)),
            contentAlignment = Alignment.Center
        ) {
            // Road Network & Terrain Shapes Canvas
            Canvas(modifier = Modifier.fillMaxSize()) {
                val w = size.width
                val h = size.height

                // Parcel 1
                val path1 = Path().apply {
                    moveTo(0f, 0f)
                    lineTo(w * 0.55f, 0f)
                    lineTo(w * 0.45f, h * 0.4f)
                    lineTo(0f, h * 0.5f)
                    close()
                }
                drawPath(path1, Color(0xFFD7E8DC))

                // Parcel 2
                val path2 = Path().apply {
                    moveTo(w * 0.6f, 0f)
                    lineTo(w, 0f)
                    lineTo(w, h * 0.45f)
                    lineTo(w * 0.65f, h * 0.3f)
                    close()
                }
                drawPath(path2, Color(0xFFCFE0D3))

                // Parcel 3
                val path3 = Path().apply {
                    moveTo(0f, h * 0.55f)
                    lineTo(w * 0.45f, h * 0.5f)
                    lineTo(w * 0.35f, h)
                    lineTo(0f, h)
                    close()
                }
                drawPath(path3, Color(0xFFD8E8DC))

                // Road 1: Diagonal slant downwards
                drawLine(
                    color = Color.White,
                    start = Offset(-20f, h * 0.7f),
                    end = Offset(w + 20f, h * 0.42f),
                    strokeWidth = 32f,
                    cap = StrokeCap.Round
                )

                // Road 2: Diagonal slant upwards
                drawLine(
                    color = Color.White,
                    start = Offset(-20f, h * 0.28f),
                    end = Offset(w + 20f, h * 0.56f),
                    strokeWidth = 36f,
                    cap = StrokeCap.Round
                )

                // Road 3: North-South artery
                drawLine(
                    color = Color.White,
                    start = Offset(w * 0.58f, -20f),
                    end = Offset(w * 0.8f, h + 20f),
                    strokeWidth = 34f,
                    cap = StrokeCap.Round
                )
            }

            // Shop Pin 1 (Top-Left)
            Box(
                modifier = Modifier
                    .align(Alignment.TopStart)
                    .padding(start = 48.dp, top = 48.dp)
                    .shadow(8.dp, RoundedCornerShape(16.dp))
                    .clip(RoundedCornerShape(16.dp))
                    .background(Color.White)
                    .padding(10.dp)
            ) {
                Icon(
                    imageVector = Icons.Default.ShoppingCart,
                    contentDescription = "Shop",
                    tint = EmeraldPrimary,
                    modifier = Modifier.size(20.dp)
                )
            }

            // Shop Pin 2 (Middle-Right)
            Box(
                modifier = Modifier
                    .align(Alignment.CenterEnd)
                    .padding(end = 40.dp, bottom = 40.dp)
                    .shadow(8.dp, RoundedCornerShape(16.dp))
                    .clip(RoundedCornerShape(16.dp))
                    .background(Color.White)
                    .padding(10.dp)
            ) {
                Icon(
                    imageVector = Icons.Default.ShoppingCart,
                    contentDescription = "Shop",
                    tint = EmeraldPrimary,
                    modifier = Modifier.size(20.dp)
                )
            }

            // User Center Pin & "You are here" Pill
            Column(
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Box(
                    modifier = Modifier
                        .size(54.dp)
                        .shadow(12.dp, CircleShape)
                        .clip(CircleShape)
                        .background(EmeraldPrimary)
                        .border(2.dp, Color.White.copy(alpha = 0.85f), CircleShape),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = Icons.Default.LocationOn,
                        contentDescription = "My Location",
                        tint = Color.White,
                        modifier = Modifier.size(28.dp)
                    )
                }

                Spacer(modifier = Modifier.height(8.dp))

                Box(
                    modifier = Modifier
                        .shadow(6.dp, CircleShape)
                        .clip(CircleShape)
                        .background(Color.White)
                        .border(1.dp, BorderOutline, CircleShape)
                        .padding(horizontal = 14.dp, vertical = 5.dp)
                ) {
                    Text(
                        text = "You are here",
                        style = MaterialTheme.typography.labelSmall.copy(
                            fontWeight = FontWeight.Bold,
                            fontSize = 11.sp
                        ),
                        color = TextOnSurface
                    )
                }
            }
        }

        // 3. Bottom Sheet: "Where should we deliver?"
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .shadow(24.dp, RoundedCornerShape(topStart = 36.dp, topEnd = 36.dp)),
            shape = RoundedCornerShape(topStart = 36.dp, topEnd = 36.dp),
            color = AppSurface
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 24.dp, vertical = 14.dp)
                    .navigationBarsPadding(),
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                // Drag handle pill
                Box(
                    modifier = Modifier
                        .align(Alignment.CenterHorizontally)
                        .width(44.dp)
                        .height(5.dp)
                        .clip(CircleShape)
                        .background(Color(0xFFCBD5E1))
                )

                // Header titles
                Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    Text(
                        text = "SET DELIVERY LOCATION",
                        style = MaterialTheme.typography.labelSmall.copy(
                            fontWeight = FontWeight.ExtraBold,
                            letterSpacing = 1.sp
                        ),
                        color = EmeraldPrimary
                    )
                    Text(
                        text = "Where should we deliver?",
                        style = MaterialTheme.typography.headlineSmall.copy(
                            fontWeight = FontWeight.Black
                        ),
                        color = TextOnSurface
                    )
                    Text(
                        text = "We'll show shops and products available near you.",
                        style = MaterialTheme.typography.bodySmall,
                        color = TextSecondary
                    )
                }

                // 1. "Use current location" button card
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(18.dp))
                        .border(1.dp, BorderOutline, RoundedCornerShape(18.dp))
                        .background(Color.White)
                        .clickable {
                            selectedLocation = currentAddress
                        }
                        .padding(14.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        modifier = Modifier
                            .size(44.dp)
                            .clip(RoundedCornerShape(14.dp))
                            .background(EmeraldContainer),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = Icons.Default.LocationOn,
                            contentDescription = null,
                            tint = EmeraldPrimary,
                            modifier = Modifier.size(22.dp)
                        )
                    }

                    Spacer(modifier = Modifier.width(14.dp))

                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Use current location",
                            style = MaterialTheme.typography.bodyMedium.copy(
                                fontWeight = FontWeight.Bold
                            ),
                            color = TextOnSurface
                        )
                        Text(
                            text = selectedLocation,
                            style = MaterialTheme.typography.bodySmall,
                            color = TextSecondary,
                            maxLines = 1
                        )
                    }

                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.KeyboardArrowRight,
                        contentDescription = null,
                        tint = TextSecondary,
                        modifier = Modifier.size(20.dp)
                    )
                }

                // "or" Divider
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    HorizontalDivider(modifier = Modifier.weight(1f), color = BorderOutline)
                    Text(
                        text = "or",
                        style = MaterialTheme.typography.bodySmall,
                        color = TextSecondary,
                        modifier = Modifier.padding(horizontal = 12.dp)
                    )
                    HorizontalDivider(modifier = Modifier.weight(1f), color = BorderOutline)
                }

                // Search Input Field
                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = {
                        searchQuery = it
                        selectedLocation = it
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(54.dp),
                    placeholder = {
                        Text(
                            text = "Search area, street or landmark",
                            style = MaterialTheme.typography.bodySmall,
                            color = TextSecondary
                        )
                    },
                    leadingIcon = {
                        Icon(
                            imageVector = Icons.Default.Search,
                            contentDescription = "Search",
                            tint = TextSecondary,
                            modifier = Modifier.size(20.dp)
                        )
                    },
                    shape = RoundedCornerShape(16.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedBorderColor = EmeraldPrimary,
                        unfocusedBorderColor = BorderOutline,
                        focusedContainerColor = Color.White,
                        unfocusedContainerColor = Color.White
                    ),
                    singleLine = true
                )

                // Confirm Action Button
                PrimaryButton(
                    text = "Confirm this location",
                    onClick = {
                        val finalAddr = searchQuery.trim().ifEmpty { selectedLocation }
                        onConfirmLocation(finalAddr)
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(52.dp)
                )
            }
        }
    }
}
