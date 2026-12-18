package in.bharatmed.app;

import android.Manifest;
import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.view.ViewGroup;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

/** Shows the BharatMed website full screen. Photos, PDFs, phone calls, maps and WhatsApp links work. */
public class MainActivity extends Activity {
    private static final int REQ_FILE = 1, REQ_MIC = 2;
    // Pages on these hosts open in the phone's own apps or browser instead of inside this app.
    private static final Set<String> EXTERNAL = new HashSet<>(Arrays.asList(
            "wa.me", "api.whatsapp.com", "maps.google.com", "play.google.com", "www.youtube.com", "youtube.com", "youtu.be"));
    private WebView web;
    private String host;
    private ValueCallback<Uri[]> fileCb;
    private Uri cameraUri;
    private PermissionRequest micRequest;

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
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setUserAgentString(s.getUserAgentString() + " BharatMedApp/1");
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
