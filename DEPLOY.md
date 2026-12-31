# SquadVoice — Arkadaşlarınla Paylaşma & Yayınlama Rehberi

Bu proje hem **sunucuyu** hem de **kurulabilir masaüstü/web uygulamasını (PWA)** tek yerden sunar.

## 1. Ücretsiz 7/24 Yayınlama (Render.com — Önerilen)

1. Bu klasörü (`voice-chat-app`) kendi GitHub hesabında yeni bir repoya yükle.
2. [https://render.com](https://render.com) adresine GitHub ile giriş yap.
3. **New + → Web Service** (veya **Blueprint**) seç ve GitHub reponu bağla.
4. Ayarlar (`render.yaml` varsa otomatik dolar):
   - **Build Command:** `npm install --omit=dev`
   - **Start Command:** `npm start`
   - **Instance Type:** `Free`
5. **Deploy** butonuna tıkla. ~1 dakika içinde `https://squadvoice-xxxx.onrender.com` gibi HTTPS'li kalıcı adresin hazır olur!

## 2. Arkadaşların Nasıl İndirir / Kurar?

1. Çıkan `https://...` linkini (veya odanın **🔗 Davet Et** linkini) arkadaşlarına at.
2. Arkadaşın linki Chrome veya Edge'de açtığında üst çubukta **📥 Uygulamayı Kur** butonunu (veya adres çubuğundaki yükleme ikonunu) görecektir.
3. Tek tıkla **SquadVoice** kendi ikonuyla masaüstüne gerçek masaüstü uygulaması olarak kurulur — `.exe` indirmeden, Windows uyarısı almadan!
4. Bir kez **Kayıt Ol** ile hesap oluşturup girdikten sonra **Çıkış Yap** demedikçe her açılışta otomatik bağlı kalır.

## 3. Anında Geçici Paylaşım (Kendi Bilgisayarından)

Buluta yüklemeden hemen test etmek istersen, kendi bilgisayarında `SquadVoice` açıkken bir terminalde şunu çalıştırabilirsin:
```powershell
cloudflared tunnel --url http://localhost:3000
```
Çıkan `https://...trycloudflare.com` linkini arkadaşlarına atman yeterlidir.
