package expo.modules.omnifocusdnd

import android.app.NotificationManager
import android.content.Context
import android.content.Intent
import android.os.Build
import android.provider.Settings
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class OmniFocusDndModule : Module() {
  private fun manager(): NotificationManager? =
    appContext.reactContext?.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager

  private fun preferences() = appContext.reactContext?.getSharedPreferences("omni_focus_dnd", Context.MODE_PRIVATE)

  override fun definition() = ModuleDefinition {
    Name("OmniFocusDnd")

    AsyncFunction("isAvailableAsync") {
      Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && manager() != null
    }

    AsyncFunction("hasPolicyAccessAsync") {
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) false else manager()?.isNotificationPolicyAccessGranted == true
    }

    AsyncFunction("requestPolicyAccessAsync") {
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) return@AsyncFunction false
      val context = appContext.reactContext ?: return@AsyncFunction false
      context.startActivity(Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
      true
    }

    AsyncFunction("setFocusDndAsync") { enabled: Boolean ->
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) return@AsyncFunction false
      val notificationManager = manager() ?: return@AsyncFunction false
      if (!notificationManager.isNotificationPolicyAccessGranted) return@AsyncFunction false
      val preferences = preferences() ?: return@AsyncFunction false
      if (enabled) {
        if (!preferences.getBoolean("focus_active", false)) {
          preferences.edit().putInt("previous_filter", notificationManager.currentInterruptionFilter).putBoolean("focus_active", true).apply()
        }
        notificationManager.setInterruptionFilter(NotificationManager.INTERRUPTION_FILTER_PRIORITY)
      } else if (preferences.getBoolean("focus_active", false)) {
        notificationManager.setInterruptionFilter(preferences.getInt("previous_filter", NotificationManager.INTERRUPTION_FILTER_ALL))
        preferences.edit().remove("previous_filter").putBoolean("focus_active", false).apply()
      }
      true
    }
  }
}
