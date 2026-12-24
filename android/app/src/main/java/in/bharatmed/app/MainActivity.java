package in.bharatmed.app;

import android.Manifest;
import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.webkit.JavascriptInterface;
import android.view.ViewGroup;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

/** Shows the BharatMed website full screen. Photos, PDFs, phone calls, maps and WhatsApp links work. */
public class MainActivity extends Activity {
    private static final int REQ_FILE = 1, REQ_MIC = 2, REQ_STT = 3, REQ_LOC = 4;
    // Pages on these hosts open in the phone's own apps or browser instead of inside this app.
    private static final Set<String> EXTERNAL = new HashSet<>(Arrays.asList(
            "wa.me", "api.whatsapp.com", "maps.google.com", "play.google.com", "www.youtube.com", "youtube.com", "youtu.be"));
    private WebView web;
    private String host;
    private ValueCallback<Uri[]> fileCb;
    private Uri cameraUri;
    private PermissionRequest micRequest;
    private TextToSpeech tts;
    private volatile boolean ttsOk = false;
    private SpeechRecognizer sr;
    private String pendingListenLang;
    private android.webkit.GeolocationPermissions.Callback locCb;
    private String locOrigin;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().setStatusBarColor(0xFF9A3412);
        String start = getString(R.string.start_url);
        host = Uri.parse(start).getHost();
        web = new WebView(this);
        web.setLayoutParams(new ViewGroup.LayoutParams(-1, -1));
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setGeolocationEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setUserAgentString(s.getUserAgentString() + " BharatMedApp/1");
        web.addJavascriptInterface(new Native(), "BMNative");
        tts = new TextToSpeech(this, st -> {
            ttsOk = st == TextToSpeech.SUCCESS;
            if (ttsOk) tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override public void onStart(String id) { }
                @Override public void onDone(String id) { js("window.bmEv&&bmEv('ttsdone'," + q(id) + ")"); }
                @Override public void onError(String id) { js("window.bmEv&&bmEv('ttserr'," + q(id) + ")"); }
            });
        });
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return openOutside(r.getUrl());
            }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame()) {
                    v.loadDataWithBaseURL(null, "<meta name=viewport content='width=device-width'><body style='font-family:sans-serif;padding:32px;text-align:center'>"
                            + "<h2>No internet</h2><p>Please check your connection.</p><p><a href='" + start + "'>Try again</a></p>", "text/html", "utf-8", null);
                }
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (fileCb != null) fileCb.onReceiveValue(null);
                fileCb = cb;
                cameraUri = null;
                Intent pick = new Intent(Intent.ACTION_GET_CONTENT);
                pick.addCategory(Intent.CATEGORY_OPENABLE);
                pick.setType("*/*");
                pick.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"image/*", "application/pdf"});
                Intent cam = null;
                try {
                    ContentValues cv = new ContentValues();
                    cv.put(MediaStore.Images.Media.DISPLAY_NAME, "bharatmed-" + System.currentTimeMillis() + ".jpg");
                    cv.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
                    cv.put(MediaStore.Images.Media.RELATIVE_PATH, "Pictures/BharatMed");
                    cameraUri = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, cv);
                    if (cameraUri != null) {
                        cam = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, cameraUri);
                    }
                } catch (Exception e) { cameraUri = null; }
                Intent go;
                if (cam != null && p.isCaptureEnabled()) {
                    go = cam;
                } else {
                    go = Intent.createChooser(pick, null);
                    if (cam != null) go.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{cam});
                }
                try {
                    startActivityForResult(go, REQ_FILE);
                } catch (Exception e) {
                    done(null);
                }
                return true;
            }
            // "Use my location" on the website: ask the phone's own permission, then let the page read the position.
            @Override public void onGeolocationPermissionsShowPrompt(String origin, android.webkit.GeolocationPermissions.Callback cb) {
                runOnUiThread(() -> {
                    if (checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED
                            || checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED) {
                        cb.invoke(origin, true, false);
                    } else {
                        locCb = cb; locOrigin = origin;
                        requestPermissions(new String[]{Manifest.permission.ACCESS_COARSE_LOCATION, Manifest.permission.ACCESS_FINE_LOCATION}, REQ_LOC);
                    }
                });
            }
            @Override public void onPermissionRequest(PermissionRequest r) {
                runOnUiThread(() -> {
                    boolean audio = false;
                    for (String x : r.getResources()) if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(x)) audio = true;
                    if (!audio) { r.deny(); return; }
                    if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                        r.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                    } else {
                        micRequest = r;
                        requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_MIC);
                    }
                });
            }
        });
        web.loadUrl(start);
    }


    // ---- The phone's own voice and listening. The WebView has neither one reliably, so the page asks this bridge.
    private void js(String code) {
        runOnUiThread(() -> { if (web != null) web.evaluateJavascript(code, null); });
    }

    private static String q(String x) { return org.json.JSONObject.quote(x == null ? "" : x); }

    public class Native {
        @JavascriptInterface public boolean canSpeak() { return ttsOk; }
        @JavascriptInterface public boolean canListen() { return SpeechRecognizer.isRecognitionAvailable(MainActivity.this); }
        @JavascriptInterface public void speak(final String text, final String lang, final String id) {
            runOnUiThread(() -> {
                if (!ttsOk) { js("window.bmEv&&bmEv('ttserr'," + q(id) + ")"); return; }
                int r = tts.setLanguage(Locale.forLanguageTag(lang == null || lang.isEmpty() ? "en-IN" : lang));
                if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) { js("window.bmEv&&bmEv('ttsnolang'," + q(id) + ")"); return; }
                tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, id);
            });
        }
        @JavascriptInterface public void stopSpeak() { runOnUiThread(() -> { if (tts != null) tts.stop(); }); }
        @JavascriptInterface public void installVoice() {
            runOnUiThread(() -> {
                try { startActivity(new Intent(TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA)); }
                catch (Exception e) { try { startActivity(new Intent("com.android.settings.TTS_SETTINGS")); } catch (Exception e2) { /* nothing to open */ } }
            });
        }
        @JavascriptInterface public void listen(final String lang) { runOnUiThread(() -> startListen(lang)); }
        @JavascriptInterface public void stopListen() { runOnUiThread(() -> { if (sr != null) sr.stopListening(); }); }
        @JavascriptInterface public void cancelListen() { runOnUiThread(() -> { if (sr != null) sr.cancel(); }); }
    }

    private void startListen(String lang) {
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            pendingListenLang = lang;
            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_STT);
            return;
        }
        if (!SpeechRecognizer.isRecognitionAvailable(this)) { js("window.bmEv&&bmEv('sterr','none')"); return; }
        if (sr == null) {
            sr = SpeechRecognizer.createSpeechRecognizer(this);
            sr.setRecognitionListener(new RecognitionListener() {
                @Override public void onReadyForSpeech(Bundle p) { js("window.bmEv&&bmEv('stready','')"); }
                @Override public void onBeginningOfSpeech() { }
                @Override public void onRmsChanged(float v) { }
                @Override public void onBufferReceived(byte[] b) { }
                @Override public void onEndOfSpeech() { }
                @Override public void onEvent(int t, Bundle b) { }
                @Override public void onError(int e) {
                    String kind = (e == SpeechRecognizer.ERROR_NO_MATCH || e == SpeechRecognizer.ERROR_SPEECH_TIMEOUT) ? "none"
                            : e == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS ? "denied" : "error";
                    js("window.bmEv&&bmEv('sterr'," + q(kind) + ")");
                }
                @Override public void onResults(Bundle r) { js("window.bmEv&&bmEv('stfinal'," + q(first(r)) + ")"); }
                @Override public void onPartialResults(Bundle r) { js("window.bmEv&&bmEv('stpart'," + q(first(r)) + ")"); }
            });
        }
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang == null || lang.isEmpty() ? "en-IN" : lang);
        i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
        i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
        i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 1500L);
        sr.startListening(i);
    }

    private static String first(Bundle r) {
        ArrayList<String> m = r == null ? null : r.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
        return m == null || m.isEmpty() ? "" : m.get(0);
    }

    @Override
    protected void onDestroy() {
        if (tts != null) { tts.stop(); tts.shutdown(); }
        if (sr != null) sr.destroy();
        super.onDestroy();
    }

    private boolean openOutside(Uri u) {
        String scheme = u.getScheme() == null ? "" : u.getScheme();
        boolean http = scheme.equals("http") || scheme.equals("https");
        String h = u.getHost() == null ? "" : u.getHost();
        boolean google = h.equals("www.google.com") && u.getPath() != null && u.getPath().startsWith("/maps");
        if (http && !EXTERNAL.contains(h) && !google) return false; // stays inside the app, including payment pages
        try {
            Intent i = scheme.equals("intent") ? Intent.parseUri(u.toString(), Intent.URI_INTENT_SCHEME) : new Intent(Intent.ACTION_VIEW, u);
            startActivity(i);
        } catch (Exception e) { /* no app can open it */ }
        return true;
    }

    private void done(Uri[] r) {
        if (fileCb != null) fileCb.onReceiveValue(r);
        fileCb = null;
        cameraUri = null;
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        if (req != REQ_FILE) { super.onActivityResult(req, res, data); return; }
        Uri[] r = null;
        boolean fromPicker = false;
        if (res == RESULT_OK) {
            if (data != null && data.getData() != null) { r = new Uri[]{data.getData()}; fromPicker = true; }
            else if (cameraUri != null) r = new Uri[]{cameraUri};
        }
        if (cameraUri != null && (r == null || fromPicker)) {
            try { getContentResolver().delete(cameraUri, null, null); } catch (Exception e) { /* ignore */ }
        }
        done(r);
    }

    @Override
    public void onRequestPermissionsResult(int req, String[] p, int[] g) {
        if (req == REQ_LOC) {
            boolean ok = false;
            for (int x : g) if (x == PackageManager.PERMISSION_GRANTED) ok = true;
            if (locCb != null) locCb.invoke(locOrigin, ok, false);
            locCb = null; locOrigin = null;
            return;
        }
        if (req == REQ_STT) {
            String lang = pendingListenLang;
            pendingListenLang = null;
            if (g.length > 0 && g[0] == PackageManager.PERMISSION_GRANTED && lang != null) startListen(lang);
            else js("window.bmEv&&bmEv('sterr','denied')");
            return;
        }
        if (req == REQ_MIC && micRequest != null) {
            if (g.length > 0 && g[0] == PackageManager.PERMISSION_GRANTED) micRequest.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
            else micRequest.deny();
            micRequest = null;
        }
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }
}
