package com.nojiflow.app;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.RadioButton;
import android.widget.RadioGroup;
import android.widget.ScrollView;
import android.widget.TextView;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

public class NojiFlowWidgetConfigActivity extends Activity {
    private int appWidgetId = AppWidgetManager.INVALID_APPWIDGET_ID;
    private final List<String> deckIds = new ArrayList<>();

    private int dp(int v) {
        return (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, getResources().getDisplayMetrics());
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setResult(RESULT_CANCELED);

        Intent intent = getIntent();
        if (intent != null && intent.getExtras() != null) {
            appWidgetId = intent.getExtras().getInt(
                    AppWidgetManager.EXTRA_APPWIDGET_ID,
                    AppWidgetManager.INVALID_APPWIDGET_ID
            );
        }
        if (appWidgetId == AppWidgetManager.INVALID_APPWIDGET_ID) {
            finish();
            return;
        }

        SharedPreferences prefs = getSharedPreferences(NojiFlowWidgetProvider.PREFS_NAME, Context.MODE_PRIVATE);
        String currentMode = prefs.getString("mode_" + appWidgetId, "random");
        String currentDeckId = prefs.getString("deck_" + appWidgetId, "");
        String jsonStr = prefs.getString(NojiFlowWidgetProvider.KEY_SNAPSHOT, null);

        boolean isNight = (getResources().getConfiguration().uiMode & android.content.res.Configuration.UI_MODE_NIGHT_MASK)
                == android.content.res.Configuration.UI_MODE_NIGHT_YES;
        int bgColor = isNight ? Color.parseColor("#141210") : Color.parseColor("#FAF8F5");
        int cardColor = isNight ? Color.parseColor("#1F1B18") : Color.parseColor("#FFFFFF");
        int textColor = isNight ? Color.parseColor("#F5F0EB") : Color.parseColor("#1D1916");
        int mutedColor = isNight ? Color.parseColor("#A89E96") : Color.parseColor("#6E655E");
        int accentColor = isNight ? Color.parseColor("#C7644E") : Color.parseColor("#622013");

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(bgColor);
        root.setPadding(dp(20), dp(42), dp(20), dp(24));

        TextView title = new TextView(this);
        title.setText("Widget Momiji FlashCard");
        title.setTextSize(TypedValue.COMPLEX_UNIT_SP, 22);
        title.setTypeface(Typeface.DEFAULT_BOLD);
        title.setTextColor(textColor);
        root.addView(title);

        TextView sub = new TextView(this);
        sub.setText("Choisissez de réviser un paquet aléatoire ou un paquet précis directement depuis votre écran d’accueil.");
        sub.setTextSize(TypedValue.COMPLEX_UNIT_SP, 13);
        sub.setTextColor(mutedColor);
        sub.setPadding(0, dp(6), 0, dp(16));
        root.addView(sub);

        ScrollView scroll = new ScrollView(this);
        LinearLayout.LayoutParams scrollLp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, 0, 1f
        );
        scroll.setLayoutParams(scrollLp);

        RadioGroup radioGroup = new RadioGroup(this);
        radioGroup.setOrientation(RadioGroup.VERTICAL);

        // Option 0: Random deck
        deckIds.add("__random__");
        RadioButton rbRandom = createOptionRadio("Paquet aléatoire (priorise les cartes dues)", textColor, cardColor);
        rbRandom.setId(View.generateViewId());
        radioGroup.addView(rbRandom);
        int selectedRadioId = rbRandom.getId();

        try {
            if (jsonStr != null && !jsonStr.isEmpty()) {
                JSONObject snap = new JSONObject(jsonStr);
                JSONArray decks = snap.optJSONArray("decks");
                if (decks != null) {
                    for (int i = 0; i < decks.length(); i++) {
                        JSONObject d = decks.optJSONObject(i);
                        if (d == null) continue;
                        String id = d.optString("id", "");
                        String name = d.optString("name", "Paquet");
                        int due = d.optInt("dueCount", 0);
                        int total = d.optInt("totalCount", 0);
                        String label = name + "  (" + (due > 0 ? due + " à réviser" : total + " cartes") + ")";
                        deckIds.add(id);
                        RadioButton rb = createOptionRadio(label, textColor, cardColor);
                        rb.setId(View.generateViewId());
                        radioGroup.addView(rb);
                        if ("specific".equals(currentMode) && id.equals(currentDeckId)) {
                            selectedRadioId = rb.getId();
                        }
                    }
                }
            }
        } catch (Exception ignored) {}

        radioGroup.check(selectedRadioId);
        scroll.addView(radioGroup);
        root.addView(scroll);

        Button saveBtn = new Button(this);
        saveBtn.setText("Enregistrer le widget");
        saveBtn.setAllCaps(false);
        saveBtn.setTextColor(Color.WHITE);
        saveBtn.setTextSize(TypedValue.COMPLEX_UNIT_SP, 15);
        saveBtn.setTypeface(Typeface.DEFAULT_BOLD);
        GradientDrawable btnBg = new GradientDrawable();
        btnBg.setColor(accentColor);
        btnBg.setCornerRadius(dp(14));
        saveBtn.setBackground(btnBg);
        LinearLayout.LayoutParams btnLp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, dp(48)
        );
        btnLp.topMargin = dp(16);
        saveBtn.setLayoutParams(btnLp);

        saveBtn.setOnClickListener(v -> {
            int checkedId = radioGroup.getCheckedRadioButtonId();
            int idx = 0;
            for (int i = 0; i < radioGroup.getChildCount(); i++) {
                if (radioGroup.getChildAt(i).getId() == checkedId) {
                    idx = i;
                    break;
                }
            }
            String chosen = idx >= 0 && idx < deckIds.size() ? deckIds.get(idx) : "__random__";
            SharedPreferences.Editor ed = prefs.edit();
            if ("__random__".equals(chosen)) {
                ed.putString("mode_" + appWidgetId, "random");
                ed.remove("deck_" + appWidgetId);
                ed.remove("active_deck_" + appWidgetId);
            } else {
                ed.putString("mode_" + appWidgetId, "specific");
                ed.putString("deck_" + appWidgetId, chosen);
                ed.putString("active_deck_" + appWidgetId, chosen);
            }
            ed.putInt("card_idx_" + appWidgetId, 0);
            ed.putBoolean("flipped_" + appWidgetId, false);
            ed.apply();

            AppWidgetManager mgr = AppWidgetManager.getInstance(this);
            NojiFlowWidgetProvider.updateAppWidget(this, mgr, appWidgetId);

            Intent res = new Intent();
            res.putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId);
            setResult(RESULT_OK, res);
            finish();
        });

        root.addView(saveBtn);
        setContentView(root);
    }

    private RadioButton createOptionRadio(String label, int textColor, int cardColor) {
        RadioButton rb = new RadioButton(this);
        rb.setText(label);
        rb.setTextColor(textColor);
        rb.setTextSize(TypedValue.COMPLEX_UNIT_SP, 14);
        rb.setPadding(dp(12), dp(14), dp(14), dp(14));
        rb.setGravity(Gravity.CENTER_VERTICAL);
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(cardColor);
        bg.setCornerRadius(dp(12));
        rb.setBackground(bg);
        RadioGroup.LayoutParams lp = new RadioGroup.LayoutParams(
                RadioGroup.LayoutParams.MATCH_PARENT, RadioGroup.LayoutParams.WRAP_CONTENT
        );
        lp.bottomMargin = dp(8);
        rb.setLayoutParams(lp);
        return rb;
    }
}
