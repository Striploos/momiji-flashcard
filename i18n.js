/* =========================================================================
   Momiji FlashCard i18n — Détection automatique + 30 langues mondiales (avec RTL)
   Langues : fr, en, es, de, it, pt, nl, pl, ru, uk, tr, ar, he, zh, zh-TW,
             ja, ko, hi, sv, da, no, fi, cs, el, ro, hu, vi, th, id, ca
   ========================================================================= */
(function () {
  const STORAGE_KEY = 'nojiflow_lang';
  const LANG_META = {
    fr: { native: 'Français', locale: 'fr-FR', short: 'FR', rtl: false, days: ['L', 'M', 'M', 'J', 'V', 'S', 'D'], title: 'Momiji FlashCard — Flashcards & Répétition Espacée' },
    en: { native: 'English', locale: 'en-US', short: 'EN', rtl: false, days: ['M', 'T', 'W', 'T', 'F', 'S', 'S'], title: 'Momiji FlashCard — Flashcards & Spaced Repetition' },
    es: { native: 'Español', locale: 'es-ES', short: 'ES', rtl: false, days: ['L', 'M', 'X', 'J', 'V', 'S', 'D'], title: 'Momiji FlashCard — Tarjetas y Repetición Espaciada' },
    de: { native: 'Deutsch', locale: 'de-DE', short: 'DE', rtl: false, days: ['M', 'D', 'M', 'D', 'F', 'S', 'S'], title: 'Momiji FlashCard — Karteikarten & Spaced Repetition' },
    it: { native: 'Italiano', locale: 'it-IT', short: 'IT', rtl: false, days: ['L', 'M', 'M', 'G', 'V', 'S', 'D'], title: 'Momiji FlashCard — Flashcard e Ripetizione Dilazionata' },
    pt: { native: 'Português', locale: 'pt-PT', short: 'PT', rtl: false, days: ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'], title: 'Momiji FlashCard — Flashcards e Repetição Espaçada' },
    nl: { native: 'Nederlands', locale: 'nl-NL', short: 'NL', rtl: false, days: ['M', 'D', 'W', 'D', 'V', 'Z', 'Z'], title: 'Momiji FlashCard — Flashcards & Gespreide Herhaling' },
    pl: { native: 'Polski', locale: 'pl-PL', short: 'PL', rtl: false, days: ['P', 'W', 'Ś', 'C', 'P', 'S', 'N'], title: 'Momiji FlashCard — Fiszki i Powtórki' },
    ru: { native: 'Русский', locale: 'ru-RU', short: 'RU', rtl: false, days: ['П', 'В', 'С', 'Ч', 'П', 'С', 'В'], title: 'Momiji FlashCard — Карточки и интервальное повторение' },
    uk: { native: 'Українська', locale: 'uk-UA', short: 'UK', rtl: false, days: ['П', 'В', 'С', 'Ч', 'П', 'С', 'Н'], title: 'Momiji FlashCard — Картки та інтервальне повторення' },
    tr: { native: 'Türkçe', locale: 'tr-TR', short: 'TR', rtl: false, days: ['P', 'S', 'Ç', 'P', 'C', 'C', 'P'], title: 'Momiji FlashCard — Bilgi Kartları ve Aralıklı Tekrar' },
    ar: { native: 'العربية', locale: 'ar-SA', short: 'AR', rtl: true, days: ['ن', 'ث', 'ر', 'خ', 'ج', 'س', 'ح'], title: 'Momiji FlashCard — بطاقات المراجعة والتكرار المتباعد' },
    he: { native: 'עברית', locale: 'he-IL', short: 'HE', rtl: true, days: ['ב', 'ג', 'ד', 'ה', 'ו', 'ש', 'א'], title: 'Momiji FlashCard — כרטיסיות וחזרה מרווחת' },
    zh: { native: '中文 (简体)', locale: 'zh-CN', short: 'ZH', rtl: false, days: ['一', '二', '三', '四', '五', '六', '日'], title: 'Momiji FlashCard — 闪卡与间隔重复' },
    'zh-TW': { native: '繁體中文', locale: 'zh-TW', short: 'TW', rtl: false, days: ['一', '二', '三', '四', '五', '六', '日'], title: 'Momiji FlashCard — 閃卡與間隔重複' },
    ja: { native: '日本語', locale: 'ja-JP', short: 'JA', rtl: false, days: ['月', '火', '水', '木', '金', '土', '日'], title: 'Momiji FlashCard — フラッシュカード・間隔反復' },
    ko: { native: '한국어', locale: 'ko-KR', short: 'KO', rtl: false, days: ['월', '화', '수', '목', '금', '토', '일'], title: 'Momiji FlashCard — 플래시카드 & 간격 반복' },
    hi: { native: 'हिन्दी', locale: 'hi-IN', short: 'HI', rtl: false, days: ['सो', 'मं', 'बु', 'गु', 'शु', 'श', 'र'], title: 'Momiji FlashCard — फ़्लैशकार्ड और पुनरावृत्ति' },
    sv: { native: 'Svenska', locale: 'sv-SE', short: 'SV', rtl: false, days: ['M', 'T', 'O', 'T', 'F', 'L', 'S'], title: 'Momiji FlashCard — Flashcards & Spaced Repetition' },
    da: { native: 'Dansk', locale: 'da-DK', short: 'DA', rtl: false, days: ['M', 'T', 'O', 'T', 'F', 'L', 'S'], title: 'Momiji FlashCard — Flashcards & Spaced Repetition' },
    no: { native: 'Norsk', locale: 'nb-NO', short: 'NO', rtl: false, days: ['M', 'T', 'O', 'T', 'F', 'L', 'S'], title: 'Momiji FlashCard — Flashcards & Spaced Repetition' },
    fi: { native: 'Suomi', locale: 'fi-FI', short: 'FI', rtl: false, days: ['M', 'T', 'K', 'T', 'P', 'L', 'S'], title: 'Momiji FlashCard — Muistikortit ja kertaus' },
    cs: { native: 'Čeština', locale: 'cs-CZ', short: 'CS', rtl: false, days: ['P', 'Ú', 'S', 'Č', 'P', 'S', 'N'], title: 'Momiji FlashCard — Kartičky a opakování' },
    el: { native: 'Ελληνικά', locale: 'el-GR', short: 'EL', rtl: false, days: ['Δ', 'Τ', 'Τ', 'Π', 'Π', 'Σ', 'Κ'], title: 'Momiji FlashCard — Κάρτες μελέτης' },
    ro: { native: 'Română', locale: 'ro-RO', short: 'RO', rtl: false, days: ['L', 'M', 'M', 'J', 'V', 'S', 'D'], title: 'Momiji FlashCard — Cartonașe și repetiție spațiată' },
    hu: { native: 'Magyar', locale: 'hu-HU', short: 'HU', rtl: false, days: ['H', 'K', 'S', 'C', 'P', 'S', 'V'], title: 'Momiji FlashCard — Tanulókártyák' },
    vi: { native: 'Tiếng Việt', locale: 'vi-VN', short: 'VI', rtl: false, days: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'], title: 'Momiji FlashCard — Thẻ ghi nhớ & Lặp lại ngắt quãng' },
    th: { native: 'ไทย', locale: 'th-TH', short: 'TH', rtl: false, days: ['จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส', 'อา'], title: 'Momiji FlashCard — แฟลชการ์ดและทบทวนแบบเว้นระยะ' },
    id: { native: 'Bahasa Indonesia', locale: 'id-ID', short: 'ID', rtl: false, days: ['S', 'S', 'R', 'K', 'J', 'S', 'M'], title: 'Momiji FlashCard — Kartu Belajar & Pengulangan' },
    ca: { native: 'Català', locale: 'ca-ES', short: 'CA', rtl: false, days: ['Dl', 'Dt', 'Dc', 'Dj', 'Dv', 'Ds', 'Dg'], title: 'Momiji FlashCard — Targetes i Repetició Espaiada' },
  };
  const SUPPORTED = Object.keys(LANG_META);
  const TARGETS = SUPPORTED.filter((k) => k !== 'fr'); // 29 langues cibles dans l'ordre exact ci-dessus

  function detectDeviceLang() {
    const candidates = [];
    try {
      if (Array.isArray(navigator.languages)) candidates.push(...navigator.languages);
      if (navigator.language) candidates.push(navigator.language);
    } catch (e) {}
    for (const raw of candidates) {
      const norm = String(raw || '').toLowerCase().replace('_', '-');
      if (norm === 'zh-tw' || norm === 'zh-hk' || norm === 'zh-mo' || norm.startsWith('zh-hant')) return 'zh-TW';
      const base = norm.split('-')[0];
      if (base === 'nb' || base === 'nn') return 'no';
      if (base === 'iw') return 'he';
      if (base === 'in') return 'id';
      if (SUPPORTED.includes(base)) return base;
    }
    return 'en';
  }

  let pref = 'auto';
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'auto' || SUPPORTED.includes(saved)) pref = saved;
  } catch (e) {}
  let activeLang = pref === 'auto' ? detectDeviceLang() : pref;

  // Table compacte : clé FR -> tableau aligné sur TARGETS (29 langues)
  // Ordre : en, es, de, it, pt, nl, pl, ru, uk, tr, ar, he, zh, zh-TW, ja, ko, hi, sv, da, no, fi, cs, el, ro, hu, vi, th, id, ca
  const T = {
    'Aller au contenu principal': ['Skip to main content','Ir al contenido principal','Zum Hauptinhalt springen','Vai al contenuto principale','Ir para o conteúdo principal','Naar hoofdinhoud','Przejdź do treści','К основному содержанию','До основного вмісту','Ana içeriğe geç','انتقل إلى المحتوى الرئيسي','דלג לתוכן הראשי','跳至主要内容','跳至主要內容','メインコンテンツへ','본문으로 건너뛰기','मुख्य सामग्री पर जाएं','Hoppa till innehåll','Spring til indhold','Hopp til innhold','Siirry sisältöön','Přejít na obsah','Μετάβαση στο περιεχόμενο','Sari la conținut','Ugrás a tartalomra','Bỏ qua tới nội dung','ข้ามไปยังเนื้อหาหลัก','Lompat ke konten utama','Vés al contingut principal'],
    'aujourd’hui': ['today','hoy','heute','oggi','hoje','vandaag','dzisiaj','сегодня','сьогодні','bugün','اليوم','היום','今天','今天','今日','오늘','आज','idag','i dag','i dag','tänään','dnes','σήμερα','azi','ma','hôm nay','วันนี้','hari ini','avui'],
    'Aujourd’hui': ['Today','Hoy','Heute','Oggi','Hoje','Vandaag','Dzisiaj','Сегодня','Сьогодні','Bugün','اليوم','היום','今天','今天','今日','오늘','आज','Idag','I dag','I dag','Tänään','Dnes','Σήμερα','Azi','Ma','Hôm nay','วันนี้','Hari ini','Avui'],
    'j': ['d','d','T','g','d','d','d','д','д','g','ي','י','天','天','日','일','दि','d','d','d','pv','d','η','z','n','ng','ว','h','d'],
    'App PC': ['Desktop App','App PC','Desktop-App','App PC','App PC','Desktop-app','Aplikacja PC','Приложение ПК','Додаток ПК','PC Uygulaması','تطبيق الكمبيوتر','אפליקציית מחשב','桌面应用','桌面應用','PCアプリ','PC 앱','पीसी ऐप','Datorapp','PC-app','PC-app','Työpöytäsovellus','Aplikace PC','Εφαρμογή PC','Aplicație PC','Asztali app','Ứng dụng PC','แอปคอมพิวเตอร์','Aplikasi PC','App PC'],
    'Importer un CSV': ['Import CSV','Importar CSV','CSV importieren','Importa CSV','Importar CSV','CSV importeren','Importuj CSV','Импорт CSV','Імпорт CSV','CSV içe aktar','استيراد CSV','ייבא CSV','导入 CSV','匯入 CSV','CSVを読み込む','CSV 가져오기','CSV आयात करें','Importera CSV','Importér CSV','Importer CSV','Tuo CSV','Importovat CSV','Εισαγωγή CSV','Importă CSV','CSV importálása','Nhập CSV','นำเข้า CSV','Impor CSV','Importar CSV'],
    'Connexion': ['Sign in','Iniciar sesión','Anmelden','Accedi','Entrar','Inloggen','Zaloguj się','Войти','Увійти','Giriş yap','تسجيل الدخول','התחבר','登录','登入','ログイン','로그인','साइन इन','Logga in','Log ind','Logg inn','Kirjaudu','Přihlásit se','Σύνδεση','Conectare','Bejelentkezés','Đăng nhập','เข้าสู่ระบบ','Masuk','Inicia sessió'],
    'Accueil': ['Home','Inicio','Start','Home','Início','Start','Start','Главная','Головна','Ana sayfa','الرئيسية','בית','首页','首頁','ホーム','홈','होम','Hem','Hjem','Hjem','Etusivu','Domů','Αρχική','Acasă','Kezdőlap','Trang chủ','หน้าแรก','Beranda','Inici'],
    'Retour': ['Back','Volver','Zurück','Indietro','Voltar','Terug','Wstecz','Назад','Назад','Geri','رجوع','חזור','返回','返回','戻る','뒤로','वापस','Tillbaka','Tilbage','Tilbake','Takaisin','Zpět','Πίσω','Înapoi','Vissza','Quay lại','กลับ','Kembali','Enrere'],
    'Quitter': ['Exit','Salir','Beenden','Esci','Sair','Sluiten','Wyjdź','Выйти','Вийти','Çıkış','خروج','יציאה','退出','退出','終了','나가기','बाहर निकलें','Avsluta','Afslut','Avslutt','Poistu','Odejít','Έξοδος','Ieșire','Kilépés','Thoát','ออก','Keluar','Surt'],
    'Fermer': ['Close','Cerrar','Schließen','Chiudi','Fechar','Sluiten','Zamknij','Закрыть','Закрити','Kapat','إغلاق','סגור','关闭','關閉','閉じる','닫기','बंद करें','Stäng','Luk','Lukk','Sulje','Zavřít','Κλείσιμο','Închide','Bezárás','Đóng','ปิด','Tutup','Tanca'],
    'Annuler': ['Cancel','Cancelar','Abbrechen','Annulla','Cancelar','Annuleren','Anuluj','Отмена','Скасувати','İptal','إلغاء','ביטול','取消','取消','キャンセル','취소','रद्द करें','Avbryt','Annuller','Avbryt','Peruuta','Zrušit','Ακύρωση','Anulează','Mégse','Hủy','ยกเลิก','Batal','Cancel·la'],
    'Enregistrer': ['Save','Guardar','Speichern','Salva','Guardar','Opslaan','Zapisz','Сохранить','Зберегти','Kaydet','حفظ','שמור','保存','儲存','保存','저장','सहेजें','Spara','Gem','Lagre','Tallenna','Uložit','Αποθήκευση','Salvează','Mentés','Lưu','บันทึก','Simpan','Desa'],
    'Confirmer': ['Confirm','Confirmar','Bestätigen','Conferma','Confirmar','Bevestigen','Potwierdź','Подтвердить','Підтвердити','Onayla','تأكيد','אשר','确认','確認','確認','확인','पुष्टि करें','Bekräfta','Bekræft','Bekreft','Vahvista','Potvrdit','Επιβεβαίωση','Confirmă','Megerősítés','Xác nhận','ยืนยัน','Konfirmasi','Confirma'],
    'Supprimer': ['Delete','Eliminar','Löschen','Elimina','Eliminar','Verwijderen','Usuń','Удалить','Видалити','Sil','حذف','מחק','删除','刪除','削除','삭제','हटाएं','Ta bort','Slet','Slett','Poista','Smazat','Διαγραφή','Șterge','Törlés','Xóa','ลบ','Hapus','Elimina'],
    'Copier': ['Copy','Copiar','Kopieren','Copia','Copiar','Kopiëren','Kopiuj','Копировать','Копіювати','Kopyala','نسخ','העתק','复制','複製','コピー','복사','कॉपी','Kopiera','Kopiér','Kopier','Kopioi','Kopírovat','Αντιγραφή','Copiază','Másolás','Sao chép','คัดลอก','Salin','Copia'],
    'Copié': ['Copied','Copiado','Kopiert','Copiato','Copiado','Gekopieerd','Skopiowano','Скопировано','Скопійовано','Kopyalandı','تم النسخ','הועתק','已复制','已複製','コピーしました','복사됨','कॉपी किया गया','Kopierad','Kopieret','Kopiert','Kopioitu','Zkopírováno','Αντιγράφηκε','Copiat','Másolva','Đã sao chép','คัดลอกแล้ว','Disalin','Copiat'],
    'Envoyer': ['Send','Enviar','Senden','Invia','Enviar','Verzenden','Wyślij','Отправить','Надіслати','Gönder','إرسال','שלח','发送','傳送','送信','보내기','भेजें','Skicka','Send','Send','Lähetä','Odeslat','Αποστολή','Trimite','Küldés','Gửi','ส่ง','Kirim','Envia'],
    'Télécharger': ['Download','Descargar','Herunterladen','Scarica','Descarregar','Downloaden','Pobierz','Скачать','Завантажити','İndir','تنزيل','הורד','下载','下載','ダウンロード','다운로드','डाउनलोड','Ladda ner','Download','Last ned','Lataa','Stáhnout','Λήψη','Descarcă','Letöltés','Tải xuống','ดาวน์โหลด','Unduh','Descarrega'],
    'Contact': ['Contact','Contacto','Kontakt','Contatto','Contacto','Contact','Kontakt','Контакты','Контакти','İletişim','اتصل بنا','צור קשר','联系我们','聯絡我們','お問い合わせ','문의하기','संपर्क','Kontakt','Kontakt','Kontakt','Yhteystiedot','Kontakt','Επικοινωνία','Contact','Kapcsolat','Liên hệ','ติดต่อ','Kontak','Contacte'],
    'Confidentialité & RGPD': ['Privacy & GDPR','Privacidad y RGPD','Datenschutz & DSGVO','Privacy e GDPR','Privacidade e RGPD','Privacy & AVG','Prywatność i RODO','Конфиденциальность','Конфіденційність','Gizlilik ve KVKK','الخصوصية والبيانات','פרטיות','隐私与数据保护','隱私與資料保護','プライバシー','개인정보 보호','गोपनीयता','Integritet & GDPR','Privatliv & GDPR','Personvern','Tietosuoja','Soukromí a GDPR','Απόρρητο','Confidențialitate','Adatvédelem','Quyền riêng tư','ความเป็นส่วนตัว','Privasi','Privacitat i RGPD'],
    'Page légale': ['Legal page','Página legal','Rechtliches','Pagina legale','Página legal','Juridisch','Informacje prawne','Правовая страница','Правова сторінка','Yasal sayfa','الصفحة القانونية','עמוד משפטי','法律声明','法律聲明','法的情報','법적 고지','कानूनी जानकारी','Juridisk sida','Juridisk side','Juridisk side','Oikeudelliset tiedot','Právní informace','Νομικά','Pagină legală','Jogi oldal','Trang pháp lý','ข้อมูลทางกฎหมาย','Halaman legal','Pàgina legal'],
    'Page légale complète': ['Full legal page','Página legal completa','Vollständige Datenschutzseite','Pagina legale completa','Página legal completa','Volledige juridische pagina','Pełna strona prawna','Полная правовая страница','Повна правова сторінка','Tam yasal sayfa','الصفحة القانونية الكاملة','דף משפטי מלא','完整法律页面','完整法律頁面','法的情報の全文','전체 법적 고지','पूर्ण कानूनी पृष्ठ','Fullständig juridisk sida','Fuld juridisk side','Full juridisk side','Koko tietosuojasivu','Úplná právní stránka','Πλήρης νομική σελίδα','Pagină legală completă','Teljes jogi oldal','Trang pháp lý đầy đủ','หน้ากฎหมายฉบับเต็ม','Halaman legal lengkap','Pàgina legal completa'],

    // Tableau de bord
    'Reprendre': ['Continue','Retomar','Fortsetzen','Riprendi','Retomar','Hervatten','Wznów','Продолжить','Продовжити','Devam et','متابعة','המשך','继续学习','繼續學習','再開する','이어하기','जारी रखें','Fortsätt','Fortsæt','Fortsett','Jatka','Pokračovat','Συνέχεια','Continuă','Folytatás','Tiếp tục','เรียนต่อ','Lanjutkan','Reprèn'],
    'Paquet en cours': ['Up next','Mazo actual','Aktueller Stapel','Mazzo in corso','Baralho atual','Huidige set','Bieżąca talia','Текущая колода','Поточна колода','Güncel deste','المجموعة الحالية','חפיסה נוכחית','当前卡组','目前卡組','現在のデッキ','진행 중인 덱','वर्तमान डेक','Nästa kortlek','Aktuelt sæt','Aktuell kortstokk','Nykyinen pakka','Aktuální balíček','Τρέχουσα τράπουλα','Pachet curent','Aktuális pakli','Bộ thẻ hiện tại','ชุดการ์ดปัจจุบัน','Dek saat ini','Paquet en curs'],
    'Reprendre la révision': ['Resume study','Retomar repaso','Lernen fortsetzen','Riprendi ripasso','Retomar revisão','Oefenen hervatten','Wznów naukę','Продолжить изучение','Продовжити навчання','Çalışmaya devam et','متابعة المراجعة','המשך ללמוד','继续复习','繼續複習','復習を再開','복습 이어하기','अध्ययन जारी रखें','Fortsätt öva','Fortsæt øvelse','Fortsett øving','Jatka opiskelua','Pokračovat v učení','Συνέχεια μελέτης','Reia recapitularea','Tanulás folytatása','Tiếp tục ôn tập','ทบทวนต่อ','Lanjut belajar','Reprèn el repàs'],
    'Voir les cartes': ['View cards','Ver tarjetas','Karten ansehen','Vedi carte','Ver cartões','Kaarten bekijken','Zobacz fiszki','Смотреть карточки','Переглянути картки','Kartları gör','عرض البطاقات','הצג כרטיסיות','查看卡片','查看卡片','カードを見る','카드 보기','कार्ड देखें','Visa kort','Se kort','Vis kort','Näytä kortit','Zobrazit karty','Προβολή καρτών','Vezi cartonașele','Kártyák megtekintése','Xem thẻ','ดูการ์ด','Lihat kartu','Mostra les targetes'],
    'Tout est à jour': ['All caught up','Todo al día','Alles erledigt','Tutto aggiornato','Tudo em dia','Helemaal bij','Wszystko gotowe','Всё изучено','Усе вивчено','Her şey tamam','كل شيء محدّث','הכל מעודכן','全部已完成','全部已完成','すべて完了','모두 완료','सब अद्यतित है','Allt klart','Alt er opdateret','Alt er oppdatert','Kaikki ajan tasalla','Vše hotovo','Όλα έτοιμα','Totul la zi','Minden kész','Đã hoàn thành','ทบทวนครบแล้ว','Semua selesai','Tot al dia'],
    'Rien à réviser pour aujourd’hui': ['Nothing left to review today','Nada por repasar hoy','Heute nichts mehr zu lernen','Niente da ripassare oggi','Nada para rever hoje','Vandaag niets te herhalen','Nic do powtórki na dziś','На сегодня повторений нет','На сьогодні повторень немає','Bugün tekrar edilecek kart yok','لا توجد مراجعات لليوم','אין מה לתרגל היום','今天没有需要复习的卡片','今天沒有需要複習的卡片','今日の復習はありません','오늘 복습할 카드가 없습니다','आज दोहराने के लिए कुछ नहीं','Inget mer att repetera idag','Intet at repetere i dag','Ingenting å repetere i dag','Ei kerrattavaa tänään','Dnes není co opakovat','Τίποτα για επανάληψη σήμερα','Nimic de recapitulat azi','Ma nincs mit ismételni','Không còn thẻ nào hôm nay','ไม่มีการ์ดที่ต้องทบทวนวันนี้','Tidak ada yang perlu diulang hari ini','Res per repassar avui'],
    'Vos paquets': ['Your decks','Tus mazos','Deine Stapel','I tuoi mazzi','Os seus baralhos','Jouw sets','Twoje talie','Ваши колоды','Ваші колоди','Desteleriniz','مجموعاتك','החפיסות שלך','我的卡组','我的卡組','あなたのデッキ','내 덱','आपके डेक','Dina kortlekar','Dine sæt','Dine kortstokker','Pakkasi','Vaše balíčky','Οι τράπουλές σας','Pachetele tale','Paklijaid','Bộ thẻ của bạn','ชุดการ์ดของคุณ','Dek Anda','Els teus paquets'],
    'Générer avec l’IA': ['Generate with AI','Generar con IA','Mit KI erstellen','Genera con IA','Gerar com IA','Genereren met AI','Generuj z AI','Создать с ИИ','Створити з ШІ','YZ ile oluştur','إنشاء بالذكاء الاصطناعي','צור עם בינה מלאכותית','用 AI 生成','用 AI 生成','AIで作成','AI로 생성','AI से बनाएं','Skapa med AI','Generer med AI','Generer med KI','Luo tekoälyllä','Vytvořit s AI','Δημιουργία με AI','Generează cu AI','Létrehozás AI-val','Tạo bằng AI','สร้างด้วย AI','Buat dengan AI','Genera amb IA'],
    'Ajouter une carte': ['Add card','Añadir tarjeta','Karte hinzufügen','Aggiungi carta','Adicionar cartão','Kaart toevoegen','Dodaj fiszkę','Добавить карточку','Додати картку','Kart ekle','إضافة بطاقة','הוסף כרטיסייה','添加卡片','新增卡片','カードを追加','카드 추가','कार्ड जोड़ें','Lägg till kort','Tilføj kort','Legg til kort','Lisää kortti','Přidat kartu','Προσθήκη κάρτας','Adaugă cartonaș','Kártya hozzáadása','Thêm thẻ','เพิ่มการ์ด','Tambah kartu','Afegeix targeta'],
    'Plus': ['More','Más','Mehr','Altro','Mais','Meer','Więcej','Ещё','Ще','Daha fazla','المزيد','עוד','更多','更多','その他','더보기','अधिक','Mer','Mere','Mer','Lisää','Více','Περισσότερα','Mai mult','Több','Thêm','เพิ่มเติม','Lainnya','Més'],
    'Créer un dossier': ['Create folder','Crear carpeta','Ordner erstellen','Crea cartella','Criar pasta','Map maken','Utwórz folder','Создать папку','Створити папку','Klasör oluştur','إنشاء مجلد','צור תיקייה','创建文件夹','建立資料夾','フォルダを作成','폴더 만들기','फ़ोल्डर बनाएं','Skapa mapp','Opret mappe','Opprett mappe','Luo kansio','Vytvořit složku','Δημιουργία φακέλου','Creează folder','Mappa létrehozása','Tạo thư mục','สร้างโฟลเดอร์','Buat folder','Crea carpeta'],
    'Créer un paquet': ['Create deck','Crear mazo','Stapel erstellen','Crea mazzo','Criar baralho','Set maken','Utwórz talię','Создать колоду','Створити колоду','Deste oluştur','إنشاء مجموعة','צור חפיסה','创建卡组','建立卡組','デッキを作成','덱 만들기','डेक बनाएं','Skapa kortlek','Opret sæt','Opprett kortstokk','Luo pakka','Vytvořit balíček','Δημιουργία τράπουλας','Creează pachet','Pakli létrehozása','Tạo bộ thẻ','สร้างชุดการ์ด','Buat dek','Crea paquet'],
    'À jour': ['Up to date','Al día','Aktuell','Aggiornato','Em dia','Bijgewerkt','Aktualna','Готово','Готово','Güncel','محدّث','מעודכן','已完成','已完成','完了','완료','अद्यतित','Klar','Opdateret','Oppdatert','Ajan tasalla','Hotovo','Ενημερωμένο','La zi','Kész','Đã xong','ครบแล้ว','Selesai','Al dia'],
    'Paquet vide': ['Empty deck','Mazo vacío','Leerer Stapel','Mazzo vuoto','Baralho vazio','Lege set','Pusta talia','Пустая колода','Порожня колода','Boş deste','مجموعة فارغة','חפיסה ריקה','空卡组','空卡組','空のデッキ','빈 덱','खाली डेक','Tom kortlek','Tomt sæt','Tom kortstokk','Tyhjä pakka','Prázdný balíček','Κενή τράπουλα','Pachet gol','Üres pakli','Bộ thẻ trống','ชุดการ์ดว่าง','Dek kosong','Paquet buit'],
    'Partagé': ['Shared','Compartido','Geteilt','Condiviso','Partilhado','Gedeeld','Udostępniona','Общая','Спільна','Paylaşılan','مشتركة','משותפת','共享','共享','共有','공유됨','साझा','Delad','Delt','Delt','Jaettu','Sdílený','Κοινόχρηστη','Partajat','Megosztott','Đã chia sẻ','แชร์แล้ว','Dibagikan','Compartit'],
    'Paquet partagé': ['Shared deck','Mazo compartido','Geteilter Stapel','Mazzo condiviso','Baralho partilhado','Gedeelde set','Udostępniona talia','Общая колода','Спільна колода','Paylaşılan deste','مجموعة مشتركة','חפיסה משותפת','共享卡组','共享卡組','共有デッキ','공유 덱','साझा डेक','Delad kortlek','Delt sæt','Delt kortstokk','Jaettu pakka','Sdílený balíček','Κοινόχρηστη τράπουλα','Pachet partajat','Megosztott pakli','Bộ thẻ chia sẻ','ชุดการ์ดที่แชร์','Dek bersama','Paquet compartit'],
    'Paquet': ['Deck','Mazo','Stapel','Mazzo','Baralho','Set','Talia','Колода','Колода','Deste','مجموعة','חפיסה','卡组','卡組','デッキ','덱','डेक','Kortlek','Sæt','Kortstokk','Pakka','Balíček','Τράπουλα','Pachet','Pakli','Bộ thẻ','ชุดการ์ด','Dek','Paquet'],
    'Carte': ['Card','Tarjeta','Karte','Carta','Cartão','Kaart','Fiszka','Карточка','Картка','Kart','بطاقة','כרטיסייה','卡片','卡片','カード','카드','कार्ड','Kort','Kort','Kort','Kortti','Karta','Κάρτα','Cartonaș','Kártya','Thẻ','การ์ด','Kartu','Targeta'],
    'Sans dossier': ['No folder','Sin carpeta','Ohne Ordner','Senza cartella','Sem pasta','Geen map','Bez folderu','Без папки','Без папки','Klasörsüz','بدون مجلد','ללא תיקייה','未分类','未分類','フォルダなし','폴더 없음','बिना फ़ोल्डर','Ingen mapp','Ingen mappe','Ingen mappe','Ei kansiota','Bez složky','Χωρίς φάκελο','Fără folder','Mappa nélkül','Không có thư mục','ไม่มีโฟลเดอร์','Tanpa folder','Sense carpeta'],
    'Renommer': ['Rename','Renombrar','Umbenennen','Rinomina','Renomear','Hernoemen','Zmień nazwę','Переименовать','Перейменувати','Yeniden adlandır','إعادة تسمية','שנה שם','重命名','重新命名','名前を変更','이름 바꾸기','नाम बदलें','Byt namn','Omdøb','Gi nytt navn','Nimeä uudelleen','Přejmenovat','Μετονομασία','Redenumește','Átnevezés','Đổi tên','เปลี่ยนชื่อ','Ubah nama','Reanomena'],
    'Gérer les cartes': ['Manage cards','Gestionar tarjetas','Karten verwalten','Gestisci carte','Gerir cartões','Kaarten beheren','Zarządzaj fiszkami','Управление карточками','Керувати картками','Kartları yönet','إدارة البطاقات','נהל כרטיסיות','管理卡片','管理卡片','カードを管理','카드 관리','कार्ड प्रबंधित करें','Hantera kort','Administrer kort','Administrer kort','Hallitse kortteja','Spravovat karty','Διαχείριση καρτών','Gestionează cartonașele','Kártyák kezelése','Quản lý thẻ','จัดการการ์ด','Kelola kartu','Gestiona targetes'],
    'Révision libre': ['Free study','Repaso libre','Freies Lernen','Ripasso libero','Revisão livre','Vrij oefenen','Swobodna nauka','Свободное повторение','Вільне повторення','Serbest çalışma','مراجعة حرة','לימוד חופשי','自由复习','自由複習','フリー学習','자유 복습','मुक्त अध्ययन','Fri övning','Fri øvelse','Fri øving','Vapaa opiskelu','Volné učení','Ελεύθερη μελέτη','Recapitulare liberă','Szabad gyakorlás','Ôn tập tự do','ทบทวนอิสระ','Belajar bebas','Repàs lliure'],
    'Révision libre, ordre aléatoire': ['Free study, shuffled','Repaso libre, aleatorio','Freies Lernen, gemischt','Ripasso libero, casuale','Revisão livre, aleatória','Vrij oefenen, willekeurig','Swobodna nauka, losowo','Свободное, вразброс','Вільне, випадково','Serbest, karışık','مراجعة حرة عشوائية','לימוד חופשי אקראי','自由随机复习','自由隨機複習','ランダム学習','무작위 자유 복습','मुक्त यादृच्छिक अध्ययन','Fri övning, blandat','Fri øvelse, blandet','Fri øving, blandet','Vapaa, satunnainen','Volné, náhodně','Ελεύθερη, τυχαία','Liber, aleatoriu','Szabad, keverve','Tự do, ngẫu nhiên','ทบทวนแบบสุ่ม','Belajar acak','Repàs lliure, aleatori'],
    'Mode Révision Libre': ['Free Study Mode','Modo Repaso Libre','Freier Lernmodus','Modalità Ripasso Libero','Modo Revisão Livre','Vrije oefenmodus','Tryb swobodny','Свободный режим','Вільний режим','Serbest Mod','وضع المراجعة الحرة','מצב לימוד חופשי','自由复习模式','自由複習模式','フリー学習モード','자유 복습 모드','मुक्त अध्ययन मोड','Fritt läge','Fri tilstand','Fri modus','Vapaa tila','Volný režim','Ελεύθερη λειτουργία','Mod liber','Szabad mód','Chế độ tự do','โหมดทบทวนอิสระ','Mode Belajar Bebas','Mode Repàs Lliure'],
    'Exporter en CSV': ['Export CSV','Exportar CSV','Als CSV exportieren','Esporta CSV','Exportar CSV','CSV exporteren','Eksportuj CSV','Экспорт CSV','Експорт CSV','CSV dışa aktar','تصدير CSV','ייצא CSV','导出 CSV','匯出 CSV','CSVに書き出す','CSV 내보내기','CSV निर्यात करें','Exportera CSV','Eksportér CSV','Eksporter CSV','Vie CSV','Exportovat CSV','Εξαγωγή CSV','Exportă CSV','CSV exportálás','Xuất CSV','ส่งออก CSV','Ekspor CSV','Exportar CSV'],
    'Partager': ['Share','Compartir','Teilen','Condividi','Partilhar','Delen','Udostępnij','Поделиться','Поділитися','Paylaş','مشاركة','שתף','分享','分享','共有','공유','साझा करें','Dela','Del','Del','Jaa','Sdílet','Κοινοποίηση','Partajează','Megosztás','Chia sẻ','แชร์','Bagikan','Comparteix'],
    'Rechercher un paquet ou une carte…': ['Search decks or cards…','Buscar mazos o tarjetas…','Stapel oder Karten suchen…','Cerca mazzi o carte…','Pesquisar baralhos ou cartões…','Zoek sets of kaarten…','Szukaj talii lub fiszek…','Поиск колод и карточек…','Пошук колод і карток…','Deste veya kart ara…','ابحث في المجموعات أو البطاقات…','חפש חפיסות או כרטיסיות…','搜索卡组或卡片…','搜尋卡組或卡片…','デッキやカードを検索…','덱 또는 카드 검색…','डेक या कार्ड खोजें…','Sök kortlekar eller kort…','Søg sæt eller kort…','Søk kortstokker eller kort…','Hae pakkoja tai kortteja…','Hledat balíčky nebo karty…','Αναζήτηση…','Caută pachete sau cartonașe…','Keresés paklikban vagy kártyákban…','Tìm bộ thẻ hoặc thẻ…','ค้นหาชุดการ์ดหรือการ์ด…','Cari dek atau kartu…','Cerca paquets o targetes…'],
    'Rechercher une question ou une réponse...': ['Search a question or answer…','Buscar pregunta o respuesta…','Frage oder Antwort suchen…','Cerca domanda o risposta…','Pesquisar pergunta ou resposta…','Zoek vraag of antwoord…','Szukaj pytania lub odpowiedzi…','Поиск вопроса или ответа…','Пошук питання або відповіді…','Soru veya cevap ara…','ابحث في سؤال أو إجابة…','חפש שאלה או תשובה…','搜索问题或答案…','搜尋問題或答案…','質問や答えを検索…','질문이나 답변 검색…','प्रश्न या उत्तर खोजें…','Sök fråga eller svar…','Søg spørgsmål eller svar…','Søk spørsmål eller svar…','Hae kysymystä tai vastausta…','Hledat otázku nebo odpověď…','Αναζήτηση ερώτησης…','Caută întrebare sau răspuns…','Kérdés vagy válasz keresése…','Tìm câu hỏi hoặc đáp án…','ค้นหาคำถามหรือคำตอบ…','Cari pertanyaan atau jawaban…','Cerca pregunta o resposta…'],

    // Étude & SRS
    'Question': ['Question','Pregunta','Frage','Domanda','Pergunta','Vraag','Pytanie','Вопрос','Питання','Soru','السؤال','שאלה','问题','問題','質問','질문','प्रश्न','Fråga','Spørgsmål','Spørsmål','Kysymys','Otázka','Ερώτηση','Întrebare','Kérdés','Câu hỏi','คำถาม','Pertanyaan','Pregunta'],
    'Réponse': ['Answer','Respuesta','Antwort','Risposta','Resposta','Antwoord','Odpowiedź','Ответ','Відповідь','Cevap','الإجابة','תשובה','答案','答案','答え','정답','उत्तर','Svar','Svar','Svar','Vastaus','Odpověď','Απάντηση','Răspuns','Válasz','Đáp án','คำตอบ','Jawaban','Resposta'],
    'réponse': ['answer','respuesta','Antwort','risposta','resposta','antwoord','odpowiedź','ответ','відповідь','cevap','الإجابة','תשובה','答案','答案','答え','정답','उत्तर','svar','svar','svar','vastaus','odpověď','απάντηση','răspuns','válasz','đáp án','คำตอบ','jawaban','resposta'],
    'Nouvelle': ['New','Nueva','Neu','Nuova','Novo','Nieuw','Nowa','Новая','Нова','Yeni','جديدة','חדשה','新卡片','新卡片','新規','새 카드','नया','Nytt','Ny','Ny','Uusi','Nová','Νέα','Nou','Új','Mới','ใหม่','Baru','Nova'],
    'En apprentissage': ['Learning','Aprendiendo','Lernphase','In apprendimento','A aprender','Leren','Nauka','Изучение','Вивчення','Öğreniliyor','قيد التعلم','בלמידה','学习中','學習中','学習中','학습 중','सीख रहे हैं','Lär sig','Lærer','Lærer','Oppii','Učí se','Μάθηση','În învățare','Tanulás','Đang học','กำลังเรียน','Belajar','Aprenent'],
    'À réapprendre': ['Relearning','Reaprendiendo','Neu lernen','Da ripassare','A reaprender','Herleren','Powtórka','Повторить','Повторити','Yeniden öğren','إعادة تعلم','למידה מחדש','重新学习','重新學習','再学習','재학습','पुनः सीखें','Lär om','Genlæring','Lær på nytt','Uudelleen','Znovu','Επανάληψη','Reînvățare','Újratanulás','Học lại','เรียนซ้ำ','Ulangi','Reaprenent'],
    'Révision': ['Review','Repaso','Wiederholung','Ripasso','Revisão','Herhaling','Powtórka','Повторение','Повторення','Tekrar','مراجعة','חזרה','复习','複習','復習','복습','समीक्षा','Repetition','Repetition','Repetisjon','Kertaus','Opakování','Επανάληψη','Recapitulare','Ismétlés','Ôn tập','ทบทวน','Ulasan','Repàs'],
    'Touchez la page pour lire la réponse': ['Tap the page to reveal the answer','Toca la página para ver la respuesta','Tippe auf die Seite für die Antwort','Tocca la pagina per la risposta','Toque na página para ver a resposta','Tik op de pagina voor het antwoord','Dotknij stronę, aby zobaczyć odpowiedź','Нажмите на страницу для ответа','Торкніться сторінки для відповіді','Cevabı görmek için dokunun','اضغط على الصفحة لعرض الإجابة','הקש על הדף כדי לראות את התשובה','点击页面查看答案','點擊頁面查看答案','ページをタップして答えを見る','페이지를 탭하여 정답 보기','उत्तर देखने के लिए टैप करें','Tryck på sidan för att se svaret','Tryk på siden for at se svaret','Trykk på siden for å se svaret','Napauta nähdäksesi vastauksen','Klepnutím zobrazíte odpověď','Πατήστε για την απάντηση','Atinge pagina pentru răspuns','Koppints a válaszhoz','Chạm để xem đáp án','แตะเพื่อดูคำตอบ','Ketuk untuk melihat jawaban','Toca la pàgina per veure la resposta'],
    'Lire la réponse': ['Show answer','Mostrar respuesta','Antwort zeigen','Mostra risposta','Mostrar resposta','Antwoord tonen','Pokaż odpowiedź','Показать ответ','Показати відповідь','Cevabı göster','إظهار الإجابة','הצג תשובה','显示答案','顯示答案','答えを見る','정답 보기','उत्तर दिखाएं','Visa svar','Vis svar','Vis svar','Näytä vastaus','Zobrazit odpověď','Εμφάνιση απάντησης','Arată răspunsul','Válasz mutatása','Xem đáp án','แสดงคำตอบ','Tampilkan jawaban','Mostra la resposta'],
    'À revoir': ['Again','Repetir','Nochmal','Ripeti','Repetir','Opnieuw','Powtórz','Снова','Знову','Tekrar','أعد','שוב','重来','重來','もう一度','다시','फिर से','Igen','Igen','Igjen','Uudelleen','Znovu','Ξανά','Din nou','Újra','Học lại','อีกครั้ง','Ulangi','Repeteix'],
    'Difficile': ['Hard','Difícil','Schwer','Difficile','Difícil','Moeilijk','Trudne','Трудно','Важко','Zor','صعب','קשה','困难','困難','難しい','어려움','कठिन','Svårt','Svær','Vanskelig','Vaikea','Těžké','Δύσκολο','Greu','Nehéz','Khó','ยาก','Sulit','Difícil'],
    'Bien': ['Good','Bien','Gut','Bene','Bom','Goed','Dobrze','Хорошо','Добре','İyi','جيد','טוב','良好','良好','普通','좋음','अच्छा','Bra','God','Bra','Hyvä','Dobře','Καλά','Bine','Jó','Tốt','ดี','Baik','Bé'],
    'Facile': ['Easy','Fácil','Leicht','Facile','Fácil','Makkelijk','Łatwe','Легко','Легко','Kolay','سهل','קל','简单','簡單','簡単','쉬움','आसान','Lätt','Nem','Lett','Helppo','Snadné','Εύκολο','Ușor','Könnyű','Dễ','ง่าย','Mudah','Fàcil'],
    'Acquis': ['Got it','Sabida','Gewusst','Acquisita','Sabido','Bekend','Umiem','Знаю','Знаю','Biliyorum','أتقنتها','יודע','已掌握','已掌握','覚えた','알아요','आ गया','Kan det','Kan den','Kan det','Osaan','Umím','Το ξέρω','Știu','Tudom','Đã nhớ','จำได้','Paham','Assolit'],
    '— Fin du chapitre —': ['— End of chapter —','— Fin del capítulo —','— Ende des Kapitels —','— Fine del capitolo —','— Fim do capítulo —','— Einde van hoofdstuk —','— Koniec rozdziału —','— Конец главы —','— Кінець розділу —','— Bölüm sonu —','— نهاية الفصل —','— סוף הפרק —','— 章节结束 —','— 章節結束 —','— 章のおわり —','— 챕터 완료 —','— अध्याय समाप्त —','— Slut på kapitel —','— Slut på kapitel —','— Slutt på kapittel —','— Luku valmis —','— Konec kapitoly —','— Τέλος κεφαλαίου —','— Sfârșit de capitol —','— Fejezet vége —','— Hết chương —','— จบบท —','— Akhir bab —','— Fi del capítol —'],
    'Paquet terminé pour aujourd’hui': ['Deck finished for today','Mazo completado por hoy','Stapel für heute fertig','Mazzo completato per oggi','Baralho concluído por hoje','Set klaar voor vandaag','Talia ukończona na dziś','Колода на сегодня завершена','Колоду на сьогодні завершено','Bugünlük deste tamamlandı','انتهت المجموعة لهذا اليوم','החפיסה הושלמה להיום','今日卡组已完成','今日卡組已完成','今日のデッキは完了しました','오늘 덱 완료','आज का डेक पूरा हुआ','Kortleken klar för idag','Sæt færdigt for i dag','Kortstokk ferdig for i dag','Pakka valmis tältä päivältä','Balíček pro dnešek hotov','Η τράπουλα ολοκληρώθηκε','Pachet finalizat pentru azi','A pakli mára kész','Đã hoàn thành bộ thẻ hôm nay','ทบทวนชุดนี้ครบแล้ววันนี้','Dek selesai untuk hari ini','Paquet acabat per avui'],
    'Retour au paquet': ['Back to deck','Volver al mazo','Zurück zum Stapel','Torna al mazzo','Voltar ao baralho','Terug naar set','Powrót do talii','Назад к колоде','Назад до колоди','Desteye dön','العودة للمجموعة','חזרה לחפיסה','返回卡组','返回卡組','デッキに戻る','덱으로 돌아가기','डेक पर वापस','Tillbaka till kortlek','Tilbage til sæt','Tilbake til kortstokk','Takaisin pakkaan','Zpět do balíčku','Πίσω στην τράπουλα','Înapoi la pachet','Vissza a paklihoz','Quay lại bộ thẻ','กลับไปที่ชุดการ์ด','Kembali ke dek','Torna al paquet'],
    'Relire en révision libre': ['Free study review','Repaso libre','Frei wiederholen','Rileggi in ripasso libero','Rever em modo livre','Vrij herhalen','Powtórz swobodnie','Свободный просмотр','Вільний перегляд','Serbest tekrar et','مراجعة حرة','לימוד חופשי','自由复习','自由複習','フリー復習','자유 복습하기','मुक्त रूप से दोहराएं','Öva fritt','Øv frit','Øv fritt','Kertaa vapaasti','Volné opakování','Ελεύθερη επανάληψη','Recapitulează liber','Szabad ismétlés','Ôn tập tự do','ทบทวนแบบอิสระ','Belajar bebas','Repassa lliurement'],

    // Menu utilisateur, Notifications, Sons, Thème, Langue, Aide
    'Session locale': ['Local session','Sesión local','Lokale Sitzung','Sessione locale','Sessão local','Lokale sessie','Sesja lokalna','Локальная сессия','Локальна сесія','Yerel oturum','جلسة محلية','הפעלה מקומית','本地会话','本地工作階段','ローカルセッション','로컬 세션','स्थानीय सत्र','Lokal session','Lokal session','Lokal økt','Paikallinen istunto','Místní relace','Τοπική συνεδρία','Sesiune locală','Helyi munkamenet','Phiên cục bộ','เซสชันในเครื่อง','Sesi lokal','Sessió local'],
    'Synchronisé': ['Synced','Sincronizado','Synchronisiert','Sincronizzato','Sincronizado','Gesynchroniseerd','Zsynchronizowano','Синхронизировано','Синхронізовано','Senkronize','متزامن','מסונכרן','已同步','已同步','同期済み','동기화됨','सिंक किया गया','Synkad','Synkroniseret','Synkronisert','Synkronoitu','Synchronizováno','Συγχρονισμένο','Sincronizat','Szinkronizálva','Đã đồng bộ','ซิงค์แล้ว','Tersinkron','Sincronitzat'],
    'Mode local': ['Local mode','Modo local','Lokaler Modus','Modalità locale','Modo local','Lokale modus','Tryb lokalny','Локальный режим','Локальний режим','Yerel mod','الوضع المحلي','מצב מקומי','本地模式','本地模式','ローカルモード','로컬 모드','स्थानीय मोड','Lokalt läge','Lokal tilstand','Lokal modus','Paikallinen tila','Místní režim','Τοπική λειτουργία','Mod local','Helyi mód','Chế độ cục bộ','โหมดออฟไลน์','Mode lokal','Mode local'],
    'Se connecter / Créer un compte': ['Sign in / Create account','Iniciar sesión / Registrarse','Anmelden / Konto erstellen','Accedi / Crea account','Entrar / Criar conta','Inloggen / Account maken','Zaloguj / Utwórz konto','Войти / Регистрация','Увійти / Реєстрація','Giriş yap / Kayıt ol','تسجيل الدخول / إنشاء حساب','התחבר / צור חשבון','登录 / 注册账号','登入 / 建立帳號','ログイン / 新規登録','로그인 / 회원가입','साइन इन / खाता बनाएं','Logga in / Skapa konto','Log ind / Opret konto','Logg inn / Opprett konto','Kirjaudu / Luo tili','Přihlásit / Vytvořit účet','Σύνδεση / Εγγραφή','Conectare / Cont nou','Bejelentkezés / Regisztráció','Đăng nhập / Tạo tài khoản','เข้าสู่ระบบ / สร้างบัญชี','Masuk / Buat akun','Inicia sessió / Crea compte'],
    'Mon profil': ['My profile','Mi perfil','Mein Profil','Il mio profilo','O meu perfil','Mijn profiel','Mój profil','Мой профиль','Мій профіль','Profilim','ملفي الشخصي','הפרופיל שלי','我的资料','我的個人資料','プロフィール','내 프로필','मेरी प्रोफ़ाइल','Min profil','Min profil','Min profil','Oma profiili','Můj profil','Το προφίλ μου','Profilul meu','Profilom','Hồ sơ của tôi','โปรไฟล์ของฉัน','Profil saya','El meu perfil'],
    'Rejoindre un paquet': ['Join deck','Unirse a mazo','Stapel beitreten','Unisciti al mazzo','Aderir a baralho','Set toevoegen','Dołącz do talii','Присоединиться','Приєднатися','Desteye katıl','انضمام لمجموعة','הצטרף לחפיסה','加入卡组','加入卡組','デッキに参加','덱 참여','डेक से जुड़ें','Gå med i kortlek','Deltag i sæt','Bli med i kortstokk','Liity pakkaan','Připojit se','Συμμετοχή','Alătură-te','Csatlakozás','Tham gia bộ thẻ','เข้าร่วมชุดการ์ด','Gabung dek','Uneix-te a un paquet'],
    'Notifications': ['Notifications','Notificaciones','Mitteilungen','Notifiche','Notificações','Meldingen','Powiadomienia','Уведомления','Сповіщення','Bildirimler','الإشعارات','התראות','通知','通知','通知','알림','सूचनाएं','Aviseringar','Notifikationer','Varsler','Ilmoitukset','Oznámení','Ειδοποιήσεις','Notificări','Értesítések','Thông báo','การแจ้งเตือน','Notifikasi','Notificacions'],
    'Effets sonores': ['Sound effects','Efectos de sonido','Soundeffekte','Effetti sonori','Efeitos sonoros','Geluidseffecten','Efekty dźwiękowe','Звуковые эффекты','Звукові ефекти','Ses efektleri','المؤثرات الصوتية','אפקטים קוליים','音效','音效','効果音','효과음','ध्वनि प्रभाव','Ljudeffekter','Lydeffekter','Lydeffekter','Äänitehosteet','Zvukové efekty','Ηχητικά εφέ','Efecte sonore','Hangeffektek','Hiệu ứng âm thanh','เสียงประกอบ','Efek suara','Efectes sonors'],
    'Modifier le thème': ['Appearance & theme','Cambiar tema','Design & Thema','Modifica tema','Alterar tema','Thema wijzigen','Zmień motyw','Тема оформления','Змінити тему','Temayı değiştir','تغيير المظهر','שנה ערכת נושא','外观与主题','外觀與主題','テーマを変更','테마 변경','थीम बदलें','Ändra tema','Skift tema','Endre tema','Vaihda teemaa','Změnit motiv','Αλλαγή θέματος','Schimbă tema','Téma módosítása','Đổi giao diện','เปลี่ยนธีม','Ubah tema','Canvia el tema'],
    'Thème': ['Theme','Tema','Thema','Tema','Tema','Thema','Motyw','Тема','Тема','Tema','المظهر','ערכת נושא','主题','主題','テーマ','테마','थीम','Tema','Tema','Tema','Teema','Motiv','Θέμα','Temă','Téma','Giao diện','ธีม','Tema','Tema'],
    'Langue': ['Language','Idioma','Sprache','Lingua','Idioma','Taal','Język','Язык','Мова','Dil','اللغة','שפה','语言','語言','言語','언어','भाषा','Språk','Sprog','Språk','Kieli','Jazyk','Γλώσσα','Limbă','Nyelv','Ngôn ngữ','ภาษา','Bahasa','Idioma'],
    'Automatique (appareil)': ['Automatic (device)','Automático (dispositivo)','Automatisch (Gerät)','Automatica (dispositivo)','Automático (dispositivo)','Automatisch (apparaat)','Automatyczny (urządzenie)','Авто (язык устройства)','Авто (мова пристрою)','Otomatik (cihaz)','تلقائي (لغة الجهاز)','אוטומטי (מכשיר)','自动（跟随设备）','自動（跟隨裝置）','自動（端末の言語）','자동 (기기 언어)','स्वचालित (डिवाइस)','Automatisk (enhet)','Automatisk (enhed)','Automatisk (enhet)','Automaattinen (laite)','Automaticky (zařízení)','Αυτόματα (συσκευή)','Automat (dispozitiv)','Automatikus (eszköz)','Tự động (thiết bị)','อัตโนมัติ (ตามอุปกรณ์)','Otomatis (perangkat)','Automàtic (dispositiu)'],
    'Rechercher une langue…': ['Search language…','Buscar idioma…','Sprache suchen…','Cerca lingua…','Pesquisar idioma…','Zoek taal…','Szukaj języka…','Поиск языка…','Пошук мови…','Dil ara…','ابحث عن لغة…','חפש שפה…','搜索语言…','搜尋語言…','言語を検索…','언어 검색…','भाषा खोजें…','Sök språk…','Søg sprog…','Søk språk…','Hae kieltä…','Hledat jazyk…','Αναζήτηση γλώσσας…','Caută limbă…','Nyelv keresése…','Tìm ngôn ngữ…','ค้นหาภาษา…','Cari bahasa…','Cerca idioma…'],
    'Aide, raccourcis & légal': ['Help, shortcuts & legal','Ayuda, atajos y legal','Hilfe, Kürzel & Rechtliches','Aiuto, scorciatoie e note legali','Ajuda, atalhos e legal','Hulp, sneltoetsen & juridisch','Pomoc, skróty i prawo','Помощь и право','Допомога та право','Yardım ve yasal','المساعدة والقانون','עזרה ומשפטי','帮助、快捷键与法律','說明、快捷鍵與法律','ヘルプ・ショートカット','도움말 및 법적 고지','सहायता और कानूनी','Hjälp & juridik','Hjælp & jura','Hjelp & juridisk','Ohje ja oikeudelliset','Nápověda a právo','Βοήθεια & νομικά','Ajutor și legal','Súgó és jogi','Trợ giúp & pháp lý','ช่วยเหลือและกฎหมาย','Bantuan & legal','Ajuda, dreceres i legal'],
    'Aide, contact & légal': ['Help, contact & legal','Ayuda, contacto y legal','Hilfe, Kontakt & Rechtliches','Aiuto, contatti e note legali','Ajuda, contacto e legal','Hulp, contact & juridisch','Pomoc, kontakt i prawo','Помощь и контакты','Допомога та контакти','Yardım ve iletişim','المساعدة والتواصل','עזרה ויצירת קשר','帮助、联系与法律','說明、聯絡與法律','ヘルプ・お問い合わせ','도움말 및 문의','सहायता और संपर्क','Hjälp & kontakt','Hjælp & kontakt','Hjelp & kontakt','Ohje ja yhteystiedot','Nápověda a kontakt','Βοήθεια & επικοινωνία','Ajutor și contact','Súgó és kapcsolat','Trợ giúp & liên hệ','ช่วยเหลือและติดต่อ','Bantuan & kontak','Ajuda, contacte i legal'],
    'Aide & légal': ['Help & legal','Ayuda y legal','Hilfe & Rechtliches','Aiuto e note legali','Ajuda e legal','Hulp & juridisch','Pomoc i prawo','Помощь','Допомога','Yardım','المساعدة','עזרה','帮助与法律','說明與法律','ヘルプ','도움말','सहायता','Hjälp','Hjælp','Hjelp','Ohje','Nápověda','Βοήθεια','Ajutor','Súgó','Trợ giúp','ช่วยเหลือ','Bantuan','Ajuda i legal'],
    'Changer de compte': ['Switch account','Cambiar de cuenta','Konto wechseln','Cambia account','Mudar de conta','Account wisselen','Zmień konto','Сменить аккаунт','Змінити акаунт','Hesap değiştir','تبديل الحساب','החלף חשבון','切换账号','切換帳號','アカウント切替','계정 전환','खाता बदलें','Byt konto','Skift konto','Bytt konto','Vaihda tiliä','Přepnout účet','Αλλαγή λογαριασμού','Schimbă contul','Fiókváltás','Đổi tài khoản','เปลี่ยนบัญชี','Ganti akun','Canvia de compte'],
    'Se déconnecter': ['Sign out','Cerrar sesión','Abmelden','Esci','Terminar sessão','Uitloggen','Wyloguj się','Выйти','Вийти','Çıkış yap','تسجيل الخروج','התנתק','退出登录','登出','ログアウト','로그아웃','साइन आउट','Logga ut','Log ud','Logg ut','Kirjaudu ulos','Odhlásit se','Αποσύνδεση','Deconectare','Kijelentkezés','Đăng xuất','ออกจากระบบ','Keluar','Tanca sessió'],
    'Passer en mode local': ['Switch to local mode','Pasar a modo local','In lokalen Modus wechseln','Passa a modalità locale','Mudar para modo local','Naar lokale modus','Tryb lokalny','Локальный режим','Локальний режим','Yerel moda geç','الانتقال للوضع المحلي','עבור למצב מקומי','切换本地模式','切換本地模式','ローカルモードへ','로컬 모드로 전환','स्थानीय मोड','Lokalt läge','Lokal tilstand','Lokal modus','Paikalliseen tilaan','Místní režim','Τοπική λειτουργία','Treci în mod local','Helyi módra váltás','Chuyển chế độ cục bộ','สลับเป็นออฟไลน์','Mode lokal','Passa a mode local'],
    'Désactivées': ['Off','Desactivadas','Aus','Disattivate','Desativadas','Uit','Wyłączone','Выкл.','Вимк.','Kapalı','متوقفة','כבוי','已关闭','已關閉','オフ','꺼짐','बंद','Av','Fra','Av','Pois','Vypnuto','Ανενεργές','Oprite','Ki','Tắt','ปิด','Mati','Desactivades'],
    'Désactivés': ['Off','Desactivados','Aus','Disattivati','Desativados','Uit','Wyłączone','Выкл.','Вимк.','Kapalı','متوقفة','כבוי','已关闭','已關閉','オフ','꺼짐','बंद','Av','Fra','Av','Pois','Vypnuto','Ανενεργά','Oprite','Ki','Tắt','ปิด','Mati','Desactivats'],
    'Suivre le mode sourdine': ['Follow silent mode','Seguir modo silencio','Stummmodus folgen','Segui modalità silenziosa','Seguir modo silêncio','Stille modus volgen','Śledź tryb cichy','Учитывать беззвучный режим','Враховувати тихий режим','Sessiz moda uy','اتّباع الوضع الصامت','עקוב אחר מצב שקט','跟随静音模式','跟隨靜音模式','マナーモード連動','무음 모드 연동','साइलेंट मोड का पालन करें','Följ tyst läge','Følg lydløs tilstand','Følg lydløs modus','Seuraa äänetöntä tilaa','Sledovat tichý režim','Ακολούθηση σίγασης','Urmează modul silențios','Néma mód követése','Theo chế độ im lặng','ตามโหมดเงียบ','Ikuti mode senyap','Segueix mode silenci'],
    'Rappels de révision': ['Study reminders','Recordatorios de estudio','Lernerinnerungen','Promemoria di studio','Lembretes de revisão','Oefenherinneringen','Przypomnienia o nauce','Напоминания об учёбе','Нагадування про навчання','Çalışma hatırlatıcıları','تذكيرات المراجعة','תזכורות לימוד','复习提醒','複習提醒','復習リマインダー','복습 알림','अध्ययन अनुस्मारक','Studiepåminnelser','Studiepåmindelser','Studiepåminnelser','Kertausmuistutukset','Připomenutí učení','Υπενθυμίσεις μελέτης','Memento-uri studiu','Tanulási emlékeztetők','Nhắc nhở ôn tập','การเตือนทบทวน','Pengingat belajar','Recordatoris de repàs'],
    'Tester une notification maintenant': ['Send test notification','Probar notificación ahora','Test-Mitteilung senden','Invia notifica di prova','Testar notificação agora','Testmelding sturen','Wyślij test','Тест уведомления','Тест сповіщення','Test bildirimi gönder','اختبار الإشعار الآن','שלח התראת בדיקה','发送测试通知','傳送測試通知','テスト通知を送信','테스트 알림 보내기','परीक्षण सूचना भेजें','Skicka testnotis','Send testnotifikation','Send testvarsel','Lähetä testi-ilmoitus','Odeslat test','Δοκιμή ειδοποίησης','Trimite notificare test','Teszt értesítés','Gửi thông báo thử','ทดสอบการแจ้งเตือน','Kirim notifikasi uji','Prova una notificació'],
    'En mode clair': ['Light mode','Modo claro','Heller Modus','Modalità chiara','Modo claro','Lichte modus','Tryb jasny','Светлая тема','Світла тема','Açık mod','الوضع الفاتح','מצב בהיר','浅色模式','淺色模式','ライトモード','라이트 모드','लाइट मोड','Ljust läge','Lys tilstand','Lys modus','Vaalea tila','Světlý režim','Φωτεινή λειτουργία','Mod luminos','Világos mód','Chế độ sáng','โหมดสว่าง','Mode terang','Mode clar'],
    'En mode sombre': ['Dark mode','Modo oscuro','Dunkler Modus','Modalità scura','Modo escuro','Donkere modus','Tryb ciemny','Тёмная тема','Темна тема','Koyu mod','الوضع الداكن','מצב כהה','深色模式','深色模式','ダークモード','다크 모드','डार्क मोड','Mörkt läge','Mørk tilstand','Mørk modus','Tumma tila','Tmavý režim','Σκοτεινή λειτουργία','Mod întunecat','Sötét mód','Chế độ tối','โหมดมืด','Mode gelap','Mode fosc'],
    'Actif': ['Active','Activo','Aktiv','Attivo','Ativo','Actief','Aktywny','Активно','Активно','Aktif','نشط','פעיל','当前','目前','使用中','활성','सक्रिय','Aktiv','Aktiv','Aktiv','Käytössä','Aktivní','Ενεργό','Activ','Aktív','Đang dùng','ใช้งานอยู่','Aktif','Actiu'],
    'Activer': ['Enable','Activar','Aktivieren','Attiva','Ativar','Inschakelen','Włącz','Включить','Увімкнути','Etkinleştir','تفعيل','הפעל','启用','啟用','有効にする','활성화','सक्रिय करें','Aktivera','Aktivér','Aktiver','Ota käyttöön','Aktivovat','Ενεργοποίηση','Activează','Bekapcsolás','Bật','เปิดใช้','Aktifkan','Activa'],
    'Questions fréquentes': ['Frequently Asked Questions','Preguntas frecuentes','Häufige Fragen','Domande frequenti','Perguntas frequentes','Veelgestelde vragen','Częste pytania','Частые вопросы','Часті запитання','Sık sorulan sorular','الأسئلة الشائعة','שאלות נפוצות','常见问题','常見問題','よくある質問','자주 묻는 질문','अक्सर पूछे जाने वाले प्रश्न','Vanliga frågor','Ofte stillede spørgsmål','Ofte stilte spørsmål','Usein kysytyt','Časté dotazy','Συχνές ερωτήσεις','Întrebări frecvente','Gyakori kérdések','Câu hỏi thường gặp','คำถามที่พบบ่อย','Pertanyaan umum','Preguntes freqüents'],
    'Questions fréquentes (FAQ)': ['Frequently Asked Questions','Preguntas frecuentes (FAQ)','Häufige Fragen (FAQ)','Domande frequenti (FAQ)','Perguntas frequentes (FAQ)','Veelgestelde vragen','Częste pytania (FAQ)','Частые вопросы (FAQ)','Часті запитання (FAQ)','Sık sorulan sorular','الأسئلة الشائعة','שאלות נפוצות','常见问题','常見問題','よくある質問','자주 묻는 질문','अक्सर पूछे जाने वाले प्रश्न','Vanliga frågor','Ofte stillede spørgsmål','Ofte stilte spørsmål','Usein kysytyt (UKK)','Časté dotazy','Συχνές ερωτήσεις','Întrebări frecvente','Gyakori kérdések','Câu hỏi thường gặp','คำถามที่พบบ่อย','FAQ','Preguntes freqüents'],
    'Contacter Momiji FlashCard': ['Contact Momiji FlashCard','Contactar con Momiji FlashCard','Momiji FlashCard kontaktieren','Contatta Momiji FlashCard','Contactar Momiji FlashCard','Contact Momiji FlashCard','Kontakt z Momiji FlashCard','Связаться с Momiji FlashCard','Зв’язатися з Momiji FlashCard','Momiji FlashCard ile iletişim','التواصل مع Momiji FlashCard','צור קשר עם Momiji FlashCard','联系 Momiji FlashCard','聯絡 Momiji FlashCard','Momiji FlashCardにお問い合わせ','Momiji FlashCard 문의','Momiji FlashCard से संपर्क करें','Kontakta Momiji FlashCard','Kontakt Momiji FlashCard','Kontakt Momiji FlashCard','Ota yhteyttä','Kontaktovat Momiji FlashCard','Επικοινωνία','Contactează Momiji FlashCard','Kapcsolat','Liên hệ Momiji FlashCard','ติดต่อ Momiji FlashCard','Hubungi Momiji FlashCard','Contacta amb Momiji FlashCard'],
    'Raccourcis souris & clavier': ['Mouse & keyboard shortcuts','Atajos de ratón y teclado','Maus- & Tastaturkürzel','Scorciatoie mouse e tastiera','Atalhos de rato e teclado','Muis- & sneltoetsen','Skróty myszy i klawiatury','Горячие клавиши и мышь','Клавіші та миша','Fare ve klavye kısayolları','اختصارات الفأرة ولوحة المفاتيح','קיצורי עכבר ומקלדת','鼠标与键盘快捷键','滑鼠與鍵盤快捷鍵','マウス＆キーボード操作','마우스 및 키보드 단축키','माउस और कीबोर्ड शॉर्टकट','Mus- & tangentbordsgenvägar','Mus- & tastaturgenveje','Mus- & tastatursnarveier','Hiiri- ja pikanäppäimet','Zkratky myši a klávesnice','Συντομεύσεις','Scurtături mouse & tastatură','Egér és billentyűparancsok','Phím tắt & chuột','คีย์ลัดและเมาส์','Pintasan mouse & keyboard','Dreceres de ratolí i teclat'],

    // Gestion & Filtres & Formulaires
    'Cartes du paquet': ['Deck cards','Tarjetas del mazo','Karten im Stapel','Carte del mazzo','Cartões do baralho','Kaarten in set','Fiszki w talii','Карточки колоды','Картки колоди','Deste kartları','بطاقات المجموعة','כרטיסיות בחפיסה','卡组卡片','卡組卡片','デッキのカード','덱 카드','डेक के कार्ड','Kort i kortleken','Kort i sættet','Kort i kortstokken','Pakan kortit','Karty v balíčku','Κάρτες τράπουλας','Cartonașele pachetului','Pakli kártyái','Thẻ trong bộ','การ์ดในชุด','Kartu dalam dek','Targetes del paquet'],
    'Le plus récent': ['Newest first','Más recientes','Neueste zuerst','Più recenti','Mais recentes','Nieuwste eerst','Najnowsze','Сначала новые','Спочатку нові','En yeni','الأحدث أولاً','החדש ביותר','最新优先','最新優先','新しい順','최신순','नवीनतम पहले','Nyast först','Nyeste først','Nyeste først','Uusimmat ensin','Nejnovější','Νεότερες','Cele mai noi','Legújabbak','Mới nhất','ใหม่สุดก่อน','Terbaru','Més recents'],
    'Le plus ancien': ['Oldest first','Más antiguos','Älteste zuerst','Più vecchie','Mais antigos','Oudste eerst','Najstarsze','Сначала старые','Спочатку старі','En eski','الأقدم أولاً','הישן ביותר','最早优先','最早優先','古い順','오래된순','पुराने पहले','Äldst först','Ældste først','Eldste først','Vanhimmat ensin','Nejstarší','Παλαιότερες','Cele mai vechi','Legrégebbiek','Cũ nhất','เก่าสุดก่อน','Terlama','Més antics'],
    'Prochaine révision': ['Next review','Próximo repaso','Nächste Wiederholung','Prossimo ripasso','Próxima revisão','Volgende herhaling','Następna powtórka','Следующее повторение','Наступне повторення','Sonraki tekrar','المراجعة القادمة','החזרה הבאה','下次复习','下次複習','次の復習','다음 복습','अगला पुनरावलोकन','Nästa repetition','Næste repetition','Neste repetisjon','Seuraava kertaus','Další opakování','Επόμενη επανάληψη','Următoarea recapitulare','Következő ismétlés','Ôn tập tiếp theo','ทบทวนถัดไป','Ulasan berikutnya','Proper repàs'],
    'Filtres': ['Filters','Filtros','Filter','Filtri','Filtros','Filters','Filtry','Фильтры','Фільтри','Filtreler','عوامل التصفية','מסננים','筛选','篩選','フィルター','필터','फ़िल्टर','Filter','Filtre','Filtre','Suodattimet','Filtry','Φίλτρα','Filtre','Szűrők','Bộ lọc','ตัวกรอง','Filter','Filtres'],
    'À étudier': ['New','Nuevas','Neu','Nuove','Novos','Nieuw','Nowe','Новые','Нові','Yeni','جديدة','חדשות','新卡片','新卡片','未学習','새 카드','नए','Nya','Nye','Nye','Uudet','Nové','Νέες','Noi','Újak','Mới','ใหม่','Baru','Noves'],
    'En cours': ['Learning','Aprendiendo','In Arbeit','In corso','A aprender','Leren','W trakcie','В процессе','У процесі','Devam eden','قيد التعلم','בלמידה','学习中','學習中','学習中','학습 중','सीख रहे हैं','Pågående','I gang','Pågår','Kesken','Učící se','Σε εξέλιξη','În curs','Folyamatban','Đang học','กำลังเรียน','Sedang belajar','En curs'],
    'Maîtrisées': ['Mastered','Dominadas','Gemeistert','Padroneggiate','Dominados','Beheerst','Opanowane','Изученные','Вивчені','Ustalaşılan','متقنة','נשלטות','已掌握','已掌握','習得済み','완료됨','माहिर','Behärskade','Mestrede','Mestret','Hallitut','Zvládnuté','Κατακτημένες','Stăpânite','Elsajátított','Thành thạo','ชำนาญแล้ว','Dikuasai','Dominades'],
    'Gelées': ['Frozen','Pausadas','Pausiert','Congelate','Congelados','Gepauzeerd','Zamrożone','Замороженные','Заморожені','Dondurulmuş','مجمدة','מוקפאות','已暂停','已暫停','一時停止','보류됨','रोके गए','Frysta','Frosne','Frosne','Jäädytetyt','Zmrazené','Παγωμένες','Înghețate','Fagyasztott','Tạm dừng','หยุดไว้','Dibekukan','Congelades'],
    'Éditer': ['Edit','Editar','Bearbeiten','Modifica','Editar','Bewerken','Edytuj','Изменить','Редагувати','Düzenle','تعديل','ערוך','编辑','編輯','編集','편집','संपादित करें','Redigera','Rediger','Rediger','Muokkaa','Upravit','Επεξεργασία','Editează','Szerkesztés','Sửa','แก้ไข','Edit','Edita'],
    'Connexion à Momiji FlashCard': ['Sign in to Momiji FlashCard','Iniciar sesión en Momiji FlashCard','Bei Momiji FlashCard anmelden','Accedi a Momiji FlashCard','Entrar no Momiji FlashCard','Inloggen bij Momiji FlashCard','Zaloguj się do Momiji FlashCard','Вход в Momiji FlashCard','Вхід у Momiji FlashCard','Momiji FlashCard’a giriş yap','تسجيل الدخول إلى Momiji FlashCard','התחברות ל-Momiji FlashCard','登录 Momiji FlashCard','登入 Momiji FlashCard','Momiji FlashCardにログイン','Momiji FlashCard 로그인','Momiji FlashCard में साइन इन','Logga in på Momiji FlashCard','Log ind på Momiji FlashCard','Logg inn på Momiji FlashCard','Kirjaudu Momiji FlashCard’hun','Přihlášení do Momiji FlashCard','Σύνδεση στο Momiji FlashCard','Conectare Momiji FlashCard','Bejelentkezés','Đăng nhập Momiji FlashCard','เข้าสู่ระบบ Momiji FlashCard','Masuk ke Momiji FlashCard','Inicia sessió a Momiji FlashCard'],
    'Se connecter': ['Sign in','Iniciar sesión','Anmelden','Accedi','Entrar','Inloggen','Zaloguj się','Войти','Увійти','Giriş yap','تسجيل الدخول','התחבר','登录','登入','ログイン','로그인','साइन इन','Logga in','Log ind','Logg inn','Kirjaudu','Přihlásit se','Σύνδεση','Conectare','Bejelentkezés','Đăng nhập','เข้าสู่ระบบ','Masuk','Inicia sessió'],
    'Créer un compte': ['Sign up','Crear cuenta','Registrieren','Registrati','Criar conta','Registreren','Rejestracja','Регистрация','Реєстрація','Kayıt ol','إنشاء حساب','הרשמה','注册','註冊','新規登録','회원가입','साइन अप','Skapa konto','Opret konto','Opprett konto','Luo tili','Registrovat','Εγγραφή','Creează cont','Regisztráció','Đăng ký','สมัครสมาชิก','Daftar','Crea un compte'],
    'Continuer avec Google': ['Continue with Google','Continuar con Google','Mit Google fortfahren','Continua con Google','Continuar com o Google','Doorgaan met Google','Kontynuuj z Google','Продолжить с Google','Продовжити з Google','Google ile devam et','المتابعة باستخدام Google','המשך עם Google','使用 Google 继续','使用 Google 繼續','Googleで続行','Google로 계속하기','Google के साथ जारी रखें','Fortsätt med Google','Fortsæt med Google','Fortsett med Google','Jatka Googlella','Pokračovat přes Google','Συνέχεια με Google','Continuă cu Google','Folytatás Google-lel','Tiếp tục với Google','ดำเนินการต่อด้วย Google','Lanjutkan dengan Google','Continua amb Google'],
    'Adresse e-mail': ['Email address','Correo electrónico','E-Mail-Adresse','Indirizzo email','Endereço de e-mail','E-mailadres','Adres e-mail','Эл. почта','Ел. пошта','E-posta adresi','البريد الإلكتروني','כתובת אימייל','电子邮箱','電子郵件','メールアドレス','이메일 주소','ईमेल पता','E-postadress','E-mailadresse','E-postadresse','Sähköposti','E-mail','Email','Adresă de email','E-mail cím','Email','อีเมล','Alamat email','Correu electrònic'],
    'Mot de passe': ['Password','Contraseña','Passwort','Password','Palavra-passe','Wachtwoord','Hasło','Пароль','Пароль','Şifre','كلمة المرور','סיסמה','密码','密碼','パスワード','비밀번호','पासवर्ड','Lösenord','Adgangskode','Passord','Salasana','Heslo','Κωδικός','Parolă','Jelszó','Mật khẩu','รหัสผ่าน','Kata sandi','Contrasenya'],
    'Ma série': ['My streak','Mi racha','Meine Serie','La mia serie','A minha sequência','Mijn reeks','Moja seria','Моя серия','Моя серія','Serim','سلسلتي','הרצף שלי','我的连续记录','我的連續紀錄','連続記録','내 연속 기록','मेरी स्ट्रीक','Min svit','Min stime','Min rekke','Putkeni','Moje série','Η σειρά μου','Seria mea','Sorozatom','Chuỗi học','สถิติต่อเนื่อง','Streak saya','La meva ratxa'],
    'Momiji FlashCard pour ordinateur': ['Momiji FlashCard for Desktop','Momiji FlashCard para ordenador','Momiji FlashCard für Desktop','Momiji FlashCard per computer','Momiji FlashCard para computador','Momiji FlashCard voor desktop','Momiji FlashCard na komputer','Momiji FlashCard для компьютера','Momiji FlashCard для комп’ютера','Masaüstü için Momiji FlashCard','Momiji FlashCard للكمبيوتر','Momiji FlashCard למחשב','Momiji FlashCard 桌面版','Momiji FlashCard 桌面版','デスクトップ版 Momiji FlashCard','PC용 Momiji FlashCard','कंप्यूटर के लिए Momiji FlashCard','Momiji FlashCard för dator','Momiji FlashCard til computer','Momiji FlashCard for PC','Momiji FlashCard tietokoneelle','Momiji FlashCard pro počítač','Momiji FlashCard για υπολογιστή','Momiji FlashCard pentru PC','Momiji FlashCard számítógépre','Momiji FlashCard cho máy tính','Momiji FlashCard สำหรับคอมพิวเตอร์','Momiji FlashCard untuk PC','Momiji FlashCard per a ordinador'],
    'Créer un nouveau paquet': ['Create a new deck','Crear nuevo mazo','Neuen Stapel erstellen','Crea nuovo mazzo','Criar novo baralho','Nieuwe set maken','Utwórz nową talię','Новая колода','Нова колода','Yeni deste oluştur','إنشاء مجموعة جديدة','צור חפיסה חדשה','创建新卡组','建立新卡組','新しいデッキを作成','새 덱 만들기','नया डेक बनाएं','Skapa ny kortlek','Opret nyt sæt','Opprett ny kortstokk','Luo uusi pakka','Vytvořit nový balíček','Νέα τράπουλα','Creează un pachet nou','Új pakli létrehozása','Tạo bộ thẻ mới','สร้างชุดการ์ดใหม่','Buat dek baru','Crea un paquet nou'],
    'Ajouter une flashcard': ['Add flashcard','Añadir tarjeta','Karteikarte hinzufügen','Aggiungi flashcard','Adicionar flashcard','Kaart toevoegen','Dodaj fiszkę','Добавить карточку','Додати картку','Kart ekle','إضافة بطاقة','הוסף כרטיסייה','添加闪卡','新增閃卡','カードを追加','카드 추가','फ़्लैशकार्ड जोड़ें','Lägg till kort','Tilføj kort','Legg til kort','Lisää kortti','Přidat kartičku','Προσθήκη κάρτας','Adaugă cartonaș','Kártya hozzáadása','Thêm thẻ','เพิ่มการ์ด','Tambah kartu','Afegeix una targeta'],
    'Modifier la flashcard': ['Edit flashcard','Editar tarjeta','Karteikarte bearbeiten','Modifica flashcard','Editar flashcard','Kaart bewerken','Edytuj fiszkę','Изменить карточку','Редагувати картку','Kartı düzenle','تعديل البطاقة','ערוך כרטיסייה','编辑闪卡','編輯閃卡','カードを編集','카드 편집','फ़्लैशकार्ड संपादित करें','Redigera kort','Rediger kort','Rediger kort','Muokkaa korttia','Upravit kartičku','Επεξεργασία κάρτας','Editează cartonașul','Kártya szerkesztése','Sửa thẻ','แก้ไขการ์ด','Edit kartu','Edita la targeta'],
    'Recto (Question)': ['Front (Question)','Anverso (Pregunta)','Vorderseite (Frage)','Fronte (Domanda)','Frente (Pergunta)','Voorkant (Vraag)','Przód (Pytanie)','Лицевая (Вопрос)','Лицьова (Питання)','Ön yüz (Soru)','الوجه الأمامي (السؤال)','חזית (שאלה)','正面（问题）','正面（問題）','表（質問）','앞면 (질문)','सामने (प्रश्न)','Framsida (Fråga)','Forside (Spørgsmål)','Forside (Spørsmål)','Etupuoli (Kysymys)','Přední strana (Otázka)','Μπροστά (Ερώτηση)','Față (Întrebare)','Előlap (Kérdés)','Mặt trước (Câu hỏi)','ด้านหน้า (คำถาม)','Depan (Pertanyaan)','Anvers (Pregunta)'],
    'Verso (Réponse)': ['Back (Answer)','Reverso (Respuesta)','Rückseite (Antwort)','Retro (Risposta)','Verso (Resposta)','Achterkant (Antwoord)','Tył (Odpowiedź)','Обратная (Ответ)','Зворотна (Відповідь)','Arka yüz (Cevap)','الوجه الخلفي (الإجابة)','גב (תשובה)','背面（答案）','背面（答案）','裏（答え）','뒷면 (정답)','पीछे (उत्तर)','Baksida (Svar)','Bagside (Svar)','Bakside (Svar)','Takapuoli (Vastaus)','Zadní strana (Odpověď)','Πίσω (Απάντηση)','Verso (Răspuns)','Hátlap (Válasz)','Mặt sau (Đáp án)','ด้านหลัง (คำตอบ)','Belakang (Jawaban)','Revers (Resposta)'],
    'Ajouter': ['Add','Añadir','Hinzufügen','Aggiungi','Adicionar','Toevoegen','Dodaj','Добавить','Додати','Ekle','إضافة','הוסף','添加','新增','追加','추가','जोड़ें','Lägg till','Tilføj','Legg til','Lisää','Přidat','Προσθήκη','Adaugă','Hozzáadás','Thêm','เพิ่ม','Tambah','Afegeix'],
    'Générer': ['Generate','Generar','Erstellen','Genera','Gerar','Genereren','Generuj','Создать','Створити','Oluştur','إنشاء','צור','生成','生成','生成','생성','बनाएं','Generera','Generer','Generer','Luo','Generovat','Δημιουργία','Generează','Generálás','Tạo','สร้าง','Buat','Genera'],
    'Générer des flashcards avec l’IA': ['Generate flashcards with AI','Generar tarjetas con IA','Karteikarten mit KI erstellen','Genera flashcard con IA','Gerar cartões com IA','Kaarten genereren met AI','Generuj fiszki z AI','Создать карточки с ИИ','Створити картки з ШІ','YZ ile kart oluştur','إنشاء بطاقات بالذكاء الاصطناعي','צור כרטיסיות עם AI','用 AI 生成闪卡','用 AI 生成閃卡','AIでカードを作成','AI로 플래시카드 생성','AI से कार्ड बनाएं','Skapa kort med AI','Generer kort med AI','Generer kort med KI','Luo kortteja tekoälyllä','Vytvořit kartičky s AI','Δημιουργία με AI','Generează cu AI','Kártyák AI-val','Tạo thẻ bằng AI','สร้างการ์ดด้วย AI','Buat kartu dengan AI','Genera targetes amb IA'],
    'Importer des flashcards (CSV)': ['Import flashcards (CSV)','Importar tarjetas (CSV)','Karteikarten importieren (CSV)','Importa flashcard (CSV)','Importar cartões (CSV)','Kaarten importeren (CSV)','Importuj fiszki (CSV)','Импорт карточек (CSV)','Імпорт карток (CSV)','Kart içe aktar (CSV)','استيراد البطاقات (CSV)','ייבוא כרטיסיות (CSV)','导入闪卡 (CSV)','匯入閃卡 (CSV)','カードをインポート (CSV)','카드 가져오기 (CSV)','कार्ड आयात (CSV)','Importera kort (CSV)','Importér kort (CSV)','Importer kort (CSV)','Tuo kortit (CSV)','Importovat kartičky (CSV)','Εισαγωγή (CSV)','Importă cartonașe (CSV)','Importálás (CSV)','Nhập thẻ (CSV)','นำเข้าการ์ด (CSV)','Impor kartu (CSV)','Importar targetes (CSV)'],
    'Importer les cartes': ['Import cards','Importar tarjetas','Karten importieren','Importa carte','Importar cartões','Kaarten importeren','Importuj fiszki','Импортировать','Імпортувати','Kartları içe aktar','استيراد البطاقات','ייבא כרטיסיות','导入卡片','匯入卡片','インポート','카드 가져오기','कार्ड आयात करें','Importera kort','Importér kort','Importer kort','Tuo kortit','Importovat karty','Εισαγωγή καρτών','Importă cartonașele','Kártyák importálása','Nhập thẻ','นำเข้าการ์ด','Impor kartu','Importa targetes'],
    'Original': ['Original','Original','Original','Originale','Original','Origineel','Oryginalny','Оригинал','Оригінал','Orijinal','الأصلي','מקורי','经典','經典','オリジナル','오리지널','मूल','Original','Original','Original','Alkuperäinen','Originál','Αρχικό','Original','Eredeti','Gốc','ดั้งเดิม','Asli','Original'],
    'Papier': ['Paper','Papel','Papier','Carta','Papel','Papier','Papier','Бумага','Папір','Kağıt','ورق','נייר','纸张','紙張','紙','종이','कागज़','Papper','Papir','Papir','Paperi','Papír','Χαρτί','Hârtie','Papír','Giấy','กระดาษ','Kertas','Paper'],
    'Tranquille': ['Quiet','Tranquilo','Ruhig','Quiet','Tranquilo','Rustig','Spokojny','Спокойная','Спокійна','Sakin','هادئ','שקט','安静','安靜','静か','고요함','शांत','Lugn','Rolig','Rolig','Rauhallinen','Klidný','Ήρεμο','Liniștit','Nyugodt','Yên tĩnh','เงียบสงบ','Tenang','Tranquil'],
    'Calme': ['Calm','Calma','Sanft','Calma','Calma','Kalm','Łagodny','Тёплая','Тепла','Dingin','دافئ','רגוע','柔和','柔和','穏やか','차분함','सौम्य','Mjuk','Blid','Lun','Lempeä','Jemný','Απαλό','Calm','Kellemes','Êm dịu','นุ่มนวล','Sejuk','Calma'],
    'Concentration': ['Focus','Enfoque','Fokus','Focus','Foco','Focus','Skupienie','Фокус','Фокус','Odak','تركيز','מיקוד','专注','專注','集中','집중','एकाग्रता','Fokus','Fokus','Fokus','Keskittyminen','Soustředění','Εστίαση','Focus','Fókusz','Tập trung','โฟกัส','Fokus','Concentració'],
    'Gras': ['Bold','Negrita','Fett','Grassetto','Negrito','Vet','Wyrazisty','Контраст','Контраст','Kalın','عريض','מודגש','粗体','粗體','太字','굵게','बोल्ड','Fet','Fed','Fet','Lihavoitu','Tučný','Έντονο','Îngroșat','Félkövér','Đậm','หนา','Tebal','Negreta'],
    'Widgets': ['Widgets','Widgets','Widgets','Widget','Widgets','Widgets','Widżety','Виджеты','Віджети','Widget’lar','الأدوات','וידג׳טים','小组件','小工具','ウィジェット','위젯','विजेट','Widgetar','Widgets','Widgets','Widgetit','Widgety','Widgets','Widget-uri','Widgetek','Tiện ích','วิดเจ็ต','Widget','Ginys'],
    'Paquet aléatoire': ['Random deck','Mazo aleatorio','Zufälliger Stapel','Mazzo casuale','Baralho aleatório','Willekeurige set','Losowa talia','Случайная колода','Випадкова колода','Rastgele deste','مجموعة عشوائية','חפיסה אקראית','随机卡组','隨機卡組','ランダムなデッキ','무작위 덱','यादृच्छिक डेक','Slumpmässig kortlek','Tilfældigt sæt','Tilfeldig kortstokk','Satunnainen pakka','Náhodný balíček','Τυχαία τράπουλα','Pachet aleatoriu','Véletlen pakli','Bộ thẻ ngẫu nhiên','ชุดการ์ดสุ่ม','Dek acak','Paquet aleatori'],
    'Paquet défini': ['Specific deck','Mazo específico','Bestimmter Stapel','Mazzo specifico','Baralho específico','Specifieke set','Wybrana talia','Выбранная колода','Обрана колода','Belirli deste','مجموعة محددة','חפיסה מסוימת','指定卡组','指定卡組','特定のデッキ','특정 덱','विशिष्ट डेक','Vald kortlek','Valgt sæt','Valgt kortstokk','Valittu pakka','Vybraný balíček','Συγκεκριμένη τράπουλα','Pachet ales','Kiválasztott pakli','Bộ thẻ cụ thể','ชุดการ์ดที่เลือก','Dek tertentu','Paquet definit'],
    'Réviser': ['Study','Repasar','Lernen','Ripassa','Rever','Oefenen','Ucz się','Учить','Вчити','Çalış','مراجعة','למד','复习','複習','学習','복습','अध्ययन','Öva','Øv','Øv','Opiskele','Učit se','Μελέτη','Studiază','Tanulás','Ôn tập','ทบทวน','Belajar','Repassa'],
    'Suivante': ['Next','Siguiente','Weiter','Successiva','Seguinte','Volgende','Następna','Далее','Далі','Sonraki','التالي','הבא','下一张','下一張','次へ','다음','अगला','Nästa','Næste','Neste','Seuraava','Další','Επόμενη','Următorul','Következő','Tiếp theo','ถัดไป','Berikutnya','Següent'],
    'Réviser maintenant': ['Study now','Repasar ahora','Jetzt lernen','Ripassa ora','Rever agora','Nu oefenen','Ucz się teraz','Учить сейчас','Вчити зараз','Şimdi çalış','ابدأ المراجعة','למד עכשיו','立即复习','立即複習','今すぐ学習','지금 복습','अभी पढ़ें','Öva nu','Øv nu','Øv nå','Opiskele nyt','Učit se teď','Μελέτη τώρα','Studiază acum','Tanulás most','Ôn tập ngay','ทบทวนตอนนี้','Belajar sekarang','Repassa ara'],
    'Ouvrir le mini-widget flottant': ['Open floating mini-widget','Abrir mini-widget flotante','Schwebendes Mini-Widget öffnen','Apri mini-widget fluttuante','Abrir mini-widget flutuante','Zwevende mini-widget openen','Otwórz pływający mini-widżet','Открыть мини-виджет','Відкрити міні-віджет','Mini widget’ı aç','فتح الأداة العائمة','פתח מיני-וידג׳ט צף','打开悬浮小组件','開啟懸浮小工具','ミニウィジェットを開く','플로팅 미니 위젯 열기','फ़्लोटिंग मिनी-विजेट खोलें','Öppna flytande mini-widget','Åbn flydende mini-widget','Åpne flytende mini-widget','Avaa kelluva mini-widget','Otevřít plovoucí mini-widget','Άνοιγμα mini-widget','Deschide mini-widget-ul','Lebegő mini-widget megnyitása','Mở tiện ích nổi','เปิดมินิวิดเจ็ตลอย','Buka mini-widget mengambang','Obre el mini-giny flotant'],
    'Fermer le mini-widget flottant': ['Close floating mini-widget','Cerrar mini-widget flotante','Schwebendes Mini-Widget schließen','Chiudi mini-widget fluttuante','Fechar mini-widget flutuante','Zwevende mini-widget sluiten','Zamknij pływający mini-widżet','Закрыть мини-виджет','Закрити міні-віджет','Mini widget’ı kapat','إغلاق الأداة العائمة','סגור מיני-וידג׳ט צף','关闭悬浮小组件','關閉懸浮小工具','ミニウィジェットを閉じる','플로팅 미니 위젯 닫기','फ़्लोटिंग मिनी-विजेट बंद करें','Stäng flytande mini-widget','Luk flydende mini-widget','Lukk flytende mini-widget','Sulje kelluva mini-widget','Zavřít plovoucí mini-widget','Κλείσιμο mini-widget','Închide mini-widget-ul','Lebegő mini-widget bezárása','Đóng tiện ích nổi','ปิดมินิวิดเจ็ตลอย','Tutup mini-widget mengambang','Tanca el mini-giny flotant'],
    'Actualiser les widgets': ['Refresh widgets','Actualizar widgets','Widgets aktualisieren','Aggiorna widget','Atualizar widgets','Widgets vernieuwen','Odśwież widżety','Обновить виджеты','Оновити віджети','Widget’ları yenile','تحديث الأدوات','רענן וידג׳טים','刷新小组件','重新整理小工具','ウィジェットを更新','위젯 새로고침','विजेट रीफ़्रेश करें','Uppdatera widgetar','Opdater widgets','Oppdater widgets','Päivitä widgetit','Obnovit widgety','Ανανέωση widgets','Actualizează widget-urile','Widgetek frissítése','Làm mới tiện ích','รีเฟรชวิดเจ็ต','Segarkan widget','Actualitza els ginys'],
    'Paquet par défaut du widget': ['Default widget deck','Mazo predeterminado del widget','Standard-Stapel des Widgets','Mazzo predefinito del widget','Baralho predefinido do widget','Standaardset voor widget','Domyślna talia widżetu','Колода виджета по умолчанию','Колода віджета за замовчуванням','Varsayılan widget destesi','المجموعة الافتراضية للأداة','חפיסת ברירת מחדל','默认小组件卡组','預設小工具卡組','ウィジェットの既定デッキ','위젯 기본 덱','डिफ़ॉल्ट विजेट डेक','Standardkortlek för widget','Standard-sæt til widget','Standard kortstokk for widget','Widgetin oletuspakka','Výchozí balíček widgetu','Προεπιλεγμένη τράπουλα','Pachet implicit widget','Widget alapértelmezett pakli','Bộ thẻ mặc định của tiện ích','ชุดการ์ดเริ่มต้นของวิดเจ็ต','Dek default widget','Paquet per defecte del giny'],
    'Choisir le paquet': ['Choose deck','Elegir mazo','Stapel wählen','Scegli mazzo','Escolher baralho','Kies set','Wybierz talię','Выберите колоду','Оберіть колоду','Deste seç','اختر المجموعة','בחר חפיסה','选择卡组','選擇卡組','デッキを選択','덱 선택','डेक चुनें','Välj kortlek','Vælg sæt','Velg kortstokk','Valitse pakka','Vyberte balíček','Επιλογή τράπουλας','Alege pachetul','Pakli kiválasztása','Chọn bộ thẻ','เลือกชุดการ์ด','Pilih dek','Tria el paquet'],
    'à réviser': ['due','por repasar','fällig','da ripassare','por rever','te herhalen','do powtórki','к повторению','до повторення','tekrar','للمراجعة','ללימוד','待复习','待複習','件復習','복습','शेष','att öva','til øvelse','å øve','kerrattavaa','k opakování','για μελέτη','de recapitulat','ismétlendő','cần ôn','ต้องทบทวน','perlu diulang','per repassar'],
  };

  // Construire un index rapide lang -> Map(fr -> translated)
  const LANG_INDEX = {};
  TARGETS.forEach((lang, col) => {
    const map = new Map();
    for (const [fr, arr] of Object.entries(T)) {
      if (arr[col]) map.set(fr, arr[col]);
    }
    LANG_INDEX[lang] = map;
  });

  // Traduction dynamique des compteurs & motifs fréquents (avec fallback propre en anglais si non spécifique)
  const DYNAMIC_UNITS = {
    cards: { en: 'cards', es: 'tarjetas', de: 'Karten', it: 'carte', pt: 'cartões', nl: 'kaarten', pl: 'fiszek', ru: 'карт.', uk: 'карт.', tr: 'kart', ar: 'بطاقات', he: 'כרטיסיות', zh: '张卡片', 'zh-TW': '張卡片', ja: '枚', ko: '장', hi: 'कार्ड', sv: 'kort', da: 'kort', no: 'kort', fi: 'korttia', cs: 'karet', el: 'κάρτες', ro: 'cartonașe', hu: 'kártya', vi: 'thẻ', th: 'การ์ด', id: 'kartu', ca: 'targetes' },
    due: { en: 'due', es: 'por repasar', de: 'fällig', it: 'da ripassare', pt: 'por rever', nl: 'te herhalen', pl: 'do powtórki', ru: 'к повторению', uk: 'до повторення', tr: 'tekrar', ar: 'للمراجعة', he: 'ללימוד', zh: '待复习', 'zh-TW': '待複習', ja: '件復習', ko: '복습', hi: 'शेष', sv: 'att öva', da: 'til øvelse', no: 'å øve', fi: 'kerrattavaa', cs: 'k opakování', el: 'για μελέτη', ro: 'de recapitulat', hu: 'ismétlendő', vi: 'cần ôn', th: 'ต้องทบทวน', id: 'perlu diulang', ca: 'per repassar' },
    days: { en: 'days', es: 'días', de: 'Tage', it: 'giorni', pt: 'dias', nl: 'dagen', pl: 'dni', ru: 'дн.', uk: 'дн.', tr: 'gün', ar: 'أيام', he: 'ימים', zh: '天', 'zh-TW': '天', ja: '日', ko: '일', hi: 'दिन', sv: 'dagar', da: 'dage', no: 'dager', fi: 'päivää', cs: 'dnů', el: 'ημέρες', ro: 'zile', hu: 'nap', vi: 'ngày', th: 'วัน', id: 'hari', ca: 'dies' },
    decks: { en: 'decks', es: 'mazos', de: 'Stapel', it: 'mazzi', pt: 'baralhos', nl: 'sets', pl: 'talii', ru: 'колод', uk: 'колод', tr: 'deste', ar: 'مجموعات', he: 'חפיסות', zh: '个卡组', 'zh-TW': '個卡組', ja: 'デッキ', ko: '덱', hi: 'डेक', sv: 'kortlekar', da: 'sæt', no: 'kortstokker', fi: 'pakkaa', cs: 'balíčků', el: 'τράπουλες', ro: 'pachete', hu: 'pakli', vi: 'bộ thẻ', th: 'ชุด', id: 'dek', ca: 'paquets' },
    study: { en: 'Study', es: 'Repasar', de: 'Lernen', it: 'Ripassa', pt: 'Rever', nl: 'Oefenen', pl: 'Ucz się', ru: 'Учить', uk: 'Вчити', tr: 'Çalış', ar: 'مراجعة', he: 'למד', zh: '复习', 'zh-TW': '複習', ja: '学習', ko: '복습', hi: 'अध्ययन', sv: 'Öva', da: 'Øv', no: 'Øv', fi: 'Opiskele', cs: 'Učit se', el: 'Μελέτη', ro: 'Studiază', hu: 'Tanulás', vi: 'Ôn tập', th: 'ทบทวน', id: 'Belajar', ca: 'Repassa' },
    left: { en: 'left', es: 'restantes', de: 'übrig', it: 'rimanenti', pt: 'restantes', nl: 'over', pl: 'pozostało', ru: 'осталось', uk: 'залишилось', tr: 'kaldı', ar: 'متبقية', he: 'נותרו', zh: '张剩余', 'zh-TW': '張剩餘', ja: '残り', ko: '남음', hi: 'शेष', sv: 'kvar', da: 'tilbage', no: 'igjen', fi: 'jäljellä', cs: 'zbývá', el: 'απομένουν', ro: 'rămase', hu: 'hátra', vi: 'còn lại', th: 'เหลือ', id: 'tersisa', ca: 'restants' },
  };

  function u(kind, lang) {
    return (DYNAMIC_UNITS[kind] && DYNAMIC_UNITS[kind][lang]) || DYNAMIC_UNITS[kind].en;
  }

  function translateText(raw, lang = activeLang) {
    if (!raw || lang === 'fr') return raw;
    const trimmed = raw.trim();
    if (!trimmed) return raw;
    const lead = raw.slice(0, raw.indexOf(trimmed));
    const trail = raw.slice(raw.indexOf(trimmed) + trimmed.length);

    const map = LANG_INDEX[lang];
    if (map && map.has(trimmed)) return lead + map.get(trimmed) + trail;

    let m;
    if ((m = trimmed.match(/^(\d+)\s+cartes?\s+à\s+réviser\s+·\s+environ\s+(\d+)\s+minutes?$/))) {
      return `${lead}${m[1]} ${u('cards', lang)} · ~${m[2]} min${trail}`;
    }
    if ((m = trimmed.match(/^(\d+)\s+cartes?\s+à\s+réviser\s+\(environ\s+(\d+)\s+min\)\.$/))) {
      return `${lead}${m[1]} ${u('cards', lang)} ${u('due', lang)} (~${m[2]} min).${trail}`;
    }
    if ((m = trimmed.match(/^Révision\s*:\s*«\s*(.+)\s*»$/))) {
      return `${lead}${u('study', lang)}: “${m[1]}”${trail}`;
    }
    if ((m = trimmed.match(/^(\d+)\s+à\s+réviser$/))) {
      return `${lead}${m[1]} ${u('due', lang)}${trail}`;
    }
    if ((m = trimmed.match(/^Réviser\s+(\d+)\s+cartes?$/))) {
      return `${lead}${u('study', lang)} (${m[1]})${trail}`;
    }
    if ((m = trimmed.match(/^Réviser\s*\((\d+)\)$/))) {
      return `${lead}${u('study', lang)} (${m[1]})${trail}`;
    }
    if ((m = trimmed.match(/^(\d+)\s+cartes?$/))) {
      return `${lead}${m[1]} ${u('cards', lang)}${trail}`;
    }
    if ((m = trimmed.match(/^(\d+)\s+paquets?$/))) {
      return `${lead}${m[1]} ${u('decks', lang)}${trail}`;
    }
    if ((m = trimmed.match(/^(\d+)\s+jours?$/))) {
      return `${lead}${m[1]} ${u('days', lang)}${trail}`;
    }
    if ((m = trimmed.match(/^(\d+)\s+restantes?$/))) {
      return `${lead}${m[1]} ${u('left', lang)}${trail}`;
    }
    if ((m = trimmed.match(/^(\d+)\s+%\s+du\s+paquet\s+à\s+jour$/))) {
      return `${lead}${m[1]} %${trail}`;
    }
    if ((m = trimmed.match(/^(\d+)\s+pour\s+aujourd’hui$/))) {
      return `${lead}${m[1]} ${u('due', lang)}${trail}`;
    }
    if ((m = trimmed.match(/^sur\s+(\d+)\s+cartes$/))) {
      return `${lead}/ ${m[1]} ${u('cards', lang)}${trail}`;
    }
    if ((m = trimmed.match(/^(Toutes|À étudier|En cours|Maîtrisées|À réviser|Prioritaires|Gelées)\s*\((\d+)\)$/))) {
      const label = (map && map.get(m[1])) || (m[1] === 'Toutes' ? 'All' : m[1] === 'À réviser' ? u('due', lang) : m[1]);
      return `${lead}${label} (${m[2]})${trail}`;
    }
    if ((m = trimmed.match(/^(\d+)×\/j\s*·\s*(\d+)h–(\d+)h$/))) {
      return `${lead}${m[1]}× · ${m[2]}:00–${m[3]}:00${trail}`;
    }
    if ((m = trimmed.match(/^dans\s+(\d+)\s*j$/))) {
      return `${lead}+${m[1]}${LANG_INDEX[lang]?.get('j') || 'd'}${trail}`;
    }
    if ((m = trimmed.match(/^dans\s+(\d+)\s*min$/))) {
      return `${lead}+${m[1]}m${trail}`;
    }
    return raw;
  }

  const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'CODE', 'PRE', 'TEXTAREA', 'NOSCRIPT', 'SVG']);
  function isSkippedNode(el) {
    if (!el || el.nodeType !== 1) return false;
    if (SKIP_TAGS.has(el.tagName)) return true;
    if (el.hasAttribute('data-no-i18n')) return true;
    if (el.classList && (el.classList.contains('nf-q') || el.classList.contains('nf-a'))) return true;
    return false;
  }

  function translateRoot(root = document.body) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (node.nodeType === 1) return isSkippedNode(node) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    let cur;
    while ((cur = walker.nextNode())) {
      if (cur.nodeType === 3) {
        const val = cur.nodeValue;
        if (!val || !val.trim()) continue;
        if (cur._nfOrig === undefined) cur._nfOrig = val;
        const next = translateText(cur._nfOrig, activeLang);
        if (cur.nodeValue !== next) cur.nodeValue = next;
      } else if (cur.nodeType === 1) {
        ['placeholder', 'title', 'aria-label'].forEach((attr) => {
          if (!cur.hasAttribute(attr)) return;
          const k = `_nfAttr_${attr}`;
          if (cur[k] === undefined) cur[k] = cur.getAttribute(attr);
          const next = translateText(cur[k], activeLang);
          if (cur.getAttribute(attr) !== next) cur.setAttribute(attr, next);
        });
      }
    }
  }

  let observer = null;
  let queued = false;
  let pendingRoots = new Set();

  function scheduleTranslate(el) {
    if (!el) return;
    pendingRoots.add(el);
    if (queued) return;
    queued = true;
    queueMicrotask(() => {
      queued = false;
      const list = [...pendingRoots];
      pendingRoots.clear();
      if (observer) observer.disconnect();
      try {
        list.forEach((n) => {
          if (n && n.isConnected) translateRoot(n);
        });
      } finally {
        startObserver();
      }
    });
  }

  function startObserver() {
    if (!document.body || typeof MutationObserver === 'undefined') return;
    if (!observer) {
      observer = new MutationObserver((mutations) => {
        if (activeLang === 'fr') return;
        for (const m of mutations) {
          if (m.type === 'childList' && m.addedNodes.length) {
            m.addedNodes.forEach((n) => {
              if (n.nodeType === 1 && !isSkippedNode(n)) scheduleTranslate(n);
              else if (n.nodeType === 3 && n.parentElement && !isSkippedNode(n.parentElement)) scheduleTranslate(n.parentElement);
            });
          }
        }
      });
    }
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function applyDocumentMeta() {
    const meta = LANG_META[activeLang] || LANG_META.fr;
    document.documentElement.lang = activeLang;
    document.documentElement.dir = meta.rtl ? 'rtl' : 'ltr';
    if (document.title !== meta.title) document.title = meta.title;
  }

  function setPreference(nextPref) {
    pref = nextPref === 'auto' || SUPPORTED.includes(nextPref) ? nextPref : 'auto';
    try { localStorage.setItem(STORAGE_KEY, pref); } catch (e) {}
    activeLang = pref === 'auto' ? detectDeviceLang() : pref;
    applyDocumentMeta();
    if (observer) observer.disconnect();
    try {
      translateRoot(document.body);
    } finally {
      startObserver();
    }
    window.dispatchEvent(new CustomEvent('nf-lang-change', { detail: { pref, lang: activeLang } }));
  }

  function init() {
    applyDocumentMeta();
    if (activeLang !== 'fr') translateRoot(document.body);
    startObserver();
  }

  applyDocumentMeta();

  window.nfI18n = {
    init,
    t: (str) => translateText(String(str ?? ''), activeLang),
    translateRoot,
    getPref: () => pref,
    getLang: () => activeLang,
    getDeviceLang: detectDeviceLang,
    getLocale: () => (LANG_META[activeLang] || LANG_META.fr).locale,
    getDaysShort: () => (LANG_META[activeLang] || LANG_META.fr).days,
    getLanguages: () => SUPPORTED.map((id) => ({ id, ...LANG_META[id] })),
    getLangMeta: (id = activeLang) => LANG_META[id] || LANG_META.fr,
    setPreference,
  };
})();
