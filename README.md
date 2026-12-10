# Dertli Dolap — Yunus Emre'nin Hayat Hikâyesi (5 Dakikalık Belgesel Video)

Nezihe Araz'ın 1961 yılında yayımlanan **"Dertli Dolap: Yunus Emre'nin Hayat Hikâyesi"** adlı eserinden ilhamla hazırlanmış, Remotion tabanlı 5 dakikalık (1080p, 30 fps) Türkçe seslendirmeli ve altyazılı belgesel video projesi.

## Belgeselin Yapısı (Nezihe Araz — *Dertli Dolap*)

Nezihe Araz'ın kitabındaki üçlü tasavvufî seyr-i sülûk düzenine sadık kalınarak 10 sahnede kurgulanmıştır:

1. **Önsöz • Dertli Dolap:** Bülbül Hanım'ın beşik hatırası ve 13. yüzyıl Anadolu'su
2. **I. Bölüm • Cünûn:** Sarıköy'de kıtlık ve ilk arayış
3. **I. Bölüm • Cünûn:** Hacı Bektaş-ı Veli dergâhı — *Buğday mı, nefes mi?*
4. **II. Bölüm • Fünûn:** Tapduk Emre'nin kapısında kırk yıl düz odun
5. **II. Bölüm • Fünûn:** Dergâhtan kaçış ve mağaradaki iki derviş menkıbesi
6. **II. Bölüm • Fünûn:** Eşikte vuslat — *"Bizim Yunus!"* ve kilidin açılışı
7. **III. Bölüm • Sükûn:** Konya'da Hz. Mevlâna ile gönül buluşması
8. **III. Bölüm • Sükûn:** Anadolu'yu gezen sevgi ve barış ozanı
9. **III. Bölüm • Sükûn:** Molla Kasım ve ölümsüz şiirlerin sırrı
10. **Final • Vuslat ve Sonsuzluk:** *"Sevelim, sevilelim, dünya kimseye kalmaz."*

## Çalıştırma ve Render

```bash
# Bağımlılıkları yükle
npm install

# Seslendirme, altyazı zamanlamaları ve fon müziğini yeniden üret
python3 scripts/generate_assets.py

# Remotion Studio önizlemesini aç
npm run dev

# MP4 olarak dışa aktar
npx remotion render YunusEmreDertliDolap out/yunus-emre-dertli-dolap.mp4
```
