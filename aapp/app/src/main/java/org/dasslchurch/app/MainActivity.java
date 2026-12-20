package org.dasslchurch.app;

import android.Manifest;
import android.app.Activity;
import android.app.DownloadManager;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.view.Gravity;
import android.view.View;
import android.webkit.CookieManager;
import android.webkit.DownloadListener;
import android.webkit.GeolocationPermissions;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.URLUtil;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.HorizontalScrollView;
import android.widget.LinearLayout;
import android.widget.Toast;

public class MainActivity extends Activity {
    private static final String HOME_URL = "https://dasslweb.vercel.app/";
    private static final String SITE_HOST = "dasslweb.vercel.app";
    private static final int LOCATION_PERMISSION_REQUEST_CODE = 1001;
    private static final int STORAGE_PERMISSION_REQUEST_CODE = 1002;
    private static final String[][] ONLINE_APPS = {
            {"Facebook", "https://www.facebook.com/profile.php?id=61572726751216"},
            {"Messenger", "https://m.me/61572726751216"},
            {"DASSLChat", "https://dasslmchat.vercel.app/"},
            {"YouTube", "https://www.youtube.com/channel/UCbOjidYkZgdYnLj7vw2o54g"}
    };

    private WebView webView;
    private GeolocationPermissions.Callback pendingLocationCallback;
    private String pendingLocationOrigin;
    private DownloadManager.Request pendingDownloadRequest;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        LinearLayout appLayout = new LinearLayout(this);
        appLayout.setOrientation(LinearLayout.VERTICAL);
        appLayout.setBackgroundColor(Color.WHITE);

        HorizontalScrollView onlineAppsBar = new HorizontalScrollView(this);
        onlineAppsBar.setHorizontalScrollBarEnabled(false);
        onlineAppsBar.setFillViewport(false);

