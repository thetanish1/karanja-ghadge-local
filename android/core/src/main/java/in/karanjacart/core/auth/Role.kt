package in.karanjacart.core.auth

enum class Role(val code: String) {
    CUSTOMER("customer"),
    SHOPKEEPER("shopkeeper"),
    RIDER("rider"),
    ADMIN("admin");

    companion object {
        fun fromCode(code: String?): Role {
            return entries.firstOrNull { it.code.equals(code, ignoreCase = true) } ?: CUSTOMER
        }
    }
}
