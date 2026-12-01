# 📻 Telsiz — Okul İçi Bas-Konuş (Push-to-Talk) Uygulaması

İnternet üzerinden, gerçek sesli, bas-konuş tarzı çalışan bir "telsiz" uygulaması.
Telefonlar tarayıcıdan (Chrome/Safari) bir web adresine girer, kanal ismini yazar
(örn. `9-A-sinifi`) ve aynı kanaldaki herkesle konuşabilir.

## Nasıl çalışır?
- **Sunucu (server/)**: Sadece "kim kimle konuşacak" bilgisini eşleştirir
  (sinyalleşme). Ses verisi sunucudan GEÇMEZ.
- **İstemci (public/index.html)**: Telefonlar birbirine WebRTC ile
  doğrudan bağlanır ve ses gönderir. Bas-konuş: parmak basılıyken mikrofon
  açık, çekilince kapalı.

Bu yüzden sunucunun **7/24 açık bir yerde** çalışması gerekiyor (senin
bilgisayarında değil) — yoksa telefonlar birbirini bulamaz.

## ⚡ HIZLI YOL (tek yayın, tek link)
Sunucu artık uygulama sayfasını da kendisi veriyor. Yani sadece sunucuyu
yayınlaman yeterli; ayrıca Netlify'a gerek yok.
1. Bu klasörün tamamını (`server` ve `public` birlikte) bir GitHub reposuna yükle.
2. Render.com → New + → Web Service → reponu seç.
   - Root Directory: boş bırak
   - Build Command: `cd server && npm install`
   - Start Command: `cd server && npm start`
3. Deploy bitince Render'ın verdiği `https://...onrender.com` linkini telefonlarda aç.
   Sunucu adresi kutusu kendiliğinden dolar; sadece adını yazıp **Kanala Katıl**'a bas.

Önce iki telefonla dene, sonra herkese dağıt. Aşağıdaki adımlar eski (ayrı
yayın) yöntemi anlatır, istersen atla.

## 1) Sunucuyu yayınlama (ücretsiz seçenek: Render.com)
1. https://render.com üzerinde ücretsiz hesap aç.
2. Bu projeyi bir GitHub reposuna yükle (`server/` klasörünü de içerecek şekilde).
3. Render'da **New + → Web Service** seç, reponu bağla.
4. Ayarlar:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Deploy sonrası sana `https://senin-servisin.onrender.com` gibi bir adres verir.
   WebSocket adresin bunun `wss://` hali olacak: `wss://senin-servisin.onrender.com`

> Alternatifler: Railway.app, Fly.io, Glitch.com — hepsinde mantık aynı.

## 2) İstemciyi (index.html) yayınlama
`public/index.html` tek başına çalışan bir dosya. En kolay yollar:
- GitHub Pages, Netlify veya Vercel'e sürükle-bırak ile yükle.
- Ya da telefonlara doğrudan link olarak da paylaşabilirsin (bazı tarayıcı
  izinleri için `https://` üzerinden açılması gerekir, `http://` değil).

## 3) Kullanım
1. Herkes aynı linki açar.
2. Adını yazar, aynı **kanal adını** yazar (örn: `9-A-sinifi`), sunucu adresine
   `wss://senin-servisin.onrender.com` yazar → **Kanala Katıl**.
3. Mikrofon izni ister → izin ver.
4. Büyük turuncu düğmeye basılı tutunca konuşur, bırakınca dinlemeye döner.

## 📻 Kanal
Bu kurulumda tek kanal var: **İdare**. Herkes otomatik olarak bu kanala girer ve
aynı kanaldakiler birbirini duyar. Sunucu da yalnızca bu kanalı kabul eder.

## 📱 Telefon kilitliyken / arka plandayken ne olur?
Uygulama, telsiz açıkken telefonun ekranının otomatik kilitlenmesini
**Wake Lock** özelliğiyle engellemeye çalışır (bu sayede bağlantı canlı kalır).
Ama şunu bilmen önemli:
- Kullanıcı **elle** ekranı kapatırsa (güç tuşuna basarsa) veya **başka bir
  uygulamaya geçerse**, iOS ve çoğu Android tarayıcısı mikrofonu ve ağ
  bağlantısını birkaç saniye içinde keser. Bu, tarayıcıların pil/gizlilik
  kuralıdır ve web sitesi tarafından aşılamaz.
- Pratik çözüm: Telsizi kullanırken telefonu ekranı açık şekilde önünde
  tutmak (tıpkı normal bir telsiz/interkom gibi).
- Gerçek anlamda "cepte dursun, arka planda hep açık kalsın" davranışı için
  App Store/Play Store'a yüklenen **native bir uygulama** yazmak gerekir —
  bu web tabanlı sürümün kapsamı dışında. İstersen ileride bu yönde
  (React Native / Flutter ile) bir sürüm de konuşabiliriz.

## ⚠️ Diğer sınırlamalar
- **NAT/ağ sorunları:** Bazı okul Wi-Fi ağları veya mobil operatör ağları,
  cihazların doğrudan birbirine bağlanmasını (WebRTC) engelleyebilir. Bu
  durumda bağlantı kurulamaz. Çözüm: ücretsiz bir **TURN sunucusu** eklemek
  (örn. https://www.metered.ca/tools/openrelay/ — ücretsiz kotalı). `index.html`
  içindeki `STUN_SERVERS` listesine onların verdiği TURN bilgisini eklemen yeterli.
- **Kalabalık kanallar:** Bu yapı "mesh" (herkes herkese bağlanır) kullanır,
  bu yüzden bir kanalda ~8-10 kişiden fazlası performansı düşürebilir. Daha
  büyük gruplar için sunucu tarafında ses aktaran bir "SFU" mimarisi gerekir
  (bu, ileri seviye bir yükseltme — istersen ayrıca konuşabiliriz).
- Bu bir okul içi kullanım aracıdır; gerçek 112/acil durum telsizlerinin
  yerine geçmez.

## Yerel test (bilgisayarında denemek için)
```bash
cd server
npm install
npm start
```
Sonra `public/index.html` dosyasını çift tıklayıp tarayıcıda aç, sunucu adresi
olarak `ws://localhost:3000` yaz. (Aynı ağdaki başka bir cihazdan test etmek
için bilgisayarının yerel IP'sini kullanman gerekir, örn. `ws://192.168.1.5:3000`.)
