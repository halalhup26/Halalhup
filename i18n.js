const I18N_TRANSLATIONS = {
  am: {
    title: "ሃላል ሃብ - የክፍያ አስተዳደር",
    refresh: "አድስ",
    saveKey: "Save Key",
    loading: "በመጠባበቅ ላይ...",
    seller: "ሻጭ",
    pending: "በመጠባበቅ ላይ",
    paid: "የተከፈለ",
    status: "ሁኔታ",
    action: "እርምጃ"
  },
  en: {
    title: "Halal Hub - Payouts Admin",
    refresh: "Refresh",
    saveKey: "Save Key",
    loading: "Loading...",
    seller: "Seller",
    pending: "Pending",
    paid: "Paid",
    status: "Status",
    action: "Action"
  },
  pt: {
    title: "Halal Hub - Gestão de Pagamentos",
    refresh: "Atualizar",
    saveKey: "Salvar Chave",
    loading: "Carregando...",
    seller: "Vendedor",
    pending: "Pendente",
    paid: "Pago",
    status: "Status",
    action: "Ação"
  },
  ar: {
    title: "هلال هب - إدارة المدفوعات",
    refresh: "تحديث",
    saveKey: "حفظ المفتاح",
    loading: "جاري التحميل...",
    seller: "البائع",
    pending: "قيد الانتظار",
    paid: "مدفوع",
    status: "الحالة",
    action: "إجراء"
  },
  fr: {
    title: "Halal Hub - Gestion des Paiements",
    refresh: "Actualiser",
    saveKey: "Enregistrer la clé",
    loading: "Chargement...",
    seller: "Vendeur",
    pending: "En attente",
    paid: "Payé",
    status: "Statut",
    action: "Action"
  },
  es: {
    title: "Halal Hub - Gestión de Pagos",
    refresh: "Actualizar",
    saveKey: "Guardar clave",
    loading: "Cargando...",
    seller: "Vendedor",
    pending: "Pendiente",
    paid: "Pagado",
    status: "Estado",
    action: "Acción"
  }
};

function getDirForLang(lang) {
  return lang === "ar" ? "rtl" : "ltr";
}

function applyI18n(lang = "am") {
  const dict = I18N_TRANSLATIONS[lang] || I18N_TRANSLATIONS.am;
  document.documentElement.lang = lang;
  document.documentElement.dir = getDirForLang(lang);
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (dict[key]) {
      el.textContent = dict[key];
    }
  });
}

window.I18N_TRANSLATIONS = I18N_TRANSLATIONS;
window.getDirForLang = getDirForLang;
window.applyI18n = applyI18n;
