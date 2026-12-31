import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:webview_flutter/webview_flutter.dart';
import 'package:webview_flutter_wkwebview/webview_flutter_wkwebview.dart';

const _websiteHost = 'dasslweb.vercel.app';
final _websiteUri = Uri.https(_websiteHost);

void main() {
  runApp(const DasslChurchApp());
}

class DasslChurchApp extends StatelessWidget {
  const DasslChurchApp({super.key});

  @override
  Widget build(BuildContext context) {
    const navy = Color(0xFF14243A);
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'DASSL Church',
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: navy),
        scaffoldBackgroundColor: const Color(0xFFF7F5F0),
        useMaterial3: true,
      ),
      home: const ChurchWebsitePage(),
    );
  }
}

class ChurchWebsitePage extends StatefulWidget {
  const ChurchWebsitePage({super.key});

  @override
  State<ChurchWebsitePage> createState() => _ChurchWebsitePageState();
}

class _ChurchWebsitePageState extends State<ChurchWebsitePage> {
  static const _gold = Color(0xFFC7A65A);
  late final WebViewController _controller;
  bool _isLoading = true;
  String? _loadError;

  @override
  void initState() {
    super.initState();
    _controller = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setNavigationDelegate(
        NavigationDelegate(
          onNavigationRequest: _handleNavigationRequest,
          onPageStarted: (_) {
            if (!mounted) return;
            setState(() {
              _isLoading = true;
              _loadError = null;
            });
          },
          onPageFinished: (_) {
            if (!mounted) return;
            setState(() => _isLoading = false);
          },
          onWebResourceError: (error) {
            if (error.isForMainFrame == false || !mounted) return;
            setState(() {
              _isLoading = false;
              _loadError = error.description;
            });
          },
        ),
      )
      ..loadRequest(_websiteUri);

    final platformController = _controller.platform;
    if (platformController is WebKitWebViewController) {
      unawaited(
        platformController.setAllowsBackForwardNavigationGestures(true),
      );
    }
  }

  NavigationDecision _handleNavigationRequest(NavigationRequest request) {
    if (!request.isMainFrame) return NavigationDecision.navigate;

    final uri = Uri.tryParse(request.url);
    if (uri == null) return NavigationDecision.prevent;

    if (uri.scheme == 'https' && uri.host == _websiteHost) {
      return NavigationDecision.navigate;
    }

    if (uri.scheme == 'http' || uri.scheme == 'https') {
      unawaited(_openExternalLink(uri));
    }
    return NavigationDecision.prevent;
  }

  Future<void> _openExternalLink(Uri uri) async {
    try {
      final opened = await launchUrl(
        uri,
        mode: LaunchMode.externalApplication,
      );
      if (!opened && mounted) {
        _showLinkError();
      }
    } on PlatformException {
      if (mounted) _showLinkError();
    }
  }

  void _showLinkError() {
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Unable to open this link.')),
    );
  }

  void _retry() {
    setState(() {
      _isLoading = true;
      _loadError = null;
    });
    _controller.reload();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Stack(
        children: [
          WebViewWidget(controller: _controller),
          if (_isLoading)
            Center(
              child: CircularProgressIndicator(
                color: _gold,
                semanticsLabel: 'Loading DASSL Church',
              ),
            ),
          if (_loadError case final error?)
            Positioned.fill(
              child: ColoredBox(
                color: const Color(0xF0F7F5F0),
                child: Center(
                  child: Card(
                    margin: const EdgeInsets.all(24),
                    child: ConstrainedBox(
                      constraints: const BoxConstraints(maxWidth: 340),
                      child: Padding(
                        padding: const EdgeInsets.all(28),
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            const Icon(
                              Icons.wifi_off_rounded,
                              color: Color(0xFF9C7A33),
                              size: 38,
                            ),
                            const SizedBox(height: 16),
                            Text(
                              "Can't connect",
                              style: Theme.of(context).textTheme.titleLarge,
                            ),
                            const SizedBox(height: 8),
                            Text(
                              error,
                              textAlign: TextAlign.center,
                              style: Theme.of(context).textTheme.bodyMedium,
                            ),
                            const SizedBox(height: 20),
                            FilledButton(
                              onPressed: _retry,
                              child: const Text('Try again'),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}
