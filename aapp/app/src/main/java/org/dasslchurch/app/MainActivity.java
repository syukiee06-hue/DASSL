package org.dasslchurch.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.DownloadManager;
import android.Manifest;
import android.content.pm.PackageManager;
import android.content.res.AssetFileDescriptor;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.SurfaceTexture;
import android.graphics.Typeface;
import android.text.SpannableString;
import android.text.Spanned;
import android.text.style.StyleSpan;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Bundle;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.Environment;
import android.view.Gravity;
import android.view.MenuItem;
import android.view.Surface;
import android.view.TextureView;
import android.view.View;
import android.view.ViewOutlineProvider;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.HorizontalScrollView;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.PopupMenu;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;
import android.webkit.DownloadListener;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.URLUtil;

import java.io.InputStream;
import java.io.IOException;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.concurrent.Executors;
import java.util.concurrent.ExecutorService;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class MainActivity extends Activity {
    private static final int CHARCOAL = Color.rgb(22, 28, 34);
    private static final int TEAL = Color.rgb(45, 98, 117);
    private static final int LIGHT_TEAL = Color.rgb(114, 184, 199);
    private static final int DARK = Color.rgb(18, 24, 30);
    private static final int CARD = Color.rgb(33, 42, 50);
    private static final int WHITE = Color.rgb(245, 247, 247);
    private static final int MUTED = Color.rgb(189, 198, 201);
    private static final String LIVE_SITE = "https://dasslweb.vercel.app/";
    private static final String WATCH_URL = "https://www.youtube.com/channel/UCbOjidYkZgdYnLj7vw2o54g";
    private static final String CHURCHES_URL = LIVE_SITE + "churches";
    private static final String MAPS_URL = LIVE_SITE + "maps";
    private static final String GALLERY_URL = LIVE_SITE + "gallery";
    private static final String ABOUT_URL = LIVE_SITE + "about";
    private static final String MESSENGER_URL = "https://m.me/61572726751216";
    private static final String CHAT_URL = "https://dasslmchat.vercel.app/";

    private FrameLayout root;
    private LinearLayout pageContainer;
    private String currentPage = "Home";
    private MediaPlayer mediaPlayer;
    private TextureView heroTexture;
    private WebView browserWebView;
    private TextView browserPageTitle;
    private TextView galleryDownloadStatus;
    private TextView nativeGalleryStatus;
    private TextView announcementBanner;
    private final ExecutorService imageExecutor = Executors.newFixedThreadPool(4);
    private final Handler clockHandler = new Handler(Looper.getMainLooper());
    private final Runnable announcementClockUpdater = new Runnable() {
        @Override
        public void run() {
            updateAnnouncementBanner();
            clockHandler.postDelayed(this, 1000);
        }
    };

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        root = new FrameLayout(this);
        root.setBackgroundColor(DARK);
        setContentView(root);
        showSplash();
    }

    private void showSplash() {
        root.removeAllViews();
        FrameLayout splash = new FrameLayout(this);
        splash.setBackgroundColor(CHARCOAL);
        ImageView logo = new ImageView(this);
        logo.setImageResource(R.drawable.church_logo);
        logo.setScaleType(ImageView.ScaleType.CENTER_CROP);
        FrameLayout.LayoutParams logoParams = new FrameLayout.LayoutParams(dp(145), dp(145));
        logoParams.gravity = Gravity.CENTER;
        splash.addView(logo, logoParams);
        root.addView(splash, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
        ));
        new Handler(Looper.getMainLooper()).postDelayed(this::showApp, 2000);
    }

    private void showApp() {
        requestDownloadPermissions();
        root.removeAllViews();
        pageContainer = new LinearLayout(this);
        pageContainer.setOrientation(LinearLayout.VERTICAL);
        pageContainer.setBackgroundColor(DARK);
        root.addView(pageContainer, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
        ));
        showPage("Home");
        clockHandler.removeCallbacks(announcementClockUpdater);
        clockHandler.post(announcementClockUpdater);
    }

    private void requestDownloadPermissions() {
        ArrayList<String> permissions = new ArrayList<>();
        if (Build.VERSION.SDK_INT <= Build.VERSION_CODES.P
                && checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE)
                != PackageManager.PERMISSION_GRANTED) {
            permissions.add(Manifest.permission.WRITE_EXTERNAL_STORAGE);
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
                && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                != PackageManager.PERMISSION_GRANTED) {
            permissions.add(Manifest.permission.POST_NOTIFICATIONS);
        }
        if (!permissions.isEmpty()) {
            requestPermissions(permissions.toArray(new String[0]), 2001);
        }
    }

    private void showPage(String page) {
        releaseHeroVideo();
        if (!"Home".equals(page)) {
            openOnlinePage(page);
            return;
        }
        destroyBrowser();
        currentPage = page;
        pageContainer.removeAllViews();
        pageContainer.addView(createHeader());
        pageContainer.addView(createAnnouncementBanner());
        ScrollView scrollView = new ScrollView(this);
        scrollView.setFillViewport(true);
        scrollView.setClipToPadding(false);
        LinearLayout content = new LinearLayout(this);
        content.setOrientation(LinearLayout.VERTICAL);
        content.setBackgroundColor(DARK);
        content.addView(createPageContent(page));
        scrollView.addView(content, new ScrollView.LayoutParams(
                ScrollView.LayoutParams.MATCH_PARENT,
                ScrollView.LayoutParams.WRAP_CONTENT
        ));
        pageContainer.addView(scrollView, new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                0,
                1
        ));
        pageContainer.addView(createBottomNavigation());
    }

    private LinearLayout createHeader() {
        LinearLayout header = new LinearLayout(this);
        header.setOrientation(LinearLayout.HORIZONTAL);
        header.setGravity(Gravity.CENTER_VERTICAL);
        header.setPadding(dp(12), dp(7), dp(6), dp(7));
        header.setBackgroundColor(CHARCOAL);

        ImageView logo = new ImageView(this);
        logo.setImageResource(R.drawable.church_logo);
        logo.setScaleType(ImageView.ScaleType.FIT_CENTER);
        header.addView(logo, new LinearLayout.LayoutParams(dp(44), dp(44)));

        LinearLayout platformLogos = new LinearLayout(this);
        platformLogos.setOrientation(LinearLayout.HORIZONTAL);
        platformLogos.setGravity(Gravity.CENTER);
        platformLogos.setContentDescription("Windows platform logo");
        addPlatformLogo(platformLogos, R.drawable.ic_windows_logo, "Windows");
        LinearLayout.LayoutParams platformLogoParams = new LinearLayout.LayoutParams(dp(20), dp(32));
        platformLogoParams.setMargins(dp(3), 0, dp(2), 0);
        header.addView(platformLogos, platformLogoParams);

        LinearLayout brand = new LinearLayout(this);
        brand.setOrientation(LinearLayout.VERTICAL);
        brand.setPadding(dp(8), 0, dp(4), 0);
        TextView brandName = createText(
                "Davao Apo Sandawa\nSarili Langis Church",
                11,
                WHITE,
                Gravity.START,
                true
        );
        brandName.setLineSpacing(0, 1f);
        brand.addView(brandName);
        brand.addView(createText("Ama, Bata, Ispirito", 9, LIGHT_TEAL, Gravity.START, false));
        LinearLayout.LayoutParams brandParams = new LinearLayout.LayoutParams(
                0,
                LinearLayout.LayoutParams.WRAP_CONTENT,
                1
        );
        header.addView(brand, brandParams);
        header.addView(createHeaderAction("🔔", "Notifications", view ->
                Toast.makeText(this, "Sunday worship: 8:30 AM & 2:00 PM", Toast.LENGTH_LONG).show()
        ));
        header.addView(createHeaderAction("⌕", "Search", view -> showSearchOptions()));
        return header;
    }

    private void addPlatformLogo(LinearLayout container, int drawableResource, String label) {
        ImageView logo = new ImageView(this);
        logo.setImageResource(drawableResource);
        logo.setScaleType(ImageView.ScaleType.FIT_CENTER);
        logo.setContentDescription(label);
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(dp(14), dp(14));
        if (container.getChildCount() > 0) {
            params.setMargins(dp(4), 0, 0, 0);
        }
        container.addView(logo, params);
    }

    private View createAnnouncementBanner() {
        announcementBanner = createText(
                "",
                11,
                WHITE,
                Gravity.CENTER,
                true
        );
        announcementBanner.setMaxLines(2);
        announcementBanner.setLineSpacing(dp(2), 1f);
        announcementBanner.setPadding(dp(12), dp(9), dp(12), dp(9));
        announcementBanner.setBackgroundColor(TEAL);
        updateAnnouncementBanner();
        return announcementBanner;
    }

    private void updateAnnouncementBanner() {
        if (announcementBanner == null) return;
        String label = "Local time";
        String value = label + "  " + localTime() + "\n" + localDate();
        SpannableString formatted = new SpannableString(value);
        formatted.setSpan(
                new StyleSpan(Typeface.BOLD),
                0,
                label.length(),
                Spanned.SPAN_EXCLUSIVE_EXCLUSIVE
        );
        announcementBanner.setText(formatted);
    }

    private View createHeaderAction(String glyph, String label, View.OnClickListener listener) {
        FrameLayout action = new FrameLayout(this);
        LinearLayout.LayoutParams actionParams = new LinearLayout.LayoutParams(dp(34), dp(42));
        actionParams.setMargins(dp(1), 0, dp(1), 0);
        TextView icon = createText(glyph, 22, WHITE, Gravity.CENTER, true);
        icon.setContentDescription(label);
        icon.setOnClickListener(listener);
        action.addView(icon, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
        ));
        if ("Notifications".equals(label)) {
            TextView badge = createText("1", 8, WHITE, Gravity.CENTER, true);
            badge.setBackground(createRoundedDrawable(Color.rgb(221, 63, 74), Color.TRANSPARENT, dp(10)));
            FrameLayout.LayoutParams badgeParams = new FrameLayout.LayoutParams(
                    dp(14),
                    dp(14),
                    Gravity.TOP | Gravity.END
            );
            action.addView(badge, badgeParams);
        }
        action.setLayoutParams(actionParams);
        return action;
    }

    private void showMenu(View anchor) {
        PopupMenu popup = new PopupMenu(this, anchor);
        popup.getMenu().add("Home");
        popup.getMenu().add("Churches");
        popup.getMenu().add("Maps");
        popup.getMenu().add("Gallery");
        popup.getMenu().add("About");
        popup.getMenu().add("Featured");
        popup.getMenu().add("Sites");
        popup.getMenu().add("Apps");
        popup.getMenu().add("Source Code");
        popup.getMenu().add("Gallery Downloads");
        popup.setOnMenuItemClickListener((MenuItem item) -> {
            String title = item.getTitle().toString();
            if ("Gallery Downloads".equals(title)) {
                showNativeGalleryDownloads();
            } else if ("Home".equals(title)) {
                showPage("Home");
            } else {
                openOnlinePage(title);
            }
            return true;
        });
        popup.show();
    }

    private void showSearchOptions() {
        String[] pages = {"Home", "Churches", "Maps", "Gallery", "Featured", "Apps", "About", "Sites"};
        new AlertDialog.Builder(this)
                .setTitle("Find a church page")
                .setItems(pages, (dialog, index) -> {
                    String page = pages[index];
                    if ("Home".equals(page)) {
                        showPage("Home");
                    } else {
                        openOnlinePage(page);
                    }
                })
                .show();
    }

    private View createPageContent(String page) {
        switch (page) {
            case "Churches":
                return createChurchesPage();
            case "Maps":
                return createMapsPage();
            case "Gallery":
                return createGalleryPage();
            case "About":
                return createAboutPage();
            case "Featured":
                return createFeaturedPage();
            case "Sites":
                return createSitesPage();
            default:
                return createHomePage();
        }
    }

    private View createHomePage() {
        LinearLayout page = new LinearLayout(this);
        page.setOrientation(LinearLayout.VERTICAL);
        page.setBackgroundColor(DARK);
        page.setPadding(dp(12), dp(14), dp(12), dp(24));

        FrameLayout hero = new FrameLayout(this);
        hero.setBackground(createRoundedDrawable(DARK, Color.rgb(69, 84, 92), dp(18)));
        hero.setClipToOutline(true);
        hero.setOutlineProvider(ViewOutlineProvider.BACKGROUND);
        heroTexture = new TextureView(this);
        heroTexture.setSurfaceTextureListener(new TextureView.SurfaceTextureListener() {
            @Override
            public void onSurfaceTextureAvailable(SurfaceTexture texture, int width, int height) {
                prepareHeroVideo(texture);
            }

            @Override
            public void onSurfaceTextureSizeChanged(SurfaceTexture texture, int width, int height) {
            }

            @Override
            public boolean onSurfaceTextureDestroyed(SurfaceTexture texture) {
                releaseHeroVideo();
                return true;
            }

            @Override
            public void onSurfaceTextureUpdated(SurfaceTexture texture) {
            }
        });
        hero.addView(heroTexture, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
        ));
        View overlay = new View(this);
        overlay.setBackgroundColor(Color.argb(155, 10, 15, 18));
        hero.addView(overlay, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
        ));

        LinearLayout heroCopy = new LinearLayout(this);
        heroCopy.setOrientation(LinearLayout.VERTICAL);
        heroCopy.setGravity(Gravity.CENTER);
        heroCopy.setPadding(dp(18), dp(28), dp(18), dp(28));
        TextView eyebrow = createText(
                "DAVAO APO SANDAWA SARILI LANGIS CHURCH",
                10,
                LIGHT_TEAL,
                Gravity.CENTER,
                true
        );
        eyebrow.setLetterSpacing(.08f);
        heroCopy.addView(eyebrow);
        TextView headline = createText("WELCOME HOME", 38, WHITE, Gravity.CENTER, true);
        headline.setTypeface(Typeface.create("sans-serif-condensed", Typeface.BOLD));
        headline.setLetterSpacing(.025f);
        LinearLayout.LayoutParams headlineParams = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
        );
        headlineParams.setMargins(0, dp(8), 0, dp(4));
        heroCopy.addView(headline, headlineParams);
        TextView heroSubheading = createText(
                "WORSHIP • COMMUNITY • FELLOWSHIP",
                10,
                WHITE,
                Gravity.CENTER,
                true
        );
        heroSubheading.setLetterSpacing(.08f);
        heroCopy.addView(heroSubheading);
        heroCopy.addView(createHeroActions());
        TextView liveBadge = createText("●  LIVE NOW", 11, WHITE, Gravity.CENTER, true);
        liveBadge.setPadding(dp(14), dp(7), dp(14), dp(7));
        liveBadge.setBackground(createRoundedDrawable(Color.rgb(177, 48, 58), Color.TRANSPARENT, dp(20)));
        LinearLayout.LayoutParams liveParams = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
        );
        liveParams.setMargins(0, dp(8), 0, 0);
        heroCopy.addView(liveBadge, liveParams);
        liveBadge.setOnClickListener(view -> openUrl(WATCH_URL, "Watch DASSL Church"));
        hero.addView(heroCopy, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
        ));
        LinearLayout.LayoutParams heroParams = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                dp(360)
        );
        heroParams.setMargins(0, 0, 0, dp(8));
        page.addView(hero, heroParams);

        addHomeSectionHeader(page, "COMMUNITY & FELLOWSHIP", "View All", () -> openOnlinePage("Churches"));
        addQuickActionGrid(page);

        addHomeSectionHeader(page, "NEXT GATHERING", null, null);
        page.addView(createGatheringCard());

        addHomeSectionHeader(page, "LATEST ALBUMS", "View All", () -> openOnlinePage("Gallery"));
        page.addView(createAlbumCarousel());

        addHomeSectionHeader(page, "GALLERY DOWNLOADS", null, null);
        addNativeGalleryButton(page);
        addGalleryDownloadButton(page);

        addHomeSectionHeader(page, "ROUTE MAP LINKS", "Open Maps", () -> openOnlinePage("Maps"));
        addRouteMapLinkGrid(page);

        addHomeSectionHeader(page, "CHURCH LOCATIONS", null, null);
        addChurchMapLinkGrid(page);

        addHomeSectionHeader(page, "PHILIPPINE LOCAL TIME", null, null);
        addText(page, localTime(), 28, WHITE, Gravity.CENTER);
        addText(page, localDate(), 13, MUTED, Gravity.CENTER);

        addHomeSectionHeader(page, "WELCOME", null, null);
        addCard(page, "Anna Man Langun Kag Kanda Kataluwan",
                "Asta Anna langun Kani Kalometan Pag Duwa-Duwa. Asal To Langun Kag Kangen Ka Manama Na Sabbad Butang Para Kanne Kato Ak Niko Kadigaran.");
        return page;
    }

    private View createHeroActions() {
        HorizontalScrollView scroll = new HorizontalScrollView(this);
        scroll.setHorizontalScrollBarEnabled(false);
        LinearLayout row = new LinearLayout(this);
        row.setGravity(Gravity.CENTER);
        String[] labels = {"▶ WATCH LIVE", "CHURCHES", "GALLERY", "APPS"};
        for (String label : labels) {
            TextView action = createText(label, 10, WHITE, Gravity.CENTER, true);
            action.setPadding(dp(11), dp(9), dp(11), dp(9));
            action.setBackground(createRoundedDrawable(Color.argb(35, 255, 255, 255), WHITE, dp(22)));
            action.setOnClickListener(view -> {
                if (label.contains("WATCH")) {
                    openUrl(WATCH_URL, "Watch DASSL Church");
                } else {
                    String page = label.contains("CHURCHES")
                            ? "Churches"
                            : label.contains("GALLERY") ? "Gallery" : "Apps";
                    openOnlinePage(page);
                }
            });
            LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.WRAP_CONTENT,
                    dp(38)
            );
            params.setMargins(dp(3), 0, dp(3), 0);
            row.addView(action, params);
        }
        scroll.addView(row, new HorizontalScrollView.LayoutParams(
                HorizontalScrollView.LayoutParams.WRAP_CONTENT,
                HorizontalScrollView.LayoutParams.WRAP_CONTENT
        ));
        LinearLayout.LayoutParams scrollParams = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
        );
        scrollParams.setMargins(0, dp(18), 0, 0);
        scroll.setLayoutParams(scrollParams);
        return scroll;
    }

    private void addHomeSectionHeader(LinearLayout parent, String title, String actionText, Runnable action) {
        LinearLayout heading = new LinearLayout(this);
        heading.setGravity(Gravity.CENTER_VERTICAL);
        TextView label = createText(title, 13, WHITE, Gravity.START, true);
        label.setLetterSpacing(.055f);
        heading.addView(label, new LinearLayout.LayoutParams(0, dp(42), 1));
        if (actionText != null) {
            TextView viewAll = createText(actionText, 11, LIGHT_TEAL, Gravity.END | Gravity.CENTER_VERTICAL, true);
            viewAll.setPadding(dp(8), dp(8), 0, dp(8));
            viewAll.setOnClickListener(view -> action.run());
            heading.addView(viewAll);
        }
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
        );
        params.setMargins(0, dp(10), 0, dp(4));
        parent.addView(heading, params);
    }

    private void addQuickActionGrid(LinearLayout parent) {
        String[][] actions = {
                {"Our Churches", "⌂"},
                {"DASSLChat", "◌"},
                {"Events & Maps", "⌖"},
                {"Fellowship 2026", "▧"},
                {"Prayer Requests", "♡"},
                {"Giladan Activities", "♧"}
        };
        for (int rowIndex = 0; rowIndex < 2; rowIndex++) {
            LinearLayout row = new LinearLayout(this);
            row.setGravity(Gravity.CENTER_VERTICAL);
            for (int column = 0; column < 3; column++) {
                String[] action = actions[rowIndex * 3 + column];
                LinearLayout tile = createActionTile(action[0], action[1]);
                tile.setOnClickListener(view -> openQuickAction(action[0]));
                LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
                        0,
                        dp(104),
                        1
                );
                params.setMargins(dp(3), dp(3), dp(3), dp(3));
                row.addView(tile, params);
            }
            parent.addView(row);
        }
    }

    private LinearLayout createActionTile(String title, String icon) {
        LinearLayout tile = new LinearLayout(this);
        tile.setOrientation(LinearLayout.VERTICAL);
        tile.setGravity(Gravity.CENTER);
        tile.setPadding(dp(5), dp(8), dp(5), dp(8));
        tile.setBackground(createRoundedDrawable(CARD, Color.rgb(53, 66, 75), dp(14)));
        TextView symbol = createText(icon, 24, LIGHT_TEAL, Gravity.CENTER, true);
        tile.addView(symbol);
        TextView label = createText(title, 11, WHITE, Gravity.CENTER, true);
        label.setMaxLines(2);
        LinearLayout.LayoutParams labelParams = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
        );
        labelParams.setMargins(0, dp(4), 0, 0);
        tile.addView(label, labelParams);
        return tile;
    }

    private void openQuickAction(String title) {
        switch (title) {
            case "Our Churches":
                openOnlinePage("Churches");
                break;
            case "DASSLChat":
                openUrl(CHAT_URL, "Open DASSLChat");
                break;
            case "Events & Maps":
                openOnlinePage("Maps");
                break;
            case "Fellowship 2026":
                openUrl(GALLERY_URL + "#fellowship-2026-album", "FELLOWSHIP 2026 album");
                break;
            case "Prayer Requests":
                openUrl(MESSENGER_URL + "?text=" + Uri.encode("Please pray for me."), "Send a prayer request");
                break;
            case "Giladan Activities":
                openUrl(GALLERY_URL + "#sandawa-album", "Giladan album");
                break;
            default:
                throw new IllegalArgumentException("Unknown home action: " + title);
        }
    }

    private View createGatheringCard() {
        LinearLayout card = new LinearLayout(this);
        card.setGravity(Gravity.CENTER_VERTICAL);
        card.setPadding(dp(13), dp(12), dp(10), dp(12));
        card.setBackground(createRoundedDrawable(Color.rgb(28, 36, 44), Color.rgb(53, 66, 75), dp(14)));

        LinearLayout details = new LinearLayout(this);
        details.setOrientation(LinearLayout.VERTICAL);
        TextView time = createText("8:30 AM & 2:00 PM", 11, LIGHT_TEAL, Gravity.START, true);
        details.addView(time);
        TextView title = createText("Sabang Highlight & Sunday Worship", 13, WHITE, Gravity.START, true);
        title.setMaxLines(2);
        details.addView(title);
        card.addView(details, new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1));

        TextView action = createText("VIEW LIVE /\nDIRECTIONS", 9, WHITE, Gravity.CENTER, true);
        action.setPadding(dp(10), dp(10), dp(10), dp(10));
        action.setBackground(createRoundedDrawable(TEAL, Color.TRANSPARENT, dp(12)));
        action.setOnClickListener(view -> showGatheringOptions());
        LinearLayout.LayoutParams actionParams = new LinearLayout.LayoutParams(
                dp(104),
                LinearLayout.LayoutParams.WRAP_CONTENT
        );
        actionParams.setMargins(dp(8), 0, 0, 0);
        card.addView(action, actionParams);

        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
        );
        params.setMargins(0, 0, 0, dp(4));
        card.setLayoutParams(params);
        return card;
    }

    private void showGatheringOptions() {
        new AlertDialog.Builder(this)
                .setTitle("Next gathering")
                .setItems(new String[]{"Watch live", "Get directions"}, (dialog, index) -> {
                    if (index == 0) {
                        openUrl(WATCH_URL, "Watch DASSL Church");
                    } else {
                        openOnlinePage("Maps");
                    }
                })
                .show();
    }

    private View createAlbumCarousel() {
        HorizontalScrollView scroll = new HorizontalScrollView(this);
        scroll.setHorizontalScrollBarEnabled(false);
        LinearLayout row = new LinearLayout(this);
        String[][] albums = {
                {"FELLOWSHIP 2026", "68 Photos • 6 Videos", "fellowship-preview.jpg", GALLERY_URL + "#fellowship-2026-album"},
                {"Giladan Album", "Moments from Giladan church", "activities-preview.jpg", GALLERY_URL + "#sandawa-album"},
                {"Sabang Highlight", "Sunday worship moments", "worship-preview.jpg", LIVE_SITE + "featured"}
        };
        for (String[] album : albums) {
            FrameLayout card = createAlbumCard(album);
            LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(dp(232), dp(148));
            params.setMargins(0, 0, dp(10), 0);
            row.addView(card, params);
        }
        scroll.addView(row, new HorizontalScrollView.LayoutParams(
                HorizontalScrollView.LayoutParams.WRAP_CONTENT,
                HorizontalScrollView.LayoutParams.WRAP_CONTENT
        ));
        return scroll;
    }

    private FrameLayout createAlbumCard(String[] album) {
        FrameLayout card = new FrameLayout(this);
        card.setBackground(createRoundedDrawable(CARD, Color.rgb(53, 66, 75), dp(14)));
        card.setClipToOutline(true);
        card.setOutlineProvider(ViewOutlineProvider.BACKGROUND);

        ImageView image = new ImageView(this);
        image.setScaleType(ImageView.ScaleType.CENTER_CROP);
        image.setContentDescription(album[0] + " album preview");
        card.addView(image, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
        ));
        loadPreviewImage(image, album[2]);

        View shade = new View(this);
        shade.setBackgroundColor(Color.argb(112, 8, 13, 18));
        card.addView(shade, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
        ));
        TextView title = createText(album[0] + "\n" + album[1], 12, WHITE, Gravity.BOTTOM | Gravity.START, true);
        title.setPadding(dp(12), dp(28), dp(12), dp(12));
        card.addView(title, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
        ));
        card.setOnClickListener(view -> openUrl(album[3], album[0]));
        return card;
    }

    private void loadPreviewImage(ImageView image, String assetName) {
        imageExecutor.execute(() -> {
            try (InputStream input = getAssets().open(assetName)) {
                BitmapFactory.Options options = new BitmapFactory.Options();
                options.inSampleSize = 2;
                Bitmap bitmap = BitmapFactory.decodeStream(input, null, options);
                if (bitmap == null) {
                    throw new IOException("Could not decode album preview: " + assetName);
                }
                runOnUiThread(() -> image.setImageBitmap(bitmap));
            } catch (IOException exception) {
                android.util.Log.e("DASSL", "Could not load album preview " + assetName, exception);
            }
        });
    }

    private LinearLayout createBottomNavigation() {
        LinearLayout navigation = new LinearLayout(this);
        navigation.setGravity(Gravity.CENTER);
        navigation.setPadding(dp(6), dp(5), dp(6), dp(5));
        navigation.setBackground(createRoundedDrawable(CHARCOAL, Color.rgb(49, 60, 68), dp(0)));
        String[] labels = {"Home", "Watch", "Churches", "Gallery", "More"};
        String[] icons = {"⌂", "▶", "♜", "▧", "•••"};
        for (int index = 0; index < labels.length; index++) {
            String label = labels[index];
            LinearLayout item = new LinearLayout(this);
            item.setOrientation(LinearLayout.VERTICAL);
            item.setGravity(Gravity.CENTER);
            int tint = "Home".equals(label) ? LIGHT_TEAL : MUTED;
            item.addView(createText(icons[index], 19, tint, Gravity.CENTER, true));
            item.addView(createText(label, 9, tint, Gravity.CENTER, "Home".equals(label)));
            item.setContentDescription(label);
            item.setOnClickListener(view -> {
                switch (label) {
                    case "Home":
                        showPage("Home");
                        break;
                    case "Watch":
                        openUrl(WATCH_URL, "Watch DASSL Church");
                        break;
                    case "Churches":
                        openOnlinePage("Churches");
                        break;
                    case "Gallery":
                        openOnlinePage("Gallery");
                        break;
                    default:
                        showMenu(view);
                        break;
                }
            });
            navigation.addView(item, new LinearLayout.LayoutParams(0, dp(50), 1));
        }
        return navigation;
    }

    private TextView createText(String text, float size, int color, int gravity, boolean bold) {
        TextView view = new TextView(this);
        view.setText(text);
        view.setTextSize(size);
        view.setTextColor(color);
        view.setGravity(gravity);
        view.setTypeface(Typeface.create("sans-serif", bold ? Typeface.BOLD : Typeface.NORMAL));
        view.setIncludeFontPadding(false);
        return view;
    }

    private GradientDrawable createRoundedDrawable(int color, int strokeColor, int radius) {
        GradientDrawable drawable = new GradientDrawable();
        drawable.setColor(color);
        drawable.setCornerRadius(radius);
        if (strokeColor != Color.TRANSPARENT) {
            drawable.setStroke(dp(1), strokeColor);
        }
        return drawable;
    }

    private void prepareHeroVideo(SurfaceTexture texture) {
        try {
            releaseHeroVideo();
            mediaPlayer = new MediaPlayer();
            AssetFileDescriptor descriptor = getAssets().openFd("welcome-background.mp4");
            mediaPlayer.setDataSource(
                    descriptor.getFileDescriptor(),
                    descriptor.getStartOffset(),
                    descriptor.getLength()
            );
            descriptor.close();
            mediaPlayer.setSurface(new Surface(texture));
            mediaPlayer.setLooping(true);
            mediaPlayer.setVideoScalingMode(MediaPlayer.VIDEO_SCALING_MODE_SCALE_TO_FIT_WITH_CROPPING);
            mediaPlayer.setOnPreparedListener(player -> player.start());
            mediaPlayer.prepareAsync();
        } catch (IOException ignored) {
            releaseHeroVideo();
        }
    }

    private void releaseHeroVideo() {
        if (mediaPlayer != null) {
            mediaPlayer.release();
            mediaPlayer = null;
        }
    }

    private View createChurchesPage() {
        LinearLayout page = pageBase("Our Churches");
        addCard(page, "Ambanza 1", "Astorga Tubison (cemento)");
        addCard(page, "Ambanza 2", "Sibulan - Igpit");
        addCard(page, "Ambanza 4", "Landig 1");
        addCard(page, "Davao Apo Sandawa Sarili Langis Church", "Tudaya");
        return page;
    }

    private View createMapsPage() {
        LinearLayout page = pageBase("Maps");
        addCard(page, "Ambanza 1", "Astorga Tubison (cemento)");
        addCard(page, "Ambanza 2", "Sibulan - Igpit");
        addCard(page, "Ambanza 4", "Landig 1");
        addCard(page, "Tudaya", "Davao Apo Sandawa Sarili Langis Church");
        return page;
    }

    private View createGalleryPage() {
        LinearLayout page = pageBase("Gallery");
        addGalleryDownloadButton(page);
        addCard(page, "Youth Camp", "Youth camp photos and videos");
        addCard(page, "FELLOWSHIP 2026", "68 photos and 6 videos");
        addCard(page, "Sandawa", "Church photos and moments");
        addCard(page, "Giladan", "Giladan activities");
        return page;
    }

    private void addNativeGalleryButton(LinearLayout parent) {
        Button gallery = new Button(this);
        gallery.setText("Open gallery downloads");
        gallery.setTextColor(WHITE);
        gallery.setAllCaps(true);
        gallery.setTextSize(12);
        gallery.setBackground(createGhostDrawable());
        gallery.setOnClickListener(view -> showNativeGalleryDownloads());
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                dp(52)
        );
        params.setMargins(dp(20), dp(12), dp(20), dp(8));
        parent.addView(gallery, params);
    }

    private void showNativeGalleryDownloads() {
        releaseHeroVideo();
        destroyBrowser();
        currentPage = "Gallery Downloads";
        pageContainer.removeAllViews();
        pageContainer.addView(createHeader());
        ScrollView scrollView = new ScrollView(this);
        scrollView.setFillViewport(true);
        LinearLayout content = new LinearLayout(this);
        content.setOrientation(LinearLayout.VERTICAL);
        content.setPadding(dp(20), dp(28), dp(20), dp(40));
        content.setBackgroundColor(DARK);
        addText(content, "Gallery Downloads", 30, WHITE, Gravity.START);
        addText(content, "Every gallery photo has its own download button.", 13, LIGHT_TEAL, Gravity.START);
        nativeGalleryStatus = new TextView(this);
        nativeGalleryStatus.setText("Loading gallery photos…");
        nativeGalleryStatus.setTextColor(MUTED);
        nativeGalleryStatus.setGravity(Gravity.CENTER);
        nativeGalleryStatus.setPadding(dp(20), dp(12), dp(20), dp(12));
        content.addView(nativeGalleryStatus);
        scrollView.addView(content, new ScrollView.LayoutParams(
                ScrollView.LayoutParams.MATCH_PARENT,
                ScrollView.LayoutParams.WRAP_CONTENT
        ));
        pageContainer.addView(scrollView, new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                0,
                1
        ));
        loadNativeGalleryPhotos(content);
    }

    private void loadNativeGalleryPhotos(LinearLayout content) {
        Executors.newSingleThreadExecutor().execute(() -> {
            try {
                List<String> photoUrls = fetchGalleryPhotoUrls();
                runOnUiThread(() -> {
                    nativeGalleryStatus.setText(photoUrls.size() + " gallery photos found.");
                    for (int index = 0; index < photoUrls.size(); index += 1) {
                        addNativeGalleryPhoto(content, photoUrls.get(index), index + 1);
                    }
                });
            } catch (Exception exception) {
                runOnUiThread(() -> nativeGalleryStatus.setText(
                        "Gallery photos could not be loaded. Check your internet connection."
                ));
            }
        });
    }

    private void addNativeGalleryPhoto(LinearLayout parent, String url, int index) {
        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setPadding(dp(12), dp(12), dp(12), dp(12));
        card.setBackgroundColor(CARD);
        LinearLayout.LayoutParams cardParams = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
        );
        cardParams.setMargins(dp(20), dp(6), dp(20), dp(10));
        parent.addView(card, cardParams);

        ImageView image = new ImageView(this);
        image.setAdjustViewBounds(true);
        image.setScaleType(ImageView.ScaleType.CENTER_CROP);
        image.setBackgroundColor(CHARCOAL);
        card.addView(image, new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                dp(220)
        ));
        addText(card, "Gallery photo " + index, 15, WHITE, Gravity.START);
        Button download = new Button(this);
        download.setText("Download photo " + index);
        download.setTextColor(WHITE);
        download.setAllCaps(true);
        download.setTextSize(12);
        download.setBackground(createGhostDrawable());
        download.setOnClickListener(view -> queueSingleGalleryPhoto(url, index));
        card.addView(download, new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                dp(52)
        ));

        imageExecutor.execute(() -> {
            try {
                HttpURLConnection connection =
                        (HttpURLConnection) new URL(url).openConnection();
                connection.setConnectTimeout(15000);
                connection.setReadTimeout(30000);
                Bitmap bitmap = BitmapFactory.decodeStream(connection.getInputStream());
                connection.disconnect();
                runOnUiThread(() -> image.setImageBitmap(bitmap));
            } catch (Exception ignored) {
                runOnUiThread(() -> image.setContentDescription("Photo could not load."));
            }
        });
    }

    private void queueSingleGalleryPhoto(String url, int index) {
        DownloadManager downloadManager =
                (DownloadManager) getSystemService(DOWNLOAD_SERVICE);
        DownloadManager.Request request = new DownloadManager.Request(Uri.parse(url));
        request.setTitle("DASSL Gallery Photo " + index);
        request.setDescription("DASSL Church gallery photo");
        request.setNotificationVisibility(
                DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED
        );
        request.setDestinationInExternalPublicDir(
                Environment.DIRECTORY_DOWNLOADS,
                makeDownloadFileName(url, index)
        );
        downloadManager.enqueue(request);
        nativeGalleryStatus.setText("Queued photo " + index + " to Android Downloads.");
    }

    private void addGalleryDownloadButton(LinearLayout parent) {
        Button downloadAll = new Button(this);
        downloadAll.setText("Download all gallery photos");
        downloadAll.setTextColor(WHITE);
        downloadAll.setAllCaps(true);
        downloadAll.setTextSize(12);
        downloadAll.setBackground(createGhostDrawable());
        downloadAll.setOnClickListener(view -> downloadAllGalleryPhotos());
        LinearLayout.LayoutParams downloadParams = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                dp(52)
        );
        downloadParams.setMargins(dp(20), dp(12), dp(20), dp(8));
        parent.addView(downloadAll, downloadParams);
        galleryDownloadStatus = new TextView(this);
        galleryDownloadStatus.setText("Downloads save to Android Downloads.");
        galleryDownloadStatus.setTextColor(MUTED);
        galleryDownloadStatus.setTextSize(13);
        galleryDownloadStatus.setGravity(Gravity.CENTER);
        galleryDownloadStatus.setPadding(dp(20), dp(6), dp(20), dp(12));
        parent.addView(galleryDownloadStatus);
    }

    private void downloadAllGalleryPhotos() {
        galleryDownloadStatus.setText("Reading gallery photos…");
        Executors.newSingleThreadExecutor().execute(() -> {
            try {
                List<String> photoUrls = fetchGalleryPhotoUrls();
                if (photoUrls.isEmpty()) {
                    runOnUiThread(() -> galleryDownloadStatus.setText("No gallery photos found."));
                    return;
                }
                DownloadManager downloadManager =
                        (DownloadManager) getSystemService(DOWNLOAD_SERVICE);
                int queued = 0;
                for (int index = 0; index < photoUrls.size(); index += 1) {
                    String photoUrl = photoUrls.get(index);
                    String fileName = makeDownloadFileName(photoUrl, index + 1);
                    DownloadManager.Request request =
                            new DownloadManager.Request(Uri.parse(photoUrl));
                    request.setTitle("DASSL Gallery Photo " + (index + 1));
                    request.setDescription("DASSL Church gallery photo");
                    request.setNotificationVisibility(
                            DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED
                    );
                    request.setDestinationInExternalPublicDir(
                            Environment.DIRECTORY_DOWNLOADS,
                            fileName
                    );
                    downloadManager.enqueue(request);
                    queued += 1;
                }
                int finalQueued = queued;
                runOnUiThread(() -> galleryDownloadStatus.setText(
                        "Queued " + finalQueued + " gallery photos to Android Downloads."
                ));
            } catch (Exception exception) {
                runOnUiThread(() -> galleryDownloadStatus.setText(
                        "Download failed. Check your internet connection and try again."
                ));
            }
        });
    }

    private List<String> fetchGalleryPhotoUrls() throws Exception {
        HttpURLConnection connection =
                (HttpURLConnection) new URL(GALLERY_URL).openConnection();
        connection.setConnectTimeout(15000);
        connection.setReadTimeout(30000);
        connection.setRequestMethod("GET");
        connection.setRequestProperty("User-Agent", "DASSL-Church-Android");
        BufferedReader reader = new BufferedReader(
                new InputStreamReader(connection.getInputStream(), "UTF-8")
        );
        StringBuilder html = new StringBuilder();
        String line;
        while ((line = reader.readLine()) != null) {
            html.append(line).append('\n');
        }
        reader.close();
        connection.disconnect();

        Pattern pattern = Pattern.compile("data-full=\"([^\"]+)\"");
        Matcher matcher = pattern.matcher(html.toString());
        HashSet<String> unique = new HashSet<>();
        List<String> urls = new ArrayList<>();
        while (matcher.find()) {
            String path = matcher.group(1).replace("&amp;", "&");
            if (path.matches("(?i)/?images/gallery/[^/]+\\.(jpe?g|png|webp)")) continue;
            String url = new URL(new URL(LIVE_SITE), path).toString();
            if (unique.add(url)) urls.add(url);
        }
        return urls;
    }

    private String makeDownloadFileName(String url, int index) {
        String path = Uri.parse(url).getPath();
        String original = path == null ? "gallery-photo.jpg" : path.substring(path.lastIndexOf('/') + 1);
        if (original.isEmpty()) original = "gallery-photo.jpg";
        String safe = original.replaceAll("[^A-Za-z0-9._-]", "_");
        return "DASSL-Gallery-" + String.format("%03d", index) + "-" + safe;
    }

    private View createAboutPage() {
        LinearLayout page = pageBase("About Our Church");
        addCard(page, "Pasabbade Sarudutot Manama",
                "Davao Apo Sandawa Sarili Langis Sabbad Gingharian Para Katog Pam-pamake asta Dakal Pag Too Sarudiyat Manama.");
        addCard(page, "Our President", "Lorito Balido");
        addCard(page, "Merlyn Oda", "Known as Ramin of Ambanza 5'7 or Ayimpayan.");
        addCard(page, "Apo Adok Puroc", "We remember Apo Adok Puroc for his service to the church.");
        return page;
    }

    private View createFeaturedPage() {
        LinearLayout page = pageBase("Featured");
        addCard(page, "FELLOWSHIP 2026",
                "Relive the gathering with 68 photos and 6 videos from our fellowship.");
        addCard(page, "FELLOWSHIP Facebook Post",
                "Tema: To Dalan gukitan-pangindalanan kato summuduan dalan kato tando");
        addCard(page, "Sabang Highlight", "Featured church video");
        addCard(page, "Latest Updates", "News and updates from our Facebook page.");
        return page;
    }

    private View createSitesPage() {
        LinearLayout page = pageBase("DASSL Sites");
        addCard(page, "DASSL Website", "Official church website");
        addCard(page, "Facebook", "Official Facebook page");
        addCard(page, "YouTube", "Official YouTube channel");
        addCard(page, "Messenger", "Message the church");
        addCard(page, "DASSLChat", "Church chat service");
        return page;
    }

    private LinearLayout pageBase(String title) {
        LinearLayout page = new LinearLayout(this);
        page.setOrientation(LinearLayout.VERTICAL);
        page.setPadding(dp(20), dp(28), dp(20), dp(40));
        page.setBackgroundColor(DARK);
        addText(page, title, 30, WHITE, Gravity.START);
        addText(page, "Davao Apo Sandawa Sarili Langis Church", 13, LIGHT_TEAL, Gravity.START);
        return page;
    }

    private void addActionGrid(LinearLayout parent, String[] labels) {
        LinearLayout grid = new LinearLayout(this);
        grid.setOrientation(LinearLayout.VERTICAL);
        grid.setPadding(dp(20), 0, dp(20), dp(24));
        for (String label : labels) {
            Button button = new Button(this);
            button.setText(label);
            button.setTextColor(WHITE);
            button.setAllCaps(true);
            button.setTextSize(12);
            button.setBackground(createGhostDrawable());
            button.setOnClickListener(view -> openOnlinePage(label));
            grid.addView(button, new LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    dp(52)
            ));
            ((LinearLayout.LayoutParams) grid.getChildAt(grid.getChildCount() - 1).getLayoutParams())
                    .setMargins(0, 0, 0, dp(8));
        }
        parent.addView(grid);
    }

    private void addOnlinePageGrid(LinearLayout parent) {
        LinearLayout grid = new LinearLayout(this);
        grid.setOrientation(LinearLayout.VERTICAL);
        grid.setPadding(dp(20), 0, dp(20), dp(24));
        String[] labels = {"Home", "Churches", "Maps", "Gallery", "About", "Featured", "Sites"};
        for (String label : labels) {
            Button button = new Button(this);
            button.setText("Open online " + label);
            button.setTextColor(WHITE);
            button.setAllCaps(true);
            button.setTextSize(12);
            button.setBackground(createGhostDrawable());
            button.setOnClickListener(view -> openOnlinePage(label));
            LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    dp(52)
            );
            params.setMargins(0, 0, 0, dp(8));
            grid.addView(button, params);
        }
        parent.addView(grid);
    }

    private void addRouteMapLinkGrid(LinearLayout parent) {
        LinearLayout grid = new LinearLayout(this);
        grid.setOrientation(LinearLayout.VERTICAL);
        grid.setPadding(dp(20), 0, dp(20), dp(24));
        String[][] links = {
                {"Ambanza 1 ↔ 2 map", "https://maps.google.com/maps?saddr=6.919056578428789%2C125.42591531752493&daddr=6.977876694039686%2C125.38909844312654&output=embed"},
                {"Ambanza 1 ↔ 3 map", "https://maps.google.com/maps?saddr=6.919056578428789%2C125.42591531752493&daddr=6.973745392861361%2C125.38316990560031&output=embed"},
                {"Ambanza 1 ↔ 4 map", "https://maps.google.com/maps?saddr=6.919056578428789%2C125.42591531752493&daddr=6.959235037051937%2C125.39370456603127&output=embed"},
                {"Ambanza 1 ↔ 5 map", "https://maps.google.com/maps?saddr=6.919056578428789%2C125.42591531752493&daddr=6.958158549716391%2C125.34707810564069&output=embed"},
                {"Ambanza 2 ↔ 3 map", "https://maps.google.com/maps?saddr=6.977874323105057%2C125.38908197554066&daddr=6.973730170620579%2C125.3831716091618&output=embed"},
                {"Ambanza 2 ↔ 4 map", "https://maps.google.com/maps?saddr=6.977874323105057%2C125.38908197554066&daddr=6.9592393175917495%2C125.3937303887705&output=embed"},
                {"Ambanza 2 ↔ 5 map", "https://maps.google.com/maps?saddr=6.977874323105057%2C125.38908197554066&daddr=6.958144291083501%2C125.3471142876131&output=embed"},
                {"Ambanza 3 ↔ 4 map", "https://maps.google.com/maps?saddr=6.973732811422511%2C125.3831567297643&daddr=6.959242204365451%2C125.39372683842059&output=embed"},
                {"Ambanza 3 ↔ 5 map", "https://maps.google.com/maps?saddr=6.973732811422511%2C125.3831567297643&daddr=6.958144291083501%2C125.3471142876131&output=embed"},
                {"Ambanza 4 ↔ 5 map", "https://maps.google.com/maps?saddr=6.9592368794693416%2C125.39375097830249&daddr=6.958164782579593%2C125.34708582069076&output=embed"}
        };
        addMapLinkButtons(grid, links);
        parent.addView(grid);
    }

    private void addChurchMapLinkGrid(LinearLayout parent) {
        LinearLayout grid = new LinearLayout(this);
        grid.setOrientation(LinearLayout.VERTICAL);
        grid.setPadding(dp(20), 0, dp(20), dp(24));
        String[][] links = {
                {"Ambanza 1 location", "https://maps.google.com/maps?q=6.919026%2C125.425918&z=16&output=embed"},
                {"Ambanza 2 location", "https://maps.google.com/maps?q=6.977873%2C125.389106&z=16&output=embed"},
                {"Ambanza 3 location", "https://maps.google.com/maps?q=6.973775%2C125.3831793&z=16&output=embed"},
                {"Ambanza 4 location", "https://maps.google.com/maps?q=6.959238%2C125.393731&z=16&output=embed"},
                {"Ambanza 5 location", "https://maps.google.com/maps?q=6.9580878%2C125.3471006&z=16&output=embed"}
        };
        addMapLinkButtons(grid, links);
        parent.addView(grid);
    }

    private void addMapLinkButtons(LinearLayout grid, String[][] links) {
        for (String[] link : links) {
            Button button = new Button(this);
            button.setText(link[0]);
            button.setTextColor(WHITE);
            button.setAllCaps(true);
            button.setTextSize(12);
            button.setBackground(createGhostDrawable());
            button.setOnClickListener(view -> openUrl(link[1], link[0]));
            LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    dp(52)
            );
            params.setMargins(0, 0, 0, dp(8));
            grid.addView(button, params);
        }
    }

    private void openOnlinePage(String page) {
        String url;
        switch (page) {
            case "Churches":
                url = CHURCHES_URL;
                break;
            case "Maps":
                url = MAPS_URL;
                break;
            case "Gallery":
                url = GALLERY_URL;
                break;
            case "About":
                url = ABOUT_URL;
                break;
            case "Featured":
                url = LIVE_SITE + "featured";
                break;
            case "Sites":
                url = LIVE_SITE + "sites";
                break;
            case "Apps":
                url = LIVE_SITE + "apps";
                break;
            case "Source Code":
                url = LIVE_SITE + "code";
                break;
            default:
                url = LIVE_SITE;
                break;
        }
        openUrl(url, "Open " + page + " online");
    }

    private void openUrl(String url, String pageTitle) {
        Uri uri = Uri.parse(url);
        if (!"https".equalsIgnoreCase(uri.getScheme())) {
            Toast.makeText(this, "Only secure web links can open in the app.", Toast.LENGTH_LONG).show();
            return;
        }
        showInternalBrowser(uri.toString(), pageTitle);
    }

    private void showInternalBrowser(String url, String pageTitle) {
        releaseHeroVideo();
        destroyBrowser();
        currentPage = "Browser";
        pageContainer.removeAllViews();
        pageContainer.addView(createHeader());

        LinearLayout toolbar = new LinearLayout(this);
        toolbar.setGravity(Gravity.CENTER_VERTICAL);
        toolbar.setPadding(dp(8), dp(5), dp(8), dp(5));
        toolbar.setBackgroundColor(Color.rgb(28, 36, 44));

        TextView back = createBrowserControl("‹", "Back", view -> {
            if (browserWebView != null && browserWebView.canGoBack()) {
                browserWebView.goBack();
            } else {
                showPage("Home");
            }
        });
        toolbar.addView(back, new LinearLayout.LayoutParams(dp(42), dp(42)));

        browserPageTitle = createText(pageTitle, 13, WHITE, Gravity.CENTER_VERTICAL, true);
        browserPageTitle.setSingleLine(true);
        browserPageTitle.setEllipsize(android.text.TextUtils.TruncateAt.END);
        LinearLayout.LayoutParams titleParams = new LinearLayout.LayoutParams(
                0,
                LinearLayout.LayoutParams.WRAP_CONTENT,
                1
        );
        titleParams.setMargins(dp(8), 0, dp(4), 0);
        toolbar.addView(browserPageTitle, titleParams);
        toolbar.addView(createBrowserControl("↻", "Refresh", view -> {
            if (browserWebView != null) browserWebView.reload();
        }), new LinearLayout.LayoutParams(dp(42), dp(42)));
        toolbar.addView(createBrowserControl("⌂", "Home", view -> showPage("Home")),
                new LinearLayout.LayoutParams(dp(42), dp(42)));
        pageContainer.addView(toolbar);

        WebView webView = new WebView(this);
        browserWebView = webView;
        webView.setBackgroundColor(Color.WHITE);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setSupportMultipleWindows(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return blockUnsupportedScheme(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String targetUrl) {
                return blockUnsupportedScheme(Uri.parse(targetUrl));
            }

            @Override
            public void onPageStarted(WebView view, String targetUrl, Bitmap favicon) {
                updateBrowserTitle(view, pageTitle);
            }

            @Override
            public void onPageFinished(WebView view, String targetUrl) {
                updateBrowserTitle(view, pageTitle);
            }

            @Override
            public void onReceivedError(
                    WebView view,
                    WebResourceRequest request,
                    WebResourceError error
            ) {
                if (request.isForMainFrame()) {
                    if (browserPageTitle != null) browserPageTitle.setText("Page unavailable");
                    Toast.makeText(
                            MainActivity.this,
                            "The page could not load. Check your connection and refresh.",
                            Toast.LENGTH_LONG
                    ).show();
                }
            }
        });
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onReceivedTitle(WebView view, String title) {
                if (view == browserWebView && browserPageTitle != null
                        && title != null && !title.trim().isEmpty()) {
                    browserPageTitle.setText(title);
                }
            }
        });
        webView.setDownloadListener((downloadUrl, userAgent, contentDisposition, mimeType, contentLength) ->
                queueBrowserDownload(downloadUrl, userAgent, contentDisposition, mimeType)
        );
        pageContainer.addView(webView, new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                0,
                1
        ));
        pageContainer.addView(createBottomNavigation());
        webView.loadUrl(url);
    }

    private TextView createBrowserControl(String glyph, String description, View.OnClickListener listener) {
        TextView control = createText(glyph, 23, WHITE, Gravity.CENTER, true);
        control.setContentDescription(description);
        control.setBackground(createRoundedDrawable(CARD, Color.rgb(53, 66, 75), dp(21)));
        control.setOnClickListener(listener);
        return control;
    }

    private boolean blockUnsupportedScheme(Uri uri) {
        if ("https".equalsIgnoreCase(uri.getScheme())) return false;
        Toast.makeText(this, "This link cannot open inside the app.", Toast.LENGTH_LONG).show();
        return true;
    }

    private void updateBrowserTitle(WebView view, String fallbackTitle) {
        if (view != browserWebView || browserPageTitle == null) return;
        String title = view.getTitle();
        if (title == null || title.trim().isEmpty()) {
            String host = Uri.parse(view.getUrl()).getHost();
            title = host == null ? fallbackTitle : host;
        }
        browserPageTitle.setText(title);
    }

    private void queueBrowserDownload(
            String url,
            String userAgent,
            String contentDisposition,
            String mimeType
    ) {
        try {
            DownloadManager manager = (DownloadManager) getSystemService(DOWNLOAD_SERVICE);
            if (manager == null) throw new IllegalStateException("Download service is unavailable.");
            String fileName = URLUtil.guessFileName(url, contentDisposition, mimeType);
            DownloadManager.Request request = new DownloadManager.Request(Uri.parse(url));
            request.setTitle(fileName);
            request.setDescription("Downloading from DASSL Church");
            request.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
            request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, fileName);
            manager.enqueue(request);
            Toast.makeText(this, "Download started: " + fileName, Toast.LENGTH_LONG).show();
        } catch (RuntimeException exception) {
            android.util.Log.e("DASSL", "Could not start the in-app browser download.", exception);
            Toast.makeText(this, "Download could not start.", Toast.LENGTH_LONG).show();
        }
    }

    private void destroyBrowser() {
        if (browserWebView != null) {
            browserWebView.stopLoading();
            browserWebView.destroy();
            browserWebView = null;
        }
        browserPageTitle = null;
    }

    private GradientDrawable createGhostDrawable() {
        GradientDrawable drawable = new GradientDrawable();
        drawable.setColor(Color.TRANSPARENT);
        drawable.setStroke(dp(1), WHITE);
        drawable.setCornerRadius(0);
        return drawable;
    }

    private void addSectionTitle(LinearLayout parent, String title) {
        addText(parent, title, 22, WHITE, Gravity.START);
    }

    private void addCard(LinearLayout parent, String title, String body) {
        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setPadding(dp(18), dp(16), dp(18), dp(16));
        card.setBackgroundColor(CARD);
        addText(card, title, 18, WHITE, Gravity.START);
        addText(card, body, 14, MUTED, Gravity.START);
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
        );
        params.setMargins(dp(20), dp(6), dp(20), dp(10));
        parent.addView(card, params);
    }

    private void addText(LinearLayout parent, String text, float size, int color, int gravity) {
        TextView textView = new TextView(this);
        textView.setText(text);
        textView.setTextSize(size);
        textView.setTextColor(color);
        textView.setGravity(gravity);
        textView.setPadding(dp(20), dp(6), dp(20), dp(6));
        parent.addView(textView);
    }

    private String localTime() {
        java.text.SimpleDateFormat formatter = new java.text.SimpleDateFormat(
                "hh:mm:ss a",
                java.util.Locale.ENGLISH
        );
        formatter.setTimeZone(java.util.TimeZone.getTimeZone("Asia/Manila"));
        return formatter.format(new java.util.Date());
    }

    private String localDate() {
        java.text.SimpleDateFormat formatter = new java.text.SimpleDateFormat(
                "EEEE, MMMM d, yyyy",
                java.util.Locale.ENGLISH
        );
        formatter.setTimeZone(java.util.TimeZone.getTimeZone("Asia/Manila"));
        return formatter.format(new java.util.Date());
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }

    @Override
    public void onBackPressed() {
        if ("Browser".equals(currentPage) && browserWebView != null && browserWebView.canGoBack()) {
            browserWebView.goBack();
            return;
        }
        if (!"Home".equals(currentPage)) {
            showPage("Home");
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onDestroy() {
        clockHandler.removeCallbacks(announcementClockUpdater);
        releaseHeroVideo();
        destroyBrowser();
        imageExecutor.shutdownNow();
        super.onDestroy();
    }
}
