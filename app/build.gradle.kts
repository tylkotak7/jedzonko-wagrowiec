plugins { id("com.android.application") }
android {
    namespace = "pl.jedzonko"
    compileSdk = 35
    defaultConfig {
        applicationId = "pl.jedzonko.wagrowiec"
        minSdk = 24
        targetSdk = 35
        versionCode = (System.getenv("GITHUB_RUN_NUMBER") ?: "1").toInt()
        versionName = "1." + (System.getenv("GITHUB_RUN_NUMBER") ?: "0")
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
