import { I18n } from "i18n-js";
import * as Localization from "expo-localization";

export const translations = {
  en: {
    appName: "12TH Travel",
    signIn: "Sign in",
    signUp: "Create account",
    google: "Continue with Google",
    demo: "Continue in demo mode",
    email: "Email",
    password: "Password",
    signOut: "Sign out",
    dashboard: "Travel features",
    lowBattery: "Low-battery travel mode is active",
    supabaseDemo: "Demo mode: add Supabase keys in .env to use the live backend.",
    features: {
      auth: "User Authentication",
      search: "Destination Search",
      map: "Interactive Map",
      gps: "GPS Navigation",
      album: "Trip Photo Album",
      offlineMaps: "Offline Maps Cache",
      booking: "Flight / Hotel Booking",
      itinerary: "Travel Itinerary Planner",
      weather: "Weather Integration",
      currency: "Currency Converter",
      scanner: "Boarding Pass Scanner",
      sos: "Emergency SOS",
      journal: "Travel Journal",
      reminders: "Push Trip Reminders",
      documents: "Document Vault",
      reviews: "Peer Travel Reviews",
      ar: "Augmented Reality Finder",
      battery: "Low-Battery Travel Mode",
      share: "Share Itinerary",
      language: "Multi-language Support"
    }
  },
  es: {
    appName: "12TH Viajes",
    signIn: "Iniciar sesion",
    signUp: "Crear cuenta",
    google: "Continuar con Google",
    demo: "Continuar en modo demo",
    email: "Correo",
    password: "Contrasena",
    signOut: "Cerrar sesion",
    dashboard: "Funciones de viaje",
    lowBattery: "Modo de viaje de baja bateria activo",
    supabaseDemo: "Modo demo: agrega las claves de Supabase en .env para usar el backend real.",
    features: {
      auth: "Autenticacion",
      search: "Busqueda de destinos",
      map: "Mapa interactivo",
      gps: "Navegacion GPS",
      album: "Album de viaje",
      offlineMaps: "Mapas sin conexion",
      booking: "Reserva vuelo / hotel",
      itinerary: "Plan de itinerario",
      weather: "Clima",
      currency: "Conversor de moneda",
      scanner: "Escaner de pase",
      sos: "Emergencia SOS",
      journal: "Diario de viaje",
      reminders: "Recordatorios",
      documents: "Boveda de documentos",
      reviews: "Resenas de viajeros",
      ar: "Buscador AR",
      battery: "Modo baja bateria",
      share: "Compartir itinerario",
      language: "Soporte multilingue"
    }
  },
  ar: {
    appName: "12TH Travel",
    signIn: "تسجيل الدخول",
    signUp: "انشاء حساب",
    google: "المتابعة عبر Google",
    demo: "المتابعة بوضع التجربة",
    email: "البريد الالكتروني",
    password: "كلمة المرور",
    signOut: "تسجيل الخروج",
    dashboard: "ميزات السفر",
    lowBattery: "وضع السفر منخفض البطارية مفعل",
    supabaseDemo: "وضع التجربة: اضف مفاتيح Supabase في ملف .env لاستخدام الخادم الحقيقي.",
    features: {
      auth: "تسجيل المستخدم",
      search: "بحث الوجهات",
      map: "خريطة تفاعلية",
      gps: "ملاحة GPS",
      album: "البوم الرحلة",
      offlineMaps: "خرائط دون اتصال",
      booking: "حجز رحلة / فندق",
      itinerary: "مخطط الرحلة",
      weather: "الطقس",
      currency: "تحويل العملة",
      scanner: "ماسح بطاقة الصعود",
      sos: "طوارئ SOS",
      journal: "يوميات السفر",
      reminders: "تذكيرات الرحلة",
      documents: "خزنة الوثائق",
      reviews: "تقييمات المسافرين",
      ar: "مكتشف AR",
      battery: "وضع البطارية المنخفضة",
      share: "مشاركة الخطة",
      language: "دعم اللغات"
    }
  }
};

const locale = Localization.getLocales?.()[0]?.languageCode || "en";

export const i18n = new I18n(translations);
i18n.locale = Object.keys(translations).includes(locale) ? locale : "en";
i18n.enableFallback = true;

export function t(key, options) {
  return i18n.t(key, options);
}

export function setLocale(localeCode) {
  i18n.locale = Object.keys(translations).includes(localeCode) ? localeCode : "en";
}

export function getDeviceLocale() {
  return locale;
}
