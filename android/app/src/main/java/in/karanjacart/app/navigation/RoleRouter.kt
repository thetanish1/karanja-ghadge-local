package in.karanjacart.app.navigation

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccountCircle
import androidx.compose.material.icons.filled.Dashboard
import androidx.compose.material.icons.filled.DirectionsBike
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.ListAlt
import androidx.compose.material.icons.filled.Receipt
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.ShoppingBag
import androidx.compose.material.icons.filled.Store
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import in.karanjacart.core.auth.Role
import in.karanjacart.core.theme.EmeraldPrimary

data class NavItem(val id: String, val label: String, val icon: ImageVector)

@Composable
fun RoleRouter() {
    // Current active role (defaults to Customer; switched dynamically via Account/Settings)
    var activeRole by remember { mutableStateOf(Role.CUSTOMER) }
    var currentTab by remember { mutableStateOf("home") }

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
            // Role Header & Screen Placeholder
            Text(
                text = "${activeRole.name} Mode • Tab: ${currentTab.uppercase()}",
                style = MaterialTheme.typography.titleMedium
            )
        }
    }
}
