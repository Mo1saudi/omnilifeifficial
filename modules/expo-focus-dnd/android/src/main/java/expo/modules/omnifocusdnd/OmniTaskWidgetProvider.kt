package expo.modules.omnifocusdnd

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import org.json.JSONArray

/** A compact, privacy-preserving home-screen view of the user's selected open tasks. */
class OmniTaskWidgetProvider : AppWidgetProvider() {
  companion object {
    private const val PREFS = "omni_task_widget"
    private const val TASKS_KEY = "open_tasks"
    private const val ACTION_ADD = "omni.widget.ADD_TASK"
    private const val ACTION_OPEN = "omni.widget.OPEN_TASKS"

    fun updateTasks(context: Context, tasksJson: String) {
      context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        .edit()
        .putString(TASKS_KEY, tasksJson)
        .apply()
      refreshAll(context)
    }

    fun refreshAll(context: Context) {
      val manager = AppWidgetManager.getInstance(context)
      val ids = manager.getAppWidgetIds(ComponentName(context, OmniTaskWidgetProvider::class.java))
      if (ids.isNotEmpty()) updateWidgets(context, manager, ids)
    }

    private fun updateWidgets(context: Context, manager: AppWidgetManager, ids: IntArray) {
      val raw = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(TASKS_KEY, "[]") ?: "[]"
      val tasks = runCatching { JSONArray(raw) }.getOrDefault(JSONArray())
      ids.forEach { id ->
        val views = RemoteViews(context.packageName, R.layout.omni_task_widget)
        val count = minOf(tasks.length(), 3)
        views.setTextViewText(R.id.widget_subtitle, if (count == 0) "لا توجد مهام مفتوحة" else "مهامك المختارة اليوم")
        bindTask(views, R.id.widget_task_one, tasks, 0)
        bindTask(views, R.id.widget_task_two, tasks, 1)
        bindTask(views, R.id.widget_task_three, tasks, 2)
        views.setOnClickPendingIntent(R.id.widget_add, openAppIntent(context, ACTION_ADD, 7101))
        views.setOnClickPendingIntent(R.id.widget_root, openAppIntent(context, ACTION_OPEN, 7102))
        views.setOnClickPendingIntent(R.id.widget_task_one, openAppIntent(context, ACTION_OPEN, 7103))
        views.setOnClickPendingIntent(R.id.widget_task_two, openAppIntent(context, ACTION_OPEN, 7104))
        views.setOnClickPendingIntent(R.id.widget_task_three, openAppIntent(context, ACTION_OPEN, 7105))
        manager.updateAppWidget(id, views)
      }
    }

    private fun bindTask(views: RemoteViews, viewId: Int, tasks: JSONArray, index: Int) {
      val title = if (index < tasks.length()) tasks.optJSONObject(index)?.optString("title")?.trim().orEmpty() else ""
      views.setTextViewText(viewId, if (title.isNotEmpty()) "• $title" else "")
    }

    private fun openAppIntent(context: Context, action: String, requestCode: Int): PendingIntent {
      val launch = context.packageManager.getLaunchIntentForPackage(context.packageName)
        ?: Intent(Intent.ACTION_MAIN).setPackage(context.packageName)
      launch.putExtra("omniWidgetAction", action)
      launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
      return PendingIntent.getActivity(context, requestCode, launch, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
    }
  }

  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
    updateWidgets(context, manager, ids)
  }
}
