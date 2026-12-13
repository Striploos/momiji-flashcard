package com.nojiflow.app;

import android.app.NotificationManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.media.AudioManager;
import android.os.Build;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private BroadcastReceiver silentReceiver;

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
            }
        } catch (Exception ignored) {}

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
    public void onResume() {
        super.onResume();
        notifySilentState();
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
