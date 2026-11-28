package in.karanjacart.core.network

import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.DELETE
import retrofit2.http.GET
import retrofit2.http.Header
import retrofit2.http.PATCH
import retrofit2.http.POST
import retrofit2.http.PUT
import retrofit2.http.Path
import retrofit2.http.Query

// Standard API response envelope (Guide Page 6)
data class ApiResponse<T>(
    val data: T? = null,
    val error: ApiError? = null
)

data class ApiError(
    val code: String,
    val message: String,
    val field: String? = null
)

// DTOs for Auth
data class OtpRequestDto(val phone: String)
data class OtpVerifyDto(val phone: String, val code: String)
data class AuthTokensDto(
    val accessToken: String,
    val refreshToken: String,
    val userId: String,
    val activeRole: String,
    val roles: List<String>
)
data class SwitchRoleDto(val targetRole: String)

/**
 * AapnaCart REST API Endpoints (Guide Pages 7-8).
 */
interface AapnaCartApi {

    // ── AUTH ──
    @POST("v1/auth/otp/request")
    suspend fun requestOtp(@Body req: OtpRequestDto): Response<ApiResponse<Map<String, Any>>>

    @POST("v1/auth/otp/verify")
    suspend fun verifyOtp(@Body req: OtpVerifyDto): Response<ApiResponse<AuthTokensDto>>

    @POST("v1/auth/refresh")
    suspend fun refreshToken(@Body req: Map<String, String>): Response<ApiResponse<AuthTokensDto>>

    @POST("v1/auth/logout")
    suspend fun logout(): Response<ApiResponse<Map<String, String>>>

    @POST("v1/auth/switch-role")
    suspend fun switchRole(@Body req: SwitchRoleDto): Response<ApiResponse<AuthTokensDto>>

    // ── CUSTOMER PROFILE & DPDP ──
    @GET("v1/me")
    suspend fun getProfile(): Response<ApiResponse<Map<String, Any>>>

    @PATCH("v1/me")
    suspend fun updateProfile(@Body req: Map<String, Any>): Response<ApiResponse<Map<String, Any>>>

    @GET("v1/me/export")
    suspend fun exportData(): Response<ApiResponse<Map<String, Any>>>

    @POST("v1/me/erase")
    suspend fun eraseAccount(): Response<ApiResponse<Map<String, String>>>

    // ── CUSTOMER SHOPS & PRODUCTS ──
    @GET("v1/shops")
    suspend fun getShops(
        @Query("lat") lat: Double?,
        @Query("lng") lng: Double?,
        @Query("category") category: String?,
        @Query("q") query: String?
    ): Response<ApiResponse<List<Map<String, Any>>>>

    @GET("v1/shops/{id}")
    suspend fun getShopDetail(@Path("id") shopId: String): Response<ApiResponse<Map<String, Any>>>

    @GET("v1/shops/{id}/products")
    suspend fun getShopProducts(@Path("id") shopId: String): Response<ApiResponse<List<Map<String, Any>>>>

    // ── CART (SINGLE-SHOP ENFORCED) ──
    @GET("v1/cart")
    suspend fun getCart(): Response<ApiResponse<Map<String, Any>>>

    @PUT("v1/cart/items")
    suspend fun updateCartItem(
        @Body req: Map<String, Any>,
        @Query("replace") replaceShop: Boolean = false
    ): Response<ApiResponse<Map<String, Any>>>

    @DELETE("v1/cart")
    suspend fun clearCart(): Response<ApiResponse<Map<String, String>>>

    // ── ORDERS & CHECKOUT ──
    @POST("v1/orders/quote")
    suspend fun getOrderQuote(@Body req: Map<String, Any>): Response<ApiResponse<Map<String, Any>>>

    @POST("v1/orders")
    suspend fun placeOrder(
        @Header("Idempotency-Key") idempotencyKey: String,
        @Body req: Map<String, Any>
    ): Response<ApiResponse<Map<String, Any>>>

    @GET("v1/orders/{id}")
    suspend fun getOrderStatus(@Path("id") orderId: String): Response<ApiResponse<Map<String, Any>>>

    // ── SHOPKEEPER ──
    @PATCH("v1/shop/status")
    suspend fun toggleShopStatus(@Body req: Map<String, Any>): Response<ApiResponse<Map<String, Any>>>

    @GET("v1/shop/orders")
    suspend fun getShopOrders(@Query("status") status: String?): Response<ApiResponse<List<Map<String, Any>>>>

    @POST("v1/shop/orders/{id}/accept")
    suspend fun acceptOrder(
        @Path("id") orderId: String,
        @Body req: Map<String, Any>
    ): Response<ApiResponse<Map<String, Any>>>

    @POST("v1/shop/orders/{id}/ready")
    suspend fun markOrderReady(@Path("id") orderId: String): Response<ApiResponse<Map<String, Any>>>

    // ── RIDER ──
    @PATCH("v1/rider/status")
    suspend fun toggleRiderStatus(@Body req: Map<String, Any>): Response<ApiResponse<Map<String, Any>>>

    @POST("v1/rider/location")
    suspend fun sendRiderLocation(@Body req: Map<String, Any>): Response<ApiResponse<Map<String, Any>>>

    @POST("v1/rider/deliveries/{id}/complete")
    suspend fun completeDelivery(
        @Path("id") deliveryId: String,
        @Body req: Map<String, Any> // contains 4-digit PIN
    ): Response<ApiResponse<Map<String, Any>>>

    // ── ADMIN ──
    @GET("v1/admin/overview")
    suspend fun getAdminOverview(): Response<ApiResponse<Map<String, Any>>>
}