        LinearLayout onlineAppsRow = new LinearLayout(this);
        onlineAppsRow.setGravity(Gravity.CENTER_VERTICAL);
        onlineAppsRow.setPadding(dp(6), 0, dp(6), 0);
        for (String[] onlineApp : ONLINE_APPS) {
            Button button = new Button(this);
            button.setText(onlineApp[0]);
            button.setAllCaps(false);
            button.setTextSize(13);
            button.setTextColor(Color.rgb(20, 36, 58));
            button.setBackgroundTintList(ColorStateList.valueOf(Color.rgb(242, 244, 247)));
            button.setMinWidth(0);
            button.setPadding(dp(12), 0, dp(12), 0);
            button.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View view) {
                    webView.loadUrl(onlineApp[1]);
                }
            });
            LinearLayout.LayoutParams buttonParams = new LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.WRAP_CONTENT,
                    dp(42)
            );
            buttonParams.setMargins(dp(4), 0, dp(4), 0);
            onlineAppsRow.addView(button, buttonParams);
        }
        onlineAppsBar.addView(onlineAppsRow);
        appLayout.addView(onlineAppsBar, new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                dp(52)
        ));

        webView = new WebView(this);
        webView.getSettings().setJavaScriptEnabled(true);
        webView.getSettings().setDomStorageEnabled(true);
        webView.getSettings().setSupportZoom(false);
        webView.getSettings().setBuiltInZoomControls(false);
        webView.getSettings().setDisplayZoomControls(false);
        webView.getSettings().setGeolocationEnabled(true);
        webView.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(
                    String url,
                    String userAgent,
                    String contentDisposition,
                    String mimeType,
                    long contentLength
            ) {
                startDownload(url, userAgent, contentDisposition, mimeType);
            }
        });
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onGeolocationPermissionsShowPrompt(
                    String origin,
                    GeolocationPermissions.Callback callback
            ) {
                Uri originUri = Uri.parse(origin);
                if (!"https".equalsIgnoreCase(originUri.getScheme())
                        || !isLocationOriginAllowed(originUri.getHost())) {
                    callback.invoke(origin, false, false);
                    return;
                }

                if (hasLocationPermission()) {
                    callback.invoke(origin, true, false);
                    return;
                }

                pendingLocationOrigin = origin;
                pendingLocationCallback = callback;
                requestPermissions(
                        new String[]{
                                Manifest.permission.ACCESS_COARSE_LOCATION,
                                Manifest.permission.ACCESS_FINE_LOCATION
                        },
                        LOCATION_PERMISSION_REQUEST_CODE
                );
            }
        });
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String scheme = uri.getScheme();
                if ("https".equalsIgnoreCase(scheme)) {
                    return false;
                }
                if ("http".equalsIgnoreCase(scheme)) {
                    view.loadUrl(uri.buildUpon().scheme("https").build().toString());
                    return true;
                }
                if ("tel".equalsIgnoreCase(scheme)) {
                    Intent dialIntent = new Intent(Intent.ACTION_DIAL, uri);
                    if (dialIntent.resolveActivity(getPackageManager()) != null) {
                        startActivity(dialIntent);
                    } else {
                        Toast.makeText(MainActivity.this, "No phone app is available.", Toast.LENGTH_SHORT).show();
                    }
                    return true;
                }
                return true;
            }
        });
        appLayout.addView(webView, new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                0,
                1
        ));
        setContentView(appLayout);

        if (savedInstanceState == null) {
            webView.loadUrl(HOME_URL);
        } else {
            webView.restoreState(savedInstanceState);
        }
    }

    private boolean hasLocationPermission() {
        return checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION)
                        == PackageManager.PERMISSION_GRANTED
                || checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION)
                        == PackageManager.PERMISSION_GRANTED;
    }

    private boolean isLocationOriginAllowed(String host) {
        return SITE_HOST.equalsIgnoreCase(host) || "maps.google.com".equalsIgnoreCase(host);
    }

    @Override
    public void onRequestPermissionsResult(
            int requestCode,
            String[] permissions,
            int[] grantResults
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == STORAGE_PERMISSION_REQUEST_CODE) {
            DownloadManager.Request downloadRequest = pendingDownloadRequest;
            pendingDownloadRequest = null;
            if (downloadRequest != null) {
                if (grantResults.length > 0
                        && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                    enqueueDownload(downloadRequest);
                } else {
                    Toast.makeText(this, "Storage permission is needed to save downloads.", Toast.LENGTH_LONG).show();
                }
            }
            return;
        }
        if (requestCode == LOCATION_PERMISSION_REQUEST_CODE) {
            boolean granted = hasLocationPermission();
            if (pendingLocationCallback != null) {
                pendingLocationCallback.invoke(pendingLocationOrigin, granted, false);
                pendingLocationCallback = null;
                pendingLocationOrigin = null;
            }
        }
    }

    private void startDownload(
            String url,
            String userAgent,
            String contentDisposition,
            String mimeType
    ) {
        Uri uri = Uri.parse(url);
        if (!"https".equalsIgnoreCase(uri.getScheme())
                || !SITE_HOST.equalsIgnoreCase(uri.getHost())) {
            Toast.makeText(this, "Only downloads from the church website are supported.", Toast.LENGTH_LONG).show();
            return;
        }

        String fileName = URLUtil.guessFileName(url, contentDisposition, mimeType)
                .replace('/', '_')
                .replace('\\', '_');
        DownloadManager.Request request = new DownloadManager.Request(uri);
        request.setTitle(fileName);
        request.setDescription("Downloading to Downloads");
        request.setNotificationVisibility(
                DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED
        );
        request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, fileName);
        if (mimeType != null && !mimeType.isEmpty()) {
            request.setMimeType(mimeType);
        }
        if (userAgent != null && !userAgent.isEmpty()) {
            request.addRequestHeader("User-Agent", userAgent);
        }
        String cookies = CookieManager.getInstance().getCookie(url);
        if (cookies != null && !cookies.isEmpty()) {
            request.addRequestHeader("Cookie", cookies);
        }

        if (Build.VERSION.SDK_INT <= Build.VERSION_CODES.P
                && checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE)
                != PackageManager.PERMISSION_GRANTED) {
            pendingDownloadRequest = request;
            requestPermissions(
                    new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE},
                    STORAGE_PERMISSION_REQUEST_CODE
            );
            return;
        }
        enqueueDownload(request);
    }

    private void enqueueDownload(DownloadManager.Request request) {
        DownloadManager downloadManager = getSystemService(DownloadManager.class);
        if (downloadManager == null) {
            Toast.makeText(this, "Download service is unavailable.", Toast.LENGTH_LONG).show();
            return;
        }
        try {
            downloadManager.enqueue(request);
            Toast.makeText(this, "Download started. Check your notifications.", Toast.LENGTH_LONG).show();
        } catch (IllegalArgumentException | SecurityException error) {
            Toast.makeText(this, "Could not start the download.", Toast.LENGTH_LONG).show();
        }
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        webView.saveState(outState);
        super.onSaveInstanceState(outState);
    }

    @Override
    public void onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }
}
