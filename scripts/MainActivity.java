package com.nojiflow.app;

import android.app.NotificationManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

import org.json.JSONObject;

public class MainActivity extends BridgeActivity {
    private BroadcastReceiver silentReceiver;
    private String pendingWidgetPayload = null;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        try {
            WebView wv = getBridge() != null ? getBridge().getWebView() : null;
            if (wv != null) {
                wv.addJavascriptInterface(new Object() {
                    @JavascriptInterface
                    public boolean isDeviceSilent() {
                        return MainActivity.this.isDeviceSilent();
                    }
                }, "NojiFlowAndroidAudio");

                wv.addJavascriptInterface(new Object() {
                    @JavascriptInterface
                    public void syncWidgetData(String json) {
                        if (json == null || json.isEmpty() || json.length() > 524288) return;
                        try {
                            SharedPreferences prefs = getSharedPreferences(NojiFlowWidgetProvider.PREFS_NAME, Context.MODE_PRIVATE);
                            prefs.edit().putString(NojiFlowWidgetProvider.KEY_SNAPSHOT, json).apply();
                            NojiFlowWidgetProvider.refreshAllWidgets(MainActivity.this);
                            NojiFlowStreakWidgetProvider.refreshAllWidgets(MainActivity.this);
                        } catch (Exception ignored) {}
                    }
                }, "NojiFlowAndroidWidget");
            }
        } catch (Exception ignored) {}

        captureWidgetIntent(getIntent());

        silentReceiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                notifySilentState();
            }
        };

        try {
            IntentFilter filter = new IntentFilter();
            filter.addAction(AudioManager.RINGER_MODE_CHANGED_ACTION);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                filter.addAction(NotificationManager.ACTION_INTERRUPTION_FILTER_CHANGED);
            }
            if (Build.VERSION.SDK_INT >= 33) {
                registerReceiver(silentReceiver, filter, Context.RECEIVER_NOT_EXPORTED);
            } else {
                registerReceiver(silentReceiver, filter);
            }
        } catch (Exception ignored) {}
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        captureWidgetIntent(intent);
        deliverPendingWidgetLaunch();
    }

    @Override
    public void onResume() {
        super.onResume();
        notifySilentState();
        deliverPendingWidgetLaunch();
    }

    private void captureWidgetIntent(Intent intent) {
        if (intent == null) return;
        String mode = intent.getStringExtra(NojiFlowWidgetProvider.EXTRA_LAUNCH_MODE);
        String deckId = intent.getStringExtra(NojiFlowWidgetProvider.EXTRA_LAUNCH_DECK_ID);
        Uri data = intent.getData();
        String shareId = null;
        if (mode == null && data != null) {
            String scheme = data.getScheme();
            String host = data.getHost();
            if ("com.nojiflow.app".equals(scheme)) {
                if ("streak".equals(host)) {
                    mode = "streak";
                    deckId = "";
                } else if ("join".equals(host)) {
                    String rawJoin = data.getQueryParameter("id");
                    if (rawJoin == null || rawJoin.isEmpty()) rawJoin = data.getQueryParameter("join");
                    if (rawJoin != null && rawJoin.matches("^[a-fA-F0-9]{32}$")) {
                        mode = "join";
                        shareId = rawJoin.toLowerCase();
                    }
                } else if ("study".equals(host)) {
                    deckId = data.getQueryParameter("deckId");
                    String qMode = data.getQueryParameter("mode");
                    mode = (deckId != null && !deckId.isEmpty() && !"random".equals(qMode)) ? "specific" : "random";
                }
            } else if ("https".equals(scheme) && "striploos.github.io".equals(host)) {
                String rawJoin = data.getQueryParameter("join");
                if (rawJoin != null && rawJoin.matches("^[a-fA-F0-9]{32}$")) {
                    mode = "join";
                    shareId = rawJoin.toLowerCase();
                }
            }
        }
        if (mode != null) {
            String safeMode = "join".equals(mode) ? "join" : ("streak".equals(mode) ? "streak" : ("specific".equals(mode) ? "specific" : "random"));
            String safeDeckId = (deckId != null && deckId.matches("^[A-Za-z0-9_-]{1,128}$")) ? deckId : "";
            if ("specific".equals(safeMode) && safeDeckId.isEmpty()) {
                safeMode = "random";
            }
            try {
                JSONObject obj = new JSONObject();
                obj.put("mode", safeMode);
                obj.put("deckId", safeDeckId);
                if (shareId != null) obj.put("shareId", shareId);
                pendingWidgetPayload = obj.toString()
                        .replace("\u2028", "\\u2028")
                        .replace("\u2029", "\\u2029");
            } catch (Exception ignored) {}
            intent.removeExtra(NojiFlowWidgetProvider.EXTRA_LAUNCH_MODE);
            intent.removeExtra(NojiFlowWidgetProvider.EXTRA_LAUNCH_DECK_ID);
        }
    }

    private void deliverPendingWidgetLaunch() {
        if (pendingWidgetPayload == null) return;
        final String payload = pendingWidgetPayload;
        runOnUiThread(() -> {
            try {
                WebView wv = getBridge() != null ? getBridge().getWebView() : null;
                if (wv != null) {
                    String js = "(function(){var d=" + payload + ";window.__nfPendingWidgetLaunch=d;window.dispatchEvent(new CustomEvent('nf-widget-launch',{detail:d}));})();";
                    wv.evaluateJavascript(js, null);
                    pendingWidgetPayload = null;
                }
            } catch (Exception ignored) {}
        });
    }

    @Override
    public void onDestroy() {
        if (silentReceiver != null) {
            try {
                unregisterReceiver(silentReceiver);
            } catch (Exception ignored) {}
            silentReceiver = null;
        }
        super.onDestroy();
    }

    public boolean isDeviceSilent() {
        try {
            AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
            if (am != null) {
                int ringer = am.getRingerMode();
                if (ringer == AudioManager.RINGER_MODE_SILENT || ringer == AudioManager.RINGER_MODE_VIBRATE) {
                    return true;
                }
                if (am.getStreamVolume(AudioManager.STREAM_MUSIC) == 0) {
                    return true;
                }
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
                if (nm != null) {
                    int filter = nm.getCurrentInterruptionFilter();
                    if (filter == NotificationManager.INTERRUPTION_FILTER_NONE
                        || filter == NotificationManager.INTERRUPTION_FILTER_ALARMS
                        || filter == NotificationManager.INTERRUPTION_FILTER_PRIORITY) {
                        return true;
                    }
                }
            }
        } catch (Exception ignored) {}
        return false;
    }

    private void notifySilentState() {
        final boolean silent = isDeviceSilent();
        runOnUiThread(() -> {
            try {
                WebView wv = getBridge() != null ? getBridge().getWebView() : null;
                if (wv != null) {
                    wv.evaluateJavascript(
                        "window.dispatchEvent(new CustomEvent('nf-device-silent-change',{detail:{silent:" + silent + "}}));",
                        null
                    );
                }
            } catch (Exception ignored) {}
        });
    }
}
