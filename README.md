# Toplumsal Siddet ve Suc Dinamikleri Simulasyonu

Bu proje, bir toplumda siddet eylemlerinin ve suc oranlarinin zaman icindeki degisimini etkileyen sosyo-ekonomik ve hukuksal dinamikleri modelleyen interaktif bir web uygulamasidir.

## Proje Hakkinda

Proje iki ana modulden olusur:

### 1. Yerel Projeksiyon (Turkiye 2016-2026)
Turkiye'nin 2016-2026 yillari arasindaki gercek verilerini kullanarak gelecek yillara yonelik suc, cezaevi mevcudu ve rehabilitasyon tahminleri uretir.

Kullanilan bagimisz degiskenler:
- Issizlik Orani (%)
- Enflasyon / TUFE (%)
- Gini Katsayisi
- Yakalanma Olasiligi (%)
- Ortalama Fiili Ceza Suresi (Yil)
- Egitim Butcesi (GSYH'ye Orani %)

Uretilen bagimli degiskenler:
- Toplam Suc Sayisi
- Tekrar Suc Isleme Orani
- Cezaevi Mevcudu
- Denetimli Serbestlik Vaka Sayisi
- Rehabilitasyon Katilim Sayisi

### 2. Kuresel Analiz (UNODC Verileri)
Dunya Bankasi API uzerinden alinan UNODC kaynakli verilerle 98 ulkenin cinayet oranlari, milli gelir ve issizlik verileri karsilastirilmaktadir.

Icerir:
- En yuksek cinayet oranina sahip 15 ulkenin sutun grafigi
- GDP vs Cinayet Orani scatter plot analizi
- Ulke bazli detayli istatistikler
- Cinsiyet bazli kurban dagilimi (veri mevcut olan ulkeler icin)

## Veri Kaynaklari

- Turkiye Istatistik Kurumu (TUIK)
- Adalet Bakanligi Ceza ve Tevkifevleri Genel Mudurlugu
- Dunya Bankasi API (World Bank Open Data)
- UNODC (Birlesmis Milletler Uyusturucu ve Suc Ofisi)

## Kullanilan Teknolojiler

- HTML, CSS, JavaScript
- Chart.js (Grafik kutuphanesi)
- Google Fonts (Outfit, Inter)
- Font Awesome (Ikon seti)

## Nasil Calistirilir

### Tek Dosya Versiyonu (Onerilen)
`simulation.html` dosyasini herhangi bir tarayicida acin. Baska bir dosyaya ihtiyac yoktur.

### Coklu Dosya Versiyonu
`index.html` dosyasini acin. Bu versiyonda `style.css`, `script.js` ve `global_data.js` dosyalarinin ayni klasorde bulunmasi gerekmektedir.

## Dosya Yapisi

```
simulation.html        -> Tek dosya versiyonu (her sey gomulu)
index.html             -> Ana HTML dosyasi
style.css              -> Tasarim dosyasi
script.js              -> Uygulama mantigi
global_data.js         -> UNODC kuresel veri seti (98 ulke)
fetch_global_data.py   -> Veriyi Dunya Bankasi API'den ceken Python scripti
```

## Gelistirici

Sena Cifci
