package expo.modules.omnifocusdnd

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat

class PomodoroForegroundService : Service() {
  companion object {
    private const val CHANNEL_ID = "omni_pomodoro_timer"
    private const val NOTIFICATION_ID = 42821
    private const val PREFS = "omni_pomodoro_runtime"
    private const val ACTION_START = "expo.modules.omnifocusdnd.POMODORO_START"
    private const val ACTION_STOP = "expo.modules.omnifocusdnd.POMODORO_STOP"
    private const val EXTRA_TITLE = "title"
    private const val EXTRA_SUBTITLE = "subtitle"
    private const val EXTRA_END_AT = "endAt"
    private const val EXTRA_ROUTE = "route"

    fun start(context: Context, title: String, subtitle: String, endAt: Long, route: String): Boolean {
      if (endAt <= System.currentTimeMillis()) return false
      val intent = Intent(context, PomodoroForegroundService::class.java).apply {
        action = ACTION_START
        putExtra(EXTRA_TITLE, title)
        putExtra(EXTRA_SUBTITLE, subtitle)
        putExtra(EXTRA_END_AT, endAt)
        putExtra(EXTRA_ROUTE, route)
      }
      ContextCompat.startForegroundService(context, intent)
      return true
    }

    fun stop(context: Context) {
      context.startService(Intent(context, PomodoroForegroundService::class.java).apply { action = ACTION_STOP })
    }

    fun restoreIfActive(context: Context) {
      val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
      val endAt = prefs.getLong(EXTRA_END_AT, 0L)
      if (endAt <= System.currentTimeMillis()) {
        prefs.edit().clear().apply()
        return
      }
      start(context, prefs.getString(EXTRA_TITLE, "OMNI LIFE") ?: "OMNI LIFE", prefs.getString(EXTRA_SUBTITLE, "Pomodoro") ?: "Pomodoro", endAt, prefs.getString(EXTRA_ROUTE, "") ?: "")
    }
  }

  private val handler = Handler(Looper.getMainLooper())
  private var finishRunnable: Runnable? = null

  override fun onBind(intent: Intent?): IBinder? = null

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    when (intent?.action) {
      ACTION_STOP -> stopTimer()
      ACTION_START -> {
        val endAt = intent.getLongExtra(EXTRA_END_AT, 0L)
        if (endAt > System.currentTimeMillis()) {
          startTimer(
            intent.getStringExtra(EXTRA_TITLE) ?: "OMNI LIFE",
            intent.getStringExtra(EXTRA_SUBTITLE) ?: "Pomodoro",
            endAt,
            intent.getStringExtra(EXTRA_ROUTE) ?: "",
          )
        } else stopTimer()
      }
      else -> restoreIfActive(this)
    }
    return START_STICKY
  }

  private fun restoreIfActive(context: Context) {
    val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
    val endAt = prefs.getLong(EXTRA_END_AT, 0L)
    if (endAt > System.currentTimeMillis()) {
      startTimer(prefs.getString(EXTRA_TITLE, "OMNI LIFE") ?: "OMNI LIFE", prefs.getString(EXTRA_SUBTITLE, "Pomodoro") ?: "Pomodoro", endAt, prefs.getString(EXTRA_ROUTE, "") ?: "")
    } else prefs.edit().clear().apply()
  }

  private fun startTimer(title: String, subtitle: String, endAt: Long, route: String) {
    val prefs = getSharedPreferences(PREFS, Context.MODE_PRIVATE)
    prefs.edit().putString(EXTRA_TITLE, title).putString(EXTRA_SUBTITLE, subtitle).putLong(EXTRA_END_AT, endAt).putString(EXTRA_ROUTE, route).apply()
    ensureChannel()
    val deepLink = Intent(Intent.ACTION_VIEW, Uri.parse(route.ifBlank { "omnilife://focus" })).apply { setPackage(packageName) }
    val contentIntent = PendingIntent.getActivity(this, 0, deepLink, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
    val notification = NotificationCompat.Builder(this, CHANNEL_ID)
      .setSmallIcon(android.R.drawable.ic_popup_sync)
      .setContentTitle(title)
      .setContentText(subtitle)
      .setContentIntent(contentIntent)
      .setOngoing(true)
      .setOnlyAlertOnce(true)
      .setShowWhen(true)
      .setWhen(endAt)
      .setUsesChronometer(true)
      .setChronometerCountDown(true)
      .setCategory(NotificationCompat.CATEGORY_PROGRESS)
      .build()
    startForeground(NOTIFICATION_ID, notification)
    finishRunnable?.let(handler::removeCallbacks)
    finishRunnable = Runnable { stopTimer() }
    handler.postDelayed(finishRunnable!!, (endAt - System.currentTimeMillis()).coerceAtLeast(0L))
  }

  private fun ensureChannel() {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
    val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
    manager.createNotificationChannel(NotificationChannel(CHANNEL_ID, "Pomodoro timer", NotificationManager.IMPORTANCE_LOW).apply {
      setShowBadge(false)
      setSound(null, null)
    })
  }

  private fun stopTimer() {
    finishRunnable?.let(handler::removeCallbacks)
    finishRunnable = null
    getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().clear().apply()
    stopForeground(true)
    stopSelf()
  }
}
