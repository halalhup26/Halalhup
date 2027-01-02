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
    action: "እርምጃ",
    noRecords: "ምንም መረጃ አልተገኘም።",
    invalidKey: "የተሳሳተ ወይም የጎደለ Admin Key።"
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
    action: "Action",
    noRecords: "No payout records found.",
    invalidKey: "Invalid or missing Admin Key."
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
    action: "Ação",
    noRecords: "Nenhum registro encontrado.",
    invalidKey: "Chave de admin inválida ou ausente."
  },
  ar: {
    title: "\u0647\u0644\u0627\u0644 \u0647\u0628 - \u0625\u062f\u0627\u0631\u0629 \u0627\u0644\u0645\u062f\u0641\u0648\u0639\u0627\u062a",
    refresh: "\u062a\u062d\u062f\u064a\u062b",
    saveKey: "\u062d\u0641\u0638 \u0627\u0644\u0645\u0641\u062a\u0627\u062d",
    loading: "\u062c\u0627\u0631\u064a \u0627\u0644\u062a\u062d\u0645\u064a\u0644...",
    seller: "\u0627\u0644\u0628\u0627\u0626\u0639",
    pending: "\u0642\u064a\u062f \u0627\u0644\u0627\u0646\u062a\u0638\u0627\u0631",
    paid: "\u0645\u062f\u0641\u0648\u0639",
    status: "\u0627\u0644\u062d\u0627\u0644\u0629",
    action: "\u0625\u062c\u0631\u0627\u0621",
    noRecords: "\u0644\u0627 \u062a\u0648\u062c\u062f \u0633\u062c\u0644\u0627\u062a.",
    invalidKey: "\u0645\u0641\u062a\u0627\u062d \u0627\u0644\u0645\u0633\u0624\u0648\u0644 \u063a\u064a\u0631 \u0635\u0627\u0644\u062d."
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
    action: "Action",
    noRecords: "Aucun paiement trouvé.",
    invalidKey: "Clé admin invalide ou manquante."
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
    action: "Acción",
    noRecords: "No se encontraron registros.",
    invalidKey: "Clave de administrador inválida o faltante."
  }
};

const I18N_STORAGE_KEY = "halalhup_admin_lang";

function getDirForLang(lang) {
  return lang === "ar" ? "rtl" : "ltr";
}

function getSavedLang(fallback = "am") {
  try {
    const saved = window.localStorage.getItem(I18N_STORAGE_KEY);
    if (saved && I18N_TRANSLATIONS[saved]) {
      return saved;
    }
  } catch (_err) {
    // Ignore storage access errors in restricted browsers
  }
  return fallback;
}

function t(key, lang = null) {
  const activeLang = lang || getSavedLang("am");
  const dict = I18N_TRANSLATIONS[activeLang] || I18N_TRANSLATIONS.am;
  return dict[key] || I18N_TRANSLATIONS.en[key] || key;
}

function applyI18n(lang = null) {
  const targetLang = lang && I18N_TRANSLATIONS[lang] ? lang : getSavedLang("am");
  const dict = I18N_TRANSLATIONS[targetLang] || I18N_TRANSLATIONS.am;

  try {
    window.localStorage.setItem(I18N_STORAGE_KEY, targetLang);
  } catch (_err) {
    // Ignore storage write errors
  }

  document.documentElement.lang = targetLang;
  document.documentElement.dir = getDirForLang(targetLang);

  if (dict.title) {
    document.title = dict.title;
  }

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (key && Object.prototype.hasOwnProperty.call(dict, key)) {
      el.textContent = dict[key];
    }
  });
}

window.I18N_TRANSLATIONS = I18N_TRANSLATIONS;
window.getDirForLang = getDirForLang;
window.getSavedLang = getSavedLang;
window.t = t;
window.applyI18n = applyI18n;
