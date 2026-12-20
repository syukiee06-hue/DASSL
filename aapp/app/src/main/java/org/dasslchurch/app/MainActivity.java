package org.dasslchurch.app;

import android.app.Activity;
import android.content.res.ColorStateList;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.HorizontalScrollView;
import android.widget.LinearLayout;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class MainActivity extends Activity {
    private static final String HOME_URL = "https://dasslweb.vercel.app/";
    private static final String SITE_HOST = "dasslweb.vercel.app";
    private static final String[][] ONLINE_APPS = {
            {"Facebook", "https://www.facebook.com/profile.php?id=61572726751216"},
            {"Messenger", "https://m.me/61572726751216"},
            {"DASSLChat", "https://dasslmchat.vercel.app/"},
            {"YouTube", "https://www.youtube.com/channel/UCbOjidYkZgdYnLj7vw2o54g"}
    };

    private WebView webView;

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
                    Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(onlineApp[1]));
                    startActivity(intent);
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
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if ("https".equals(uri.getScheme()) && SITE_HOST.equals(uri.getHost())) {
                    return false;
                }
                if ("https".equals(uri.getScheme()) || "http".equals(uri.getScheme())) {
                    startActivity(new Intent(Intent.ACTION_VIEW, uri));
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
