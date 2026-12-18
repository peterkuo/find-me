'use strict';

const messages = {
  "en": {
    "name": "English",
    "language": "Language",
    "auto": "Automatic",
    "help": "Help",
    "close": "Close",
    "installApple": "In Safari, tap Share → Add to Home Screen → Add.",
    "installAndroid": "In Chrome, open the ⋮ menu and choose Install or Add to Home screen. Follow the prompts.",
    "download": "Download offline HTML",
    "author": "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    "clear": "Clear"
  },
  "zh-TW": {
    "name": "繁體中文",
    "language": "語言",
    "auto": "自動偵測",
    "help": "使用說明",
    "close": "關閉",
    "installApple": "在 Safari 點「分享」→「加入主畫面」→「加入」。",
    "installAndroid": "在 Chrome 點「⋮」，選擇「安裝」或「加到主畫面」，再依畫面提示操作。",
    "download": "下載離線版 HTML",
    "author": "TaiOne，諧音「臺灣」。希望你喜歡這些小工具，也因此多喜歡臺灣一點。",
    "clear": "清除"
  },
  "zh-CN": {
    "name": "简体中文",
    "language": "语言",
    "auto": "自动检测",
    "help": "使用说明",
    "close": "关闭",
    "installApple": "在 Safari 中点“分享”→“添加到主屏幕”→“添加”。",
    "installAndroid": "在 Chrome 中点按“⋮”，选择“安装”或“添加到主屏幕”，再按提示操作。",
    "download": "下载离线版 HTML",
    "author": "TaiOne，谐音“台湾”。希望你喜欢这些小工具，也因此多喜欢台湾一点。",
    "clear": "清除"
  },
  "ja": {
    "name": "日本語",
    "language": "言語",
    "auto": "自動",
    "help": "使い方",
    "close": "閉じる",
    "installApple": "Safari で「共有」→「ホーム画面に追加」→「追加」。",
    "installAndroid": "Chrome で「⋮」をタップし、「インストール」または「ホーム画面に追加」を選んで画面の指示に従います。",
    "download": "オフライン版 HTML を保存",
    "author": "TaiOne は「台湾」と響きが似ています。この小さなツールを気に入って、台湾のことも少し好きになってくれたらうれしいです。",
    "clear": "クリア"
  },
  "ko": {
    "name": "한국어",
    "language": "언어",
    "auto": "자동",
    "help": "도움말",
    "close": "닫기",
    "installApple": "Safari에서 공유 → 홈 화면에 추가 → 추가를 탭하세요.",
    "installAndroid": "Chrome에서 ⋮ 메뉴를 열고 설치 또는 홈 화면에 추가를 선택한 다음 화면 안내를 따르세요.",
    "download": "오프라인 HTML 다운로드",
    "author": "TaiOne은 대만의 영어 이름인 Taiwan과 발음이 비슷해요. 이 작은 도구들이 마음에 드셨다면 대만도 조금 더 좋아해 주시면 좋겠어요.",
    "clear": "초기화"
  },
  "es": {
    "name": "Español",
    "language": "Idioma",
    "auto": "Automático",
    "help": "Ayuda",
    "close": "Cerrar",
    "installApple": "En Safari, toca Compartir → Añadir a pantalla de inicio → Añadir.",
    "installAndroid": "En Chrome, abre el menú ⋮, elige Instalar o Añadir a la pantalla de inicio y sigue las instrucciones.",
    "download": "Descargar HTML sin conexión",
    "author": "TaiOne suena a Taiwán. Si te gustan estas pequeñas herramientas, espero que también le tomes un poco más de cariño a Taiwán.",
    "clear": "Borrar"
  },
  "pt": {
    "name": "Português",
    "language": "Idioma",
    "auto": "Automático",
    "help": "Ajuda",
    "close": "Fechar",
    "installApple": "No Safari, toque em Compartilhar → Adicionar à Tela de Início → Adicionar.",
    "installAndroid": "No Chrome, abra o menu ⋮, escolha Instalar ou Adicionar à tela inicial e siga as instruções.",
    "download": "Baixar HTML para uso offline",
    "author": "TaiOne soa como Taiwan. Se você gostar destas pequenas ferramentas, espero que goste um pouquinho mais de Taiwan também.",
    "clear": "Limpar"
  },
  "fr": {
    "name": "Français",
    "language": "Langue",
    "auto": "Automatique",
    "help": "Aide",
    "close": "Fermer",
    "installApple": "Dans Safari, touchez Partager → Sur l’écran d’accueil → Ajouter.",
    "installAndroid": "Dans Chrome, ouvrez le menu ⋮, choisissez Installer ou Ajouter à l’écran d’accueil, puis suivez les instructions.",
    "download": "Télécharger le fichier HTML hors ligne",
    "author": "TaiOne se prononce presque comme Taïwan. Si ces petits outils vous plaisent, j’espère qu’ils vous feront aimer Taïwan un peu plus.",
    "clear": "Effacer"
  },
  "de": {
    "name": "Deutsch",
    "language": "Sprache",
    "auto": "Automatisch",
    "help": "Hilfe",
    "close": "Schließen",
    "installApple": "In Safari auf Teilen → Zum Home-Bildschirm → Hinzufügen tippen.",
    "installAndroid": "Öffne in Chrome das Menü ⋮, wähle „Installieren“ oder „Zum Startbildschirm hinzufügen“ und folge den Anweisungen.",
    "download": "HTML für die Offline-Nutzung laden",
    "author": "TaiOne klingt wie Taiwan. Wenn dir diese kleinen Helfer gefallen, hoffe ich, dass dir auch Taiwan ein wenig mehr ans Herz wächst.",
    "clear": "Löschen"
  },
  "it": {
    "name": "Italiano",
    "language": "Lingua",
    "auto": "Automatica",
    "help": "Guida",
    "close": "Chiudi",
    "installApple": "In Safari tocca Condividi → Aggiungi alla schermata Home → Aggiungi.",
    "installAndroid": "In Chrome, apri il menu ⋮, scegli Installa o Aggiungi a schermata Home e segui le istruzioni.",
    "download": "Scarica HTML per l’uso offline",
    "author": "TaiOne suona come Taiwan. Se questi piccoli strumenti ti piacciono, spero che ti facciano amare un po’ di più anche Taiwan.",
    "clear": "Azzera"
  },
  "ru": {
    "name": "Русский",
    "language": "Язык",
    "auto": "Автоматически",
    "help": "Справка",
    "close": "Закрыть",
    "installApple": "В Safari нажмите «Поделиться» → «На экран Домой» → «Добавить».",
    "installAndroid": "В Chrome откройте меню ⋮, выберите «Установить» или «Добавить на главный экран» и следуйте инструкциям.",
    "download": "Скачать HTML для работы офлайн",
    "author": "TaiOne созвучно слову «Тайвань». Надеюсь, если вам понравятся эти маленькие инструменты, Тайвань тоже станет вам чуточку ближе.",
    "clear": "Сброс"
  },
  "tr": {
    "name": "Türkçe",
    "language": "Dil",
    "auto": "Otomatik",
    "help": "Yardım",
    "close": "Kapat",
    "installApple": "Safari’de Paylaş → Ana Ekrana Ekle → Ekle seçeneklerine dokunun.",
    "installAndroid": "Chrome’da ⋮ menüsünü açın, Yükle veya Ana ekrana ekle seçeneğine dokunun ve talimatları izleyin.",
    "download": "Çevrimdışı HTML dosyasını indir",
    "author": "TaiOne, Tayvan gibi okunuyor. Umarım bu küçük araçları beğenir ve Tayvan’ı da biraz daha seversiniz.",
    "clear": "Sıfırla"
  },
  "ar": {
    "name": "العربية",
    "language": "اللغة",
    "auto": "تلقائي",
    "help": "المساعدة",
    "close": "إغلاق",
    "installApple": "في Safari اختر مشاركة ← إضافة إلى الشاشة الرئيسية ← إضافة.",
    "installAndroid": "في Chrome، افتح قائمة ⋮ واختر «تثبيت» أو «إضافة إلى الشاشة الرئيسية»، ثم اتبع التعليمات.",
    "download": "تنزيل ملف HTML للعمل دون اتصال",
    "author": "يُشبه نطق TaiOne اسم تايوان. إذا أعجبتك هذه الأدوات الصغيرة، فأتمنى أن تحبّ تايوان أكثر قليلًا أيضًا.",
    "clear": "مسح"
  },
  "hi": {
    "name": "हिन्दी",
    "language": "भाषा",
    "auto": "स्वचालित",
    "help": "सहायता",
    "close": "बंद करें",
    "installApple": "Safari में शेयर करें → होम स्क्रीन पर जोड़ें → जोड़ें पर टैप करें।",
    "installAndroid": "Chrome में ⋮ मेन्यू खोलें, इंस्टॉल करें या होम स्क्रीन पर जोड़ें चुनें और निर्देशों का पालन करें।",
    "download": "ऑफ़लाइन इस्तेमाल के लिए HTML डाउनलोड करें",
    "author": "TaiOne सुनने में ताइवान जैसा लगता है। उम्मीद है कि अगर आपको ये छोटे-छोटे टूल पसंद आएँ, तो ताइवान भी थोड़ा और प्यारा लगेगा।",
    "clear": "रीसेट"
  },
  "bn": {
    "name": "বাংলা",
    "language": "ভাষা",
    "auto": "স্বয়ংক্রিয়",
    "help": "সহায়তা",
    "close": "বন্ধ করুন",
    "installApple": "Safari-তে শেয়ার → হোম স্ক্রিনে যোগ করুন → যোগ করুন চাপুন।",
    "installAndroid": "Chrome-এ ⋮ মেনু খুলুন, ইনস্টল করুন বা হোম স্ক্রিনে যোগ করুন বেছে নিন এবং নির্দেশনা অনুসরণ করুন।",
    "download": "অফলাইনে ব্যবহারের জন্য HTML ডাউনলোড করুন",
    "author": "TaiOne নামটি শুনতে তাইওয়ানের মতো। আশা করি এই ছোট ছোট টুলগুলো আপনার ভালো লাগলে তাইওয়ানকেও আরেকটু বেশি ভালো লাগবে।",
    "clear": "মুছুন"
  },
  "id": {
    "name": "Bahasa Indonesia",
    "language": "Bahasa",
    "auto": "Otomatis",
    "help": "Bantuan",
    "close": "Tutup",
    "installApple": "Di Safari, ketuk Bagikan → Tambah ke Layar Utama → Tambah.",
    "installAndroid": "Di Chrome, buka menu ⋮, pilih Instal atau Tambahkan ke layar utama, lalu ikuti petunjuknya.",
    "download": "Unduh HTML untuk penggunaan offline",
    "author": "TaiOne terdengar seperti Taiwan. Jika Anda menyukai alat-alat kecil ini, semoga Anda juga makin menyukai Taiwan.",
    "clear": "Hapus"
  },
  "vi": {
    "name": "Tiếng Việt",
    "language": "Ngôn ngữ",
    "auto": "Tự động",
    "help": "Hướng dẫn",
    "close": "Đóng",
    "installApple": "Trong Safari, chạm Chia sẻ → Thêm vào MH chính → Thêm.",
    "installAndroid": "Trong Chrome, mở trình đơn ⋮, chọn Cài đặt hoặc Thêm vào màn hình chính rồi làm theo hướng dẫn.",
    "download": "Tải tệp HTML dùng ngoại tuyến",
    "author": "TaiOne nghe gần giống Taiwan, tên tiếng Anh của Đài Loan. Nếu bạn thích những công cụ nhỏ này, hy vọng bạn cũng sẽ yêu Đài Loan thêm một chút.",
    "clear": "Xóa"
  },
  "th": {
    "name": "ไทย",
    "language": "ภาษา",
    "auto": "อัตโนมัติ",
    "help": "วิธีใช้",
    "close": "ปิด",
    "installApple": "ใน Safari แตะแชร์ → เพิ่มไปยังหน้าจอโฮม → เพิ่ม",
    "installAndroid": "ใน Chrome ให้เปิดเมนู ⋮ เลือกติดตั้งหรือเพิ่มลงในหน้าจอหลัก แล้วทำตามคำแนะนำ",
    "download": "ดาวน์โหลด HTML สำหรับใช้ออฟไลน์",
    "author": "TaiOne ออกเสียงคล้ายกับคำว่าไต้หวัน ถ้าคุณชอบเครื่องมือเล็ก ๆ เหล่านี้ ก็หวังว่าคุณจะชอบไต้หวันมากขึ้นอีกนิดด้วย",
    "clear": "ล้าง"
  }
};

function matchLanguage(tag) {
  if (!tag) return;
  const [base, ...parts] = tag.toLowerCase().replaceAll('_', '-').split('-');
  if (base === 'zh') {
    if (parts.includes('hant')) return 'zh-TW';
    if (parts.includes('hans')) return 'zh-CN';
    return parts.some(part => ['tw', 'hk', 'mo'].includes(part)) ? 'zh-TW' : 'zh-CN';
  }
  if (Object.hasOwn(messages, base)) return base;
}

function detectLanguage(preferences, language) {
  const primary = preferences?.[0] || language;
  return matchLanguage(primary) || 'en';
}

if (typeof module !== 'undefined') module.exports = { messages, matchLanguage, detectLanguage };
