package org.dasslchurch.app;

import android.app.Activity;
import android.app.DownloadManager;
import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.AssetFileDescriptor;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.SurfaceTexture;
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
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.PopupMenu;
import android.widget.ScrollView;
import android.widget.TextView;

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
    private static final int CHARCOAL = Color.rgb(55, 63, 69);
    private static final int TEAL = Color.rgb(45, 98, 117);
    private static final int LIGHT_TEAL = Color.rgb(114, 184, 199);
    private static final int DARK = Color.rgb(29, 36, 40);
    private static final int CARD = Color.rgb(36, 43, 47);
    private static final int WHITE = Color.rgb(245, 247, 247);
    private static final int MUTED = Color.rgb(189, 198, 201);
    private static final String LIVE_SITE = "https://dasslweb.vercel.app/";
    private static final String CHURCHES_URL = "https://dasslweb.vercel.app/churches.html?dassl=d885270d2e1c7089936bef067b77bf7bef7ad01c51bde92218b0b936ec4c6acb";
    private static final String MAPS_URL = "https://dasslweb.vercel.app/maps.html?dassl=7c893cc3d863aa6bdc1c056e0aafca9eee8fde39f7afb9d3b601a35a9d425524";
    private static final String GALLERY_URL = "https://dasslweb.vercel.app/gallery.html?dassl=349aac186436f9380647ce83dce0fa7a4b9ca363e8f9f44bc499c25da4321c40";
    private static final String ABOUT_URL = "https://dasslweb.vercel.app/about.html?dassl=83914ee7f8f7cd07e178acecaedaea8f6c18b6c5252d7a4f269111301c5667be";

    private FrameLayout root;
    private LinearLayout pageContainer;
    private String currentPage = "Home";
    private MediaPlayer mediaPlayer;
    private TextureView heroTexture;
    private TextView galleryDownloadStatus;
    private TextView nativeGalleryStatus;
    private final ExecutorService imageExecutor = Executors.newFixedThreadPool(4);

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
        currentPage = page;
        pageContainer.removeAllViews();
        pageContainer.addView(createHeader());
        ScrollView scrollView = new ScrollView(this);
        scrollView.setFillViewport(true);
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
    }

    private LinearLayout createHeader() {
        LinearLayout header = new LinearLayout(this);
        header.setOrientation(LinearLayout.HORIZONTAL);
        header.setGravity(Gravity.CENTER_VERTICAL);
        header.setPadding(dp(12), dp(8), dp(8), dp(8));
        header.setBackgroundColor(CHARCOAL);

        ImageView logo = new ImageView(this);
        logo.setImageResource(R.drawable.church_logo);
        logo.setScaleType(ImageView.ScaleType.CENTER_CROP);
        header.addView(logo, new LinearLayout.LayoutParams(dp(48), dp(48)));

        TextView brand = new TextView(this);
        brand.setText("Davao Apo Sandawa\nSarili Langis Church");
        brand.setTextColor(WHITE);
        brand.setTextSize(12);
        brand.setPadding(dp(10), 0, dp(10), 0);
        LinearLayout.LayoutParams brandParams = new LinearLayout.LayoutParams(
                0,
                LinearLayout.LayoutParams.WRAP_CONTENT,
                1
        );
        header.addView(brand, brandParams);

        Button menu = new Button(this);
        menu.setText("☰");
        menu.setTextColor(WHITE);
        menu.setTextSize(24);
        menu.setAllCaps(false);
        menu.setBackgroundColor(CHARCOAL);
        menu.setOnClickListener(view -> showMenu(view));
        header.addView(menu, new LinearLayout.LayoutParams(dp(52), dp(52)));
        return header;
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
        popup.setOnMenuItemClickListener((MenuItem item) -> {
            openOnlinePage(item.getTitle().toString());
            return true;
        });
        popup.show();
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

        FrameLayout hero = new FrameLayout(this);
        hero.setMinimumHeight(dp(420));
        hero.setBackgroundColor(CHARCOAL);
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
        heroCopy.setPadding(dp(24), dp(50), dp(24), dp(50));
        addText(heroCopy, "Davao Apo Sandawa Sarili Langis Church", 12, LIGHT_TEAL, Gravity.CENTER);
        addText(heroCopy, "Gingharian Ka Manama", 38, WHITE, Gravity.CENTER);
        addText(heroCopy, "Madigar man kani to mga manubo, Gabata ka makkas ka balaod", 14, MUTED, Gravity.CENTER);
        hero.addView(heroCopy, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
        ));
        page.addView(hero);

        addSectionTitle(page, "Explore");
        addActionGrid(page, new String[]{"Churches", "Maps", "Gallery", "About", "Featured", "Sites"});
        addSectionTitle(page, "Online pages");
        addOnlinePageGrid(page);
        addSectionTitle(page, "Gallery downloads");
        addNativeGalleryButton(page);
        addGalleryDownloadButton(page);
        addSectionTitle(page, "Route map links");
        addRouteMapLinkGrid(page);
        addSectionTitle(page, "Church embedded maps");
        addChurchMapLinkGrid(page);
        addSectionTitle(page, "Local time");
        addText(page, localTime(), 28, WHITE, Gravity.CENTER);
        addText(page, localDate(), 13, MUTED, Gravity.CENTER);
        addSectionTitle(page, "Welcome");
        addCard(page, "Anna Man Langun Kag Kanda Kataluwan",
                "Asta Anna langun Kani Kalometan Pag Duwa-Duwa. Asal To Langun Kag Kangen Ka Manama Na Sabbad Butang Para Kanne Kato Ak Niko Kadigaran.");
        return page;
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
                url = LIVE_SITE + "featured.html";
                break;
            case "Sites":
                url = LIVE_SITE + "sites.html";
                break;
            default:
                url = LIVE_SITE;
                break;
        }
        openUrl(url, "Open " + page + " online");
    }

    private void openUrl(String url, String chooserTitle) {
        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
        startActivity(Intent.createChooser(intent, chooserTitle));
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
        if (!"Home".equals(currentPage)) {
            showPage("Home");
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onDestroy() {
        releaseHeroVideo();
        super.onDestroy();
    }
}
