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

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;

public class NojiFlowWidgetProvider extends AppWidgetProvider {
    public static final String PREFS_NAME = "nojiflow_widget_prefs";
    public static final String KEY_SNAPSHOT = "snapshot_json";
    public static final String ACTION_FLIP = "com.nojiflow.app.WIDGET_FLIP";
    public static final String ACTION_NEXT = "com.nojiflow.app.WIDGET_NEXT";
    public static final String ACTION_REFRESH = "com.nojiflow.app.WIDGET_REFRESH";
    public static final String EXTRA_WIDGET_ID = "nf_widget_id";
    public static final String EXTRA_LAUNCH_MODE = "nf_widget_mode";
    public static final String EXTRA_LAUNCH_DECK_ID = "nf_widget_deck_id";

    public static void refreshAllWidgets(Context context) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(context);
        ComponentName cn = new ComponentName(context, NojiFlowWidgetProvider.class);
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

    @Override
    public void onDeleted(Context context, int[] appWidgetIds) {
        SharedPreferences.Editor ed = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).edit();
        for (int id : appWidgetIds) {
            ed.remove("mode_" + id);
            ed.remove("deck_" + id);
            ed.remove("active_deck_" + id);
            ed.remove("card_idx_" + id);
            ed.remove("flipped_" + id);
        }
        ed.apply();
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if (intent == null || intent.getAction() == null) return;
        String action = intent.getAction();
        AppWidgetManager mgr = AppWidgetManager.getInstance(context);

        if (ACTION_REFRESH.equals(action)) {
            refreshAllWidgets(context);
            return;
        }

