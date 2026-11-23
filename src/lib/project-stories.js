import { defaultLocale } from "./i18n";

const projectStories = {
  mpais: [
    {
      image: "/images/projects/mpais/4-live-map.png",
      en: {
        title: "Track vessel traffic",
        description: "Port teams use a live AIS map to see vessel positions and monitor movements around the port.",
        imageAlt: "MPAIS live map with vessel positions marked on the water",
      },
      ar: {
        title: "متابعة حركة السفن",
        description: "تتابع فرق الميناء مواقع السفن وحركتها حول الميناء على خريطة مباشرة تستخدم بيانات نظام التعرّف الآلي (AIS).",
        imageAlt: "خريطة MPAIS المباشرة تعرض مواقع السفن على المياه",
      },
      tr: {
        title: "Gemi trafiğini izleme",
        description: "Liman ekipleri, gemilerin konumlarını ve liman çevresindeki hareketlerini canlı AIS haritasından takip eder.",
        imageAlt: "MPAIS canlı haritasında su üzerinde işaretlenen gemi konumları",
      },
    },
    {
      image: "/images/projects/mpais/5-request-review.png",
      en: {
        title: "Review a port request",
        description: "Officers can review a bunkering request, check its details, and follow its status from submission through approval.",
        imageAlt: "MPAIS review screen showing an approved bunkering request and its status history",
      },
      ar: {
        title: "مراجعة طلبات الميناء",
        description: "يراجع الضباط تفاصيل طلب تزويد السفينة بالوقود ويتابعون حالته من تقديمه حتى الموافقة عليه.",
        imageAlt: "شاشة مراجعة في MPAIS تعرض طلب تزويد بالوقود تمت الموافقة عليه وسجل حالته",
      },
      tr: {
        title: "Liman talebini inceleme",
        description: "Liman görevlileri yakıt ikmali talebinin ayrıntılarını inceler ve talebi başvurudan onaya kadar takip eder.",
        imageAlt: "MPAIS inceleme ekranında onaylanmış yakıt ikmali talebi ve durum geçmişi",
      },
    },
  ],
  ea400: [
    {
      image: "/images/projects/ea400/1-overview.png",
      en: {
        title: "Decode raw survey files",
        description: "The parser extracts depth soundings from EA400 binary files and aligns each measurement with its GPS position by timestamp.",
        imageAlt: "EA400 Converter diagram showing survey file processing and export formats",
      },
      ar: {
        title: "فك ترميز ملفات المسح",
        description: "يستخرج البرنامج قياسات الأعماق من ملفات EA400 الثنائية ويربط كل قياس بموقعه عبر مزامنة توقيته مع بيانات GPS.",
        imageAlt: "مخطط EA400 Converter يوضّح معالجة ملفات المسح وصيغ التصدير",
      },
      tr: {
        title: "Ham ölçüm dosyalarını çözümleme",
        description: "Ayrıştırıcı, EA400 ikili dosyalarından derinlik ölçümlerini çıkarır ve her ölçümü zaman damgasına göre GPS konumuyla eşleştirir.",
        imageAlt: "Ölçüm dosyalarının işlenmesini ve dışa aktarma biçimlerini gösteren EA400 Converter şeması",
      },
    },
    {
      image: "/images/projects/ea400/2-map-view.png",
      en: {
        title: "Turn soundings into a map",
        description: "The system builds a seafloor surface and depth contours from valid measurements. Survey teams can inspect the results on an offline map.",
        imageAlt: "EA400 bathymetry map showing a colored depth grid, contours, and survey tracks",
      },
      ar: {
        title: "تحويل القياسات إلى خريطة أعماق",
        description: "يبني النظام نموذجاً لقاع البحر وخطوط أعماق من القياسات الصالحة. ويمكن لفرق المسح استكشاف النتائج على خريطة تعمل دون اتصال.",
        imageAlt: "خريطة EA400 تعرض شبكة أعماق ملوّنة وخطوط كنتور ومسارات المسح",
      },
      tr: {
        title: "Ölçümleri derinlik haritasına dönüştürme",
        description: "Sistem, geçerli ölçümlerden deniz tabanı yüzeyini ve derinlik eğrilerini oluşturur. Ölçüm ekipleri sonuçları çevrimdışı haritada inceleyebilir.",
        imageAlt: "Renkli derinlik ızgarasını, derinlik eğrilerini ve ölçüm rotalarını gösteren EA400 haritası",
      },
    },
  ],
};

export function getProjectStory(slug, locale) {
  return (projectStories[slug] ?? []).map(({ image, ...translations }) => ({
    image,
    ...(translations[locale] ?? translations[defaultLocale]),
  }));
}
