// TikTok Message Automation Script - x3nc1 Modernized Edition (May 2026)
(function () {
    var userName = '[UserName]'.startsWith('@') ? '[UserName]'.substring(1) : '[UserName]';
    var message = '[Message]';
    var chatIndex = 0;
    var found = false;

    var log = function (msg) {
        if (typeof StreakApp !== 'undefined') { StreakApp.log("x3nc1_LOG: " + msg); }
        else { console.log(msg); }
    };

    // 1. Sohbet listesini bul (data-e2e="im-list-item" en güncel ve sabit etikettir)
    var findChatItems = function () {
        return document.querySelectorAll('[data-e2e="im-list-item"]');
    };

    var reportSuccess = function () {
        log('Mesaj başarıyla iletildi: ' + userName);
        if (typeof StreakApp !== 'undefined') StreakApp.onMessageSent(userName, true, '');
    };

    var reportError = function (errorMessage) {
        log('HATA: ' + errorMessage);
        if (typeof StreakApp !== 'undefined') StreakApp.onMessageSent(userName, false, errorMessage);
    };

    var sendMessage = function() {
        // Mesaj kutusunu bul (Draft.js veya standart contenteditable)
        var input = document.querySelector('[data-e2e="im-chat-input"] div[contenteditable="true"]') ||
                    document.querySelector('.public-DraftEditor-content') ||
                    document.querySelector('div[role="textbox"]');

        if (!input) {
            reportError('Mesaj kutusu bulunamadı (Input not found)');
            return;
        }

        log('Mesaj yazılıyor...');
        input.focus();
        // En sağlam yazı yazma yöntemi: insertText
        document.execCommand('insertText', false, message);

        setTimeout(function() {
            // Gönder butonu (data-e2e="im-send-button")
            var sendBtn = document.querySelector('[data-e2e="im-send-button"]') || 
                          document.querySelector('button[type="submit"]');

            if (sendBtn) {
                log('Gönderiliyor...');
                sendBtn.click();
                setTimeout(reportSuccess, 1000);
            } else {
                reportError('Gönder butonu bulunamadı');
            }
        }, 800);
    };

    var checkNextChat = function (chatItems) {
        if (chatIndex >= chatItems.length) {
            reportError('Kullanıcı listede bulunamadı: ' + userName);
            return;
        }

        var currentItem = chatItems[chatIndex];
        var itemText = currentItem.textContent.toLowerCase();

        // Kullanıcı adını item içinde ara
        if (itemText.includes(userName.toLowerCase())) {
            log('Hedef kullanıcı bulundu, sohbet açılıyor...');
            currentItem.click();
            found = true;
            
            // Sohbetin yüklenmesi için bekle ve mesaj at
            setTimeout(sendMessage, 2000);
        } else {
            chatIndex++;
            checkNextChat(chatItems);
        }
    };

    var init = function () {
        log('İşlem başlatıldı. Hedef: ' + userName);
        
        // Sayfanın yüklenmesi için başlangıç beklemesi
        setTimeout(function () {
            var chatItems = findChatItems();
            log('Bulunan sohbet sayısı: ' + chatItems.length);

            if (chatItems.length === 0) {
                // Alternatif bulucu: data-e2e değişmişse klasik listeleri dene
                chatItems = document.querySelectorAll('li[class*="ListItem"], div[class*="ChatItem"]');
            }

            if (chatItems.length === 0) {
                reportError('No chat items found (Hiç sohbet öğesi bulunamadı)');
                return;
            }

            checkNextChat(chatItems);
        }, 4000);
    };

    init();
})();
