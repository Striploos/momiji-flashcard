package com.nojiflow.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.widget.RemoteViews;

import org.json.JSONObject;

public class NojiFlowStreakWidgetProvider extends AppWidgetProvider {

    public static void refreshAllWidgets(Context context) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(context);
        ComponentName cn = new ComponentName(context, NojiFlowStreakWidgetProvider.class);
        int[] ids = mgr.getAppWidgetIds(cn);
        if (ids != null && ids.length > 0) {
            for (int id : ids) {
                updateAppWidget(context, mgr, id);
            }
        }
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId);
        }
    }

    public static void updateAppWidget(Context context, AppWidgetManager mgr, int appWidgetId) {
        SharedPreferences prefs = context.getSharedPreferences(NojiFlowWidgetProvider.PREFS_NAME, Context.MODE_PRIVATE);
        String jsonStr = prefs.getString(NojiFlowWidgetProvider.KEY_SNAPSHOT, null);

        int streak = 0;
        int reviewedToday = 0;
        int dailyGoal = 1;
        boolean litToday = false;
        String labelStreak = "Ma série";
        String labelToday = "aujourd’hui";

        try {
            if (jsonStr != null && !jsonStr.isEmpty()) {
                JSONObject snap = new JSONObject(jsonStr);
                streak = Math.max(0, snap.optInt("streak", 0));
                reviewedToday = Math.max(0, snap.optInt("reviewedToday", 0));
                dailyGoal = Math.max(1, snap.optInt("dailyGoal", 1));
                litToday = snap.optBoolean("litToday", false);
                JSONObject labels = snap.optJSONObject("labels");
                if (labels != null) {
                    labelStreak = labels.optString("streak", labelStreak);
                    labelToday = labels.optString("today", labelToday);
                }
            }
        } catch (Exception ignored) {}

        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_nojiflow_streak);
        views.setTextViewText(R.id.streak_widget_label, labelStreak);
        views.setTextViewText(R.id.streak_widget_count, String.valueOf(streak));
        views.setTextViewText(R.id.streak_widget_unit, streak > 1 ? "jours de flamme" : "jour de flamme");
        views.setTextViewText(R.id.streak_widget_today, reviewedToday + "/" + dailyGoal + " " + labelToday);
        views.setInt(R.id.streak_flame_badge, "setBackgroundResource",
                litToday ? R.drawable.widget_flame_lit : R.drawable.widget_flame_off);
        views.setTextViewText(R.id.streak_flame_emoji, "🔥");
        views.setImageViewResource(R.id.streak_mascot, litToday ? R.drawable.momiji_fier : R.drawable.momiji_encourage);

        int piFlags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M ? PendingIntent.FLAG_IMMUTABLE : 0);
        Intent launch = new Intent(context, MainActivity.class);
        launch.setAction(Intent.ACTION_VIEW);
        launch.setData(Uri.parse("com.nojiflow.app://streak"));
        launch.putExtra(NojiFlowWidgetProvider.EXTRA_LAUNCH_MODE, "streak");
        launch.putExtra(NojiFlowWidgetProvider.EXTRA_LAUNCH_DECK_ID, "");
        launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pi = PendingIntent.getActivity(context, appWidgetId * 10 + 9, launch, piFlags);
        views.setOnClickPendingIntent(R.id.streak_widget_root, pi);

        mgr.updateAppWidget(appWidgetId, views);
    }
}
