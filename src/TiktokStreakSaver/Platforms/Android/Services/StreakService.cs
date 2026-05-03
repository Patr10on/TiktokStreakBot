private async void StartWebViewAutomation()
{
    try
    {
        _friendsToProcess = _settingsService?.GetEnabledFriends() ?? new List<FriendConfig>();
        _currentFriendIndex = 0;
        _runResult = new StreakRunResult();

        if (_friendsToProcess.Count == 0)
        {
            CompleteService(false, "No friends configured");
            return;
        }

        UpdateNotification($"Starting... (0/{_friendsToProcess.Count})");

        // 1. Otomasyon scriptini oku ve temizle
        using var resourceStream = await FileSystem.OpenAppPackageFileAsync("tiktok_automation.js");
        using var reader = new StreamReader(resourceStream);
        this.BaseScript = await reader.ReadToEndAsync();
        
        // Gereksiz boşlukları ve yorum satırlarını temizle (JS enjeksiyonu için)
        this.BaseScript = string.Join("\n", this.BaseScript.Split('\n').Where(line => !line.TrimStart().StartsWith("//")));
        this.BaseScript = System.Text.RegularExpressions.Regex.Replace(this.BaseScript, @"\s+", " ");
        this.BaseScript = this.BaseScript.Trim();

        // 2. WebView Oluştur ve Ayarla
        _webView = new WebView(this);
        _webView.Settings.JavaScriptEnabled = true;
        _webView.Settings.DomStorageEnabled = true;
        _webView.Settings.DatabaseEnabled = true;
        _webView.Settings.CacheMode = CacheModes.Normal;

        // KRİTİK: Masaüstü (Windows Chrome) User Agent Tanımlaması
        _webView.Settings.UserAgentString = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

        // Zoom ve Görünüm Ayarları
        _webView.Settings.BuiltInZoomControls = false;
        _webView.Settings.DisplayZoomControls = false;
        _webView.Settings.SetSupportZoom(false);
        _webView.Settings.LoadWithOverviewMode = true;
        _webView.Settings.UseWideViewPort = true;

        // 3. Çerez (Cookie) Yönetimi
        var cookieManager = CookieManager.Instance;
        cookieManager?.SetAcceptCookie(true);
        cookieManager?.SetAcceptThirdPartyCookies(_webView, true);

        // 4. Bağlantıları Kur
        _webView.SetWebViewClient(new StreakWebViewClient(this));
        _webView.AddJavascriptInterface(new StreakJsInterface(this), "StreakApp");

        // 5. TikTok Mesajlar Sayfasını Yükle
        _webView.LoadUrl("https://www.tiktok.com/messages?lang=en");

        // Sayfa yüklenemezse diye 8 saniyelik bir kontrol mekanizması
        _mainHandler!.PostDelayed(() =>
        {
            if (_webView != null && (_webView.Url == null || !_webView.Url.Contains("tiktok.com/messages")))
            {
                _webView.LoadUrl("https://www.tiktok.com/messages?lang=en");
            }
        }, 8000);
    }
    catch (Exception ex)
    {
        CompleteService(false, $"Error starting WebView: {ex.Message}");
    }
}
