# Dashboard Redesign Plan

## 1. Mevcut Durum Analizi (Admin Rolü)
- **Monolitik yapı:** Tek dosyada 1.900+ satır kod olması bileşenlerin bağımsız geliştirilebilirliğini engelliyor.
- **Görsel karmaşa:** Farklı kartlar ve modüller kendi renk paletlerini kullanıyor; arka plan/tipografi kontrastı tutarsız.
- **Yerleşim sorunları:** Kart grid'leri değişken yüksekliklere sahip, aralıklar tutarsız ve bilgi hiyerarşisi belirsiz.
- **Modaller:** İçerik yoğunluğu ve kaydırma davranışı kullanıcıyı yoruyor, veri tablosu gibi bilgileri yönetmek zor.
- **Finansal veriler:** Gelir, gider ve kar dağılımları tek alanda toplanmadığı için admin kullanıcısının önceliklerini karşılamak zor.

## 2. Tasarım Hedefleri (Admin Odaklı)
1. Admin kullanıcılarının kritik finansal/KPI verilerine tek bakışta erişmesini sağlamak.
2. Finans, stok ve servis akışlarını aynı sayfada ancak sekmeli yapı ile ayrıştırmak.
3. Modalleri kısa formlar ve tablo bileşenlerine bölerek okunabilirliği artırmak.
4. Kod tarafında görsel bileşenleri yeniden kullanılabilir küçük parçalara ayırmak.

## 3. Önerilen Sayfa Mimarisi
- **Üst Çubuk:** PageToolbar + tarih filtresi (tasarımını sadeleştirip daha kompakt hale getir).
- **Hero / KPI Şeridi:** 4 adede kadar kritik metrik (Gelir, Kar, Net Akış, Servis Net) tek satırda büyük değerlerle.
- **Sekmeli İçerik:** "Finans", "Stok", "Servis" gibi sekmeler; admin rolüne özel tüm içerik bu sekmelerde.
- **İkincil Paneller:** Grafikler, listeler ve tablolara ayrılmış kartlar; maksimum iki kolonlu layout (xl:3) ile tutarlı yükseklikler.
- **Özet Bölümü:** Net akış, gelir/gider dağılımları için mini chart veya progress bar kullanımı.

## 4. Görsel Stil Kılavuzu
- **Renk:** Tailwind temel paleti (slate/gray) + aksan olarak tek ana renk (ör. `blue-600`).
- **Arka Plan:** Genel arka planı `bg-slate-50`, kartları `bg-white` + ince border + `shadow-sm`.
- **Tipografi:** Başlıklar `text-lg font-semibold text-slate-900`, açıklamalar `text-sm text-slate-500`.
- **Spacing:** Kart içlerinde `p-5`, grid aralıklarında `gap-5`, sayfa üst/alt padding `py-6`.
- **Icon Kullanımı:** Lucide ikonlarını 20px boyutunda ve tek renk kullan; kartlarda ikon yerine metrik / grafik tercih et.

## 5. Bileşenleştirme Planı
| Bileşen | Görev | Not |
| --- | --- | --- |
| `DashboardLayout` | Admin'e özel üst toolbar + sekmeli yapı | Sekme seçimi state'ini içerir |
| `KpiGrid` & `KpiCard` | Önemli metriklerin listesi | Trend göstergesi opsiyonel prop |
| `CashFlowPanel` | Gelir/Gider tabloları + özet | Bileşen içi tabs ile servis/kasa ayrımı |
| `CarSalesPanel` | Araç satış metrikleri | Listeyi accordion veya compact tabloya çevir |
| `ServiceManagementPanel` | Servis gelir/gider yönetimi | Modalleri sadeleştirir |
| `Modal` varyantları | Servis ve gider düzenleme ekranları | Form öğelerini `react-hook-form` ile düzenle |

## 6. Veri Sunumu İyileştirmeleri
- **Formatlama:** Para ve adet değerlerini tek yardımcı fonksiyonla formatla (`useCurrencyFormatter`).
- **Durumsal İkonlar:** Trend değerleri için yeşil/kırmızı akış yerine +/− rozetleri.
- **Grafikler:** Net nakit akışı ve satış trendleri için mini sparkline veya bar chart (eğer mevcutsa `recharts` / `nivo`).
- **Tablo sadeleştirme:** Scroll yerine paginasyon veya üstten arama filtreleri.

## 7. Yol Haritası
1. Mevcut Dashboard'u modüler bileşenlere refaktör et (admin odaklı).
2. Yeni layout ve grid yapısını uygula, renk/spacing kılavuzunu devreye al.
3. Sekmeli içerik yapılandır; finans/stok/servis bölümlerini ayrı hale getir.
4. Modal içeriklerini compact forma dönüştür, doğrulama mesajlarını standardize et.
5. Nihai UX incelemesi yap, kritik metrikler için küçük grafik/rozet ekle.

## 8. Açık Sorular & Notlar
- Finansal metriklerin doğruluğu için backend API limitleri gözden geçirilmeli (ör. veri kaynağı tazeleme süresi).
- Grafik kütüphanesi tercihine göre ek dependency gerekebilir; proje politikası sorulmalı.
- Roller arası yetki farkları tasarımda netleştirilmeli (ör. reception servis modallerine erişebilir mi?).
