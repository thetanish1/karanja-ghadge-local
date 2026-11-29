package in.karanjacart.app.navigation

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import in.karanjacart.core.auth.Role
import in.karanjacart.core.theme.EmeraldContainer
import in.karanjacart.core.theme.EmeraldPrimary
import in.karanjacart.core.theme.TextOnSurface
import in.karanjacart.core.theme.TextSecondary
import in.karanjacart.customer.ui.location.DeliveryLocationScreen

data class NavItem(val id: String, val label: String, val icon: ImageVector)

@Composable
fun RoleRouter() {
    // Current active role (defaults to Customer; switched dynamically via Account/Settings)
    var activeRole by remember { mutableStateOf(Role.CUSTOMER) }
    var currentTab by remember { mutableStateOf("home") }
    var showLocationScreen by remember { mutableStateOf(false) }
    var deliveryAddress by remember { mutableStateOf("Civil Lines, Karanja Lad") }

    if (showLocationScreen) {
        DeliveryLocationScreen(
            currentAddress = deliveryAddress,
            onBackClick = { showLocationScreen = false },
            onConfirmLocation = { newAddr ->
                deliveryAddress = newAddr
                showLocationScreen = false
            }
        )
        return
    }

    val navItems = when (activeRole) {
        Role.CUSTOMER -> listOf(
            NavItem("home", "Home", Icons.Default.Home),
            NavItem("shops", "Shops", Icons.Default.Store),
            NavItem("search", "Search", Icons.Default.Search),
            NavItem("orders", "Orders", Icons.Default.Receipt),
            NavItem("account", "Account", Icons.Default.AccountCircle)
        )
        Role.SHOPKEEPER -> listOf(
            NavItem("dashboard", "Dashboard", Icons.Default.Dashboard),
            NavItem("products", "Products", Icons.Default.ShoppingBag),
            NavItem("orders", "Orders", Icons.Default.ListAlt),
            NavItem("sales", "Sales", Icons.Default.Receipt)
        )
        Role.RIDER -> listOf(
            NavItem("tasks", "Tasks", Icons.Default.DirectionsBike),
            NavItem("trips", "Trips", Icons.Default.ListAlt),
            NavItem("earnings", "Earnings", Icons.Default.Receipt),
            NavItem("profile", "Profile", Icons.Default.AccountCircle)
        )
        Role.ADMIN -> listOf(
            NavItem("overview", "Overview", Icons.Default.Dashboard),
            NavItem("approvals", "Approvals", Icons.Default.Store),
            NavItem("orders", "Orders", Icons.Default.ListAlt),
            NavItem("settings", "Settings", Icons.Default.Settings)
        )
    }

    Scaffold(
        topBar = {
            if (activeRole == Role.CUSTOMER) {
                Surface(
                    color = MaterialTheme.colorScheme.surface,
                    shadowElevation = 2.dp
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .statusBarsPadding()
                            .padding(horizontal = 16.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier
                                .clip(RoundedCornerShape(12.dp))
                                .clickable { showLocationScreen = true }
                                .padding(4.dp)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(36.dp)
                                    .clip(RoundedCornerShape(10.dp))
                                    .padding(end = 4.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(
                                    imageVector = Icons.Default.LocationOn,
                                    contentDescription = null,
                                    tint = EmeraldPrimary,
                                    modifier = Modifier.size(24.dp)
                                )
                            }
                            Column {
                                Text(
                                    text = "Deliver to",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = TextSecondary
                                )
                                Text(
                                    text = deliveryAddress,
                                    style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.Bold),
                                    color = TextOnSurface,
                                    maxLines = 1
                                )
                            }
                        }

                        // Role quick switcher button for dev/testing
                        TextButton(
                            onClick = {
                                activeRole = when (activeRole) {
                                    Role.CUSTOMER -> Role.SHOPKEEPER
                                    Role.SHOPKEEPER -> Role.RIDER
                                    Role.RIDER -> Role.ADMIN
                                    Role.ADMIN -> Role.CUSTOMER
                                }
                            }
                        ) {
                            Text(
                                text = "Role: ${activeRole.name.take(4)}",
                                style = MaterialTheme.typography.labelSmall,
                                color = EmeraldPrimary
                            )
                        }
                    }
                }
            }
        },
        bottomBar = {
            NavigationBar(
                containerColor = MaterialTheme.colorScheme.surface,
                contentColor = MaterialTheme.colorScheme.onSurface
            ) {
                navItems.forEach { item ->
                    val isSelected = currentTab == item.id
                    NavigationBarItem(
                        selected = isSelected,
                        onClick = { currentTab = item.id },
                        icon = { Icon(imageVector = item.icon, contentDescription = item.label) },
                        label = { Text(item.label, style = MaterialTheme.typography.labelSmall) },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = EmeraldPrimary,
                            selectedTextColor = EmeraldPrimary,
                            indicatorColor = MaterialTheme.colorScheme.primaryContainer
                        )
                    )
                }
            }
        }
    ) { paddingValues ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(paddingValues),
            contentAlignment = Alignment.Center
        ) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Text(
                    text = "${activeRole.name} Mode • Tab: ${currentTab.uppercase()}",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold
                )

                if (activeRole == Role.CUSTOMER) {
                    Button(
                        onClick = { showLocationScreen = true },
                        colors = ButtonDefaults.buttonColors(containerColor = EmeraldPrimary)
                    ) {
                        Icon(Icons.Default.LocationOn, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(modifier = Modifier.width(8.dp))
                        Text("Open Delivery Location Screen")
                    }
                }
            }
        }
    }
}
