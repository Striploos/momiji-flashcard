import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const androidDir = resolve(ROOT, process.argv[2] ?? 'android');
const srcNative = join(ROOT, 'native', 'android');

const javaDst = join(androidDir, 'app', 'src', 'main', 'java', 'com', 'nojiflow', 'app');
const resDst = join(androidDir, 'app', 'src', 'main', 'res');
mkdirSync(javaDst, { recursive: true });
mkdirSync(resDst, { recursive: true });

// 1. Copy MainActivity + Widget Java classes
cpSync(join(ROOT, 'scripts', 'MainActivity.java'), join(javaDst, 'MainActivity.java'));
cpSync(join(srcNative, 'java'), javaDst, { recursive: true });

// 2. Copy Widget resources (layout, xml, drawable, values, values-night)
cpSync(join(srcNative, 'res'), resDst, { recursive: true });

// 3. Patch AndroidManifest.xml (deep link intent-filter + AppWidget receiver + Config Activity)
const manifestPath = join(androidDir, 'app', 'src', 'main', 'AndroidManifest.xml');
let manifest = readFileSync(manifestPath, 'utf8');

if (!manifest.includes('android:scheme="com.nojiflow.app"')) {
  manifest = manifest.replace(
    '</activity>',
    `            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="com.nojiflow.app" android:host="study" />
            </intent-filter>
        </activity>`
  );
}

if (!manifest.includes('NojiFlowWidgetProvider')) {
  manifest = manifest.replace(
    '</application>',
    `        <activity
            android:name=".NojiFlowWidgetConfigActivity"
            android:exported="true"
            android:label="Configurer le widget Momiji FlashCard">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_CONFIGURE" />
            </intent-filter>
        </activity>

        <receiver
            android:name=".NojiFlowWidgetProvider"
            android:exported="true"
            android:label="Momiji FlashCard — Révision rapide">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
                <action android:name="com.nojiflow.app.WIDGET_FLIP" />
                <action android:name="com.nojiflow.app.WIDGET_NEXT" />
                <action android:name="com.nojiflow.app.WIDGET_REFRESH" />
            </intent-filter>
            <meta-data
                android:name="android.appwidget.provider"
                android:resource="@xml/nojiflow_widget_info" />
        </receiver>
    </application>`
  );
}

if (!manifest.includes('android:host="streak"')) {
  manifest = manifest.replace(
    '<data android:scheme="com.nojiflow.app" android:host="study" />',
    '<data android:scheme="com.nojiflow.app" android:host="study" />\n                <data android:scheme="com.nojiflow.app" android:host="streak" />\n                <data android:scheme="com.nojiflow.app" android:host="join" />'
  );
}

if (!manifest.includes('android:host="striploos.github.io"')) {
  manifest = manifest.replace(
    '</activity>',
    `            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="https" android:host="striploos.github.io" android:pathPrefix="/momiji-flashcard" />
                <data android:scheme="https" android:host="striploos.github.io" android:pathPrefix="/nojiflow" />
            </intent-filter>
        </activity>`
  );
}

if (!manifest.includes('NojiFlowStreakWidgetProvider')) {
  manifest = manifest.replace(
    '</application>',
    `        <receiver
            android:name=".NojiFlowStreakWidgetProvider"
            android:exported="true"
            android:label="Momiji FlashCard — Série 🔥">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data
                android:name="android.appwidget.provider"
                android:resource="@xml/nojiflow_streak_widget_info" />
        </receiver>
    </application>`
  );
}

writeFileSync(manifestPath, manifest);
console.log(`Widget Android configuré dans ${androidDir}`);