        int widgetId = intent.getIntExtra(EXTRA_WIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID);
        if (widgetId == AppWidgetManager.INVALID_APPWIDGET_ID) return;

        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        if (ACTION_FLIP.equals(action)) {
            boolean cur = prefs.getBoolean("flipped_" + widgetId, false);
            prefs.edit().putBoolean("flipped_" + widgetId, !cur).apply();
            updateAppWidget(context, mgr, widgetId);
        } else if (ACTION_NEXT.equals(action)) {
            String mode = prefs.getString("mode_" + widgetId, "random");
            int idx = prefs.getInt("card_idx_" + widgetId, 0) + 1;
            SharedPreferences.Editor ed = prefs.edit();
            ed.putBoolean("flipped_" + widgetId, false);
            if ("random".equals(mode)) {
                ed.remove("active_deck_" + widgetId);
                ed.putInt("card_idx_" + widgetId, new Random().nextInt(1000));
            } else {
                ed.putInt("card_idx_" + widgetId, idx);
            }
            ed.apply();
            updateAppWidget(context, mgr, widgetId);
        }
    }

    public static void updateAppWidget(Context context, AppWidgetManager mgr, int appWidgetId) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        String jsonStr = prefs.getString(KEY_SNAPSHOT, null);
        String mode = prefs.getString("mode_" + appWidgetId, "random");
        String configuredDeckId = prefs.getString("deck_" + appWidgetId, "");
        String activeDeckId = prefs.getString("active_deck_" + appWidgetId, "");
        int cardIdx = prefs.getInt("card_idx_" + appWidgetId, 0);
        boolean flipped = prefs.getBoolean("flipped_" + appWidgetId, false);

        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_nojiflow);

        String labelRandom = "Paquet aléatoire";
        String labelStudy = "Réviser";
        String labelReveal = "Réponse";
        String labelQuestion = "Question";
        String labelNext = "Suivante";
        String labelEmpty = "Ouvrez Momiji FlashCard pour synchroniser vos cartes.";
        String labelDueSuffix = "à réviser";

        JSONObject chosenDeck = null;
        try {
            if (jsonStr != null && !jsonStr.isEmpty()) {
                JSONObject snap = new JSONObject(jsonStr);
                JSONObject labels = snap.optJSONObject("labels");
                if (labels != null) {
                    labelRandom = labels.optString("randomDeck", labelRandom);
                    labelStudy = labels.optString("study", labelStudy);
                    labelReveal = labels.optString("reveal", labelReveal);
                    labelQuestion = labels.optString("question", labelQuestion);
                    labelNext = labels.optString("next", labelNext);
                    labelDueSuffix = labels.optString("dueSuffix", labelDueSuffix);
                }

                JSONArray decks = snap.optJSONArray("decks");
                if (decks != null && decks.length() > 0) {
                    List<JSONObject> nonEmpty = new ArrayList<>();
                    List<JSONObject> dueDecks = new ArrayList<>();
                    for (int i = 0; i < decks.length(); i++) {
                        JSONObject d = decks.optJSONObject(i);
                        if (d == null) continue;
                        JSONArray cards = d.optJSONArray("cards");
                        if (cards != null && cards.length() > 0) {
                            nonEmpty.add(d);
                            if (d.optInt("dueCount", 0) > 0) dueDecks.add(d);
                        }
                    }

                    if ("specific".equals(mode) && configuredDeckId != null && !configuredDeckId.isEmpty()) {
                        for (JSONObject d : nonEmpty) {
                            if (configuredDeckId.equals(d.optString("id"))) {
                                chosenDeck = d;
                                break;
                            }
                        }
                    } else {
                        if (activeDeckId != null && !activeDeckId.isEmpty()) {
                            for (JSONObject d : nonEmpty) {
                                if (activeDeckId.equals(d.optString("id"))) {
                                    chosenDeck = d;
                                    break;
                                }
                            }
                        }
                        if (chosenDeck == null) {
                            List<JSONObject> pool = !dueDecks.isEmpty() ? dueDecks : nonEmpty;
                            if (!pool.isEmpty()) {
                                chosenDeck = pool.get(new Random().nextInt(pool.size()));
                                prefs.edit().putString("active_deck_" + appWidgetId, chosenDeck.optString("id", "")).apply();
                            }
                        }
                    }
                }
            }
        } catch (Exception ignored) {}

        String launchDeckId = "";
        String launchMode = mode;

        if (chosenDeck != null) {
            launchDeckId = chosenDeck.optString("id", "");
            String deckName = chosenDeck.optString("name", "Momiji FlashCard");
            int dueCount = chosenDeck.optInt("dueCount", 0);
            JSONArray cards = chosenDeck.optJSONArray("cards");
            int totalCards = cards != null ? cards.length() : 0;

            views.setTextViewText(R.id.widget_deck_title, deckName);
            // Momiji encourage tant qu'il reste des cartes, dort une fois tout révisé
            views.setImageViewResource(R.id.widget_mascot, dueCount > 0 ? R.drawable.momiji_encourage : R.drawable.momiji_dodo);
            String badge = dueCount > 0
                    ? dueCount + " " + labelDueSuffix
                    : ("random".equals(mode) ? labelRandom : totalCards + " cartes");
            views.setTextViewText(R.id.widget_badge, badge);

            if (totalCards > 0) {
                JSONObject card = cards.optJSONObject(Math.abs(cardIdx) % totalCards);
                String q = card != null ? card.optString("q", "—") : "—";
                String a = card != null ? card.optString("a", "—") : "—";
                views.setTextViewText(R.id.widget_card_side, flipped ? labelReveal.toUpperCase() : labelQuestion.toUpperCase());
                views.setTextViewText(R.id.widget_card_text, flipped ? a : q);
            } else {
                views.setTextViewText(R.id.widget_card_side, labelQuestion.toUpperCase());
                views.setTextViewText(R.id.widget_card_text, labelEmpty);
            }
        } else {
            views.setTextViewText(R.id.widget_deck_title, "Momiji FlashCard");
            views.setImageViewResource(R.id.widget_mascot, R.drawable.momiji_content);
            views.setTextViewText(R.id.widget_badge, "random".equals(mode) ? labelRandom : labelStudy);
            views.setTextViewText(R.id.widget_card_side, "MOMIJI FLASHCARD");
            views.setTextViewText(R.id.widget_card_text, labelEmpty);
        }

        views.setTextViewText(R.id.widget_btn_flip, flipped ? labelQuestion : labelReveal);
        views.setTextViewText(R.id.widget_btn_next, labelNext);
        views.setTextViewText(R.id.widget_btn_study, labelStudy);

        int piFlags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M ? PendingIntent.FLAG_IMMUTABLE : 0);

        // Flip intent
        Intent flipIntent = new Intent(context, NojiFlowWidgetProvider.class);
        flipIntent.setAction(ACTION_FLIP);
        flipIntent.putExtra(EXTRA_WIDGET_ID, appWidgetId);
        flipIntent.setData(Uri.parse("nojiflow://widget/flip/" + appWidgetId));
        PendingIntent flipPi = PendingIntent.getBroadcast(context, appWidgetId * 10 + 1, flipIntent, piFlags);
        views.setOnClickPendingIntent(R.id.widget_btn_flip, flipPi);
        views.setOnClickPendingIntent(R.id.widget_card_box, flipPi);

        // Next card / random deck intent
        Intent nextIntent = new Intent(context, NojiFlowWidgetProvider.class);
        nextIntent.setAction(ACTION_NEXT);
        nextIntent.putExtra(EXTRA_WIDGET_ID, appWidgetId);
        nextIntent.setData(Uri.parse("nojiflow://widget/next/" + appWidgetId));
        PendingIntent nextPi = PendingIntent.getBroadcast(context, appWidgetId * 10 + 2, nextIntent, piFlags);
        views.setOnClickPendingIntent(R.id.widget_btn_next, nextPi);

        // Study in MainActivity intent
        Intent studyIntent = new Intent(context, MainActivity.class);
        studyIntent.setAction(Intent.ACTION_VIEW);
        String uriStr = !launchDeckId.isEmpty()
                ? "com.nojiflow.app://study?deckId=" + Uri.encode(launchDeckId)
                : "com.nojiflow.app://study?mode=random";
        studyIntent.setData(Uri.parse(uriStr));
        studyIntent.putExtra(EXTRA_LAUNCH_MODE, !launchDeckId.isEmpty() ? "specific" : launchMode);
        studyIntent.putExtra(EXTRA_LAUNCH_DECK_ID, launchDeckId);
        studyIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent studyPi = PendingIntent.getActivity(context, appWidgetId * 10 + 3, studyIntent, piFlags);
        views.setOnClickPendingIntent(R.id.widget_btn_study, studyPi);
        views.setOnClickPendingIntent(R.id.widget_deck_title, studyPi);

        // Reconfigure intent (gear icon)
        Intent cfgIntent = new Intent(context, NojiFlowWidgetConfigActivity.class);
        cfgIntent.putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId);
        cfgIntent.setData(Uri.parse("nojiflow://widget/config/" + appWidgetId));
        PendingIntent cfgPi = PendingIntent.getActivity(context, appWidgetId * 10 + 4, cfgIntent, piFlags);
        views.setOnClickPendingIntent(R.id.widget_btn_config, cfgPi);

        mgr.updateAppWidget(appWidgetId, views);
    }
}
