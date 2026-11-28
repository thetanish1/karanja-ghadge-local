package in.karanjacart.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import dagger.hilt.android.AndroidEntryPoint
import in.karanjacart.app.navigation.RoleRouter
import in.karanjacart.core.theme.AapnaCartTheme

@AndroidEntryPoint
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            AapnaCartTheme {
                RoleRouter()
            }
        }
    }
}
