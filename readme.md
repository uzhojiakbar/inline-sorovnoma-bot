# 🗳 Telegram So'rovnoma Boti

Telegram kanallar uchun professional ovoz yig'ish (polling) boti. Bot kanalga avtomatik post joylashtiradi, foydalanuvchilardan kanal obunasini tekshiradi va ovozlarni real vaqtda yangilaydi.

## ✨ Xususiyatlar

- ✅ Kanalga inline tugmalar bilan post yuborish
- ✅ Nomzodlar uchun ovoz yig'ish tizimi
- ✅ Kanal obunasini avtomatik tekshirish
- ✅ Har bir foydalanuvchi faqat bir marta ovoz beradi
- ✅ Real vaqtda ovozlar sonini yangilash
- ✅ SQLite3 ma'lumotlar bazasi
- ✅ Admin paneli (faqat adminlar post yuborishi mumkin)
- ✅ Bir nechta admin qo'llab-quvvatlash
- ✅ Ovoz statistikasini ko'rish

## 🚀 O'rnatish

### 1. Talablar

- Node.js v14 yoki yuqori
- npm yoki yarn
- Telegram bot tokeni
- Telegram kanal

### 2. Loyihani klonlash

```bash
git clone https://github.com/uzhojiakbar/inline-sorovnoma-bot.git
cd inline-sorovnoma-bot
```

### 3. Bog'lamalarni o'rnatish

```bash
npm install
```

### 4. Bot yaratish

1. Telegram'da [@BotFather](https://t.me/BotFather) ga o'ting
2. `/newbot` komandasi bilan yangi bot yarating
3. Bot tokenini oling va saqlang

### 5. Kanalni sozlash

1. Telegram kanalingizni yarating (agar yo'q bo'lsa)
2. Botni kanalga admin qilib qo'shing
3. Botga "Post messages" huquqini bering
4. Kanal username va ID sini oling

**Kanal ID ni olish:**

- [@userinfobot](https://t.me/userinfobot) dan foydalaning
- Yoki botni kanalga qo'shib, biror xabar yuboring va `getUpdates` orqali oling

### 6. Admin ID ni olish

1. [@userinfobot](https://t.me/userinfobot) ga `/start` yuboring
2. O'zingizning Telegram ID ingizni oling

### 7. .env faylini sozlash

`.env.example` faylidan nusxa oling:

```bash
cp .env.example .env
```

`.env` faylini tahrirlang:

```env
# Bot Token - @BotFather dan olingan token
BOT_TOKEN=123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11

# Kanal username (@ belgisisiz)
CHANNEL_USERNAME=your_channel_username

# Kanal ID (masalan: -1001234567890)
CHANNEL_ID=-1001234567890

# Admin Telegram ID lar (vergul bilan ajratilgan)
ADMIN_IDS=123456789,987654321
```

## ▶️ Botni ishga tushirish

Development rejimida:

```bash
npm run dev
```

Production rejimida:

```bash
npm start
```

## 📱 Foydalanish

### Admin komandalar

#### 1. So'rovnoma yuborish

Admin sifatida botga `/sendpoll` komandasi yuboring:

```
/sendpoll
```

Bot avtomatik ravishda kanalga barcha nomzodlar bilan post yuboradi.

#### 2. Statistika ko'rish

Hozirgi ovozlar holatini ko'rish uchun:

```
/stats
```

### Foydalanuvchilar uchun

1. **Kanalda ovoz berish:**

   - Kanal postidagi biror nomzod tugmasini bosing
   - Bot sizni shaxsiy chatga olib keladi

2. **Obuna bo'lish:**

   - Agar kanalga obuna bo'lmagan bo'lsangiz, bot obuna bo'lishni so'raydi
   - "📢 Kanalga obuna bo'lish" tugmasini bosib kanalga o'ting
   - Obuna bo'lgandan keyin "✅ Tekshirish" tugmasini bosing

3. **Ovoz berish:**
   - Bot obunangizni tekshiradi
   - Agar hammasi to'g'ri bo'lsa, ovozingiz qabul qilinadi
   - Kanal postidagi ovozlar soni avtomatik yangilanadi

## 🔧 Sozlashlar

### Nomzodlarni o'zgartirish

`config.js` faylini tahrirlang:

```javascript
candidates: [
  { id: 1, name: "Nomzod ismi 1" },
  { id: 2, name: "Nomzod ismi 2" },
  // ...
];
```

### So'rovnoma matnini o'zgartirish

`config.js` faylida `pollMessage` qismini tahrirlang:

```javascript
pollMessage: `SIZNING SO'ROVNOMA MATNINGIZ

Qo'shimcha ma'lumotlar...`;
```

### Adminlarni boshqarish

`.env` faylida adminlar ro'yxatini yangilang:

```env
ADMIN_IDS=123456789,987654321,111222333
```

## 📂 Loyiha strukturasi

```
inline-sorovnoma-bot/
├── bot.js              # Asosiy bot kodi
├── config.js           # Nomzodlar va matnlar
├── database.js         # SQLite3 ma'lumotlar bazasi
├── package.json        # Loyiha ma'lumotlari
├── .env                # Muhit o'zgaruvchilari (gitignore)
├── .env.example        # .env namunasi
├── .gitignore          # Git e'tibor bermaydigan fayllar
├── votes.db            # SQLite ma'lumotlar bazasi (avtomatik yaratiladi)
└── README.md           # Bu fayl
```

## 🗄 Ma'lumotlar bazasi strukturasi

### `votes` jadvali

Har bir nomzod uchun ovozlar soni:

| Maydon       | Turi    | Tavsif                  |
| ------------ | ------- | ----------------------- |
| candidate_id | INTEGER | Nomzod ID (Primary Key) |
| vote_count   | INTEGER | Ovozlar soni            |

### `user_votes` jadvali

Kim qaysi nomzodga ovoz bergan:

| Maydon       | Turi     | Tavsif                         |
| ------------ | -------- | ------------------------------ |
| user_id      | INTEGER  | Foydalanuvchi ID (Primary Key) |
| candidate_id | INTEGER  | Ovoz berilgan nomzod ID        |
| voted_at     | DATETIME | Ovoz berilgan vaqt             |

### `settings` jadvali

Bot sozlamalari (post ID):

| Maydon | Turi | Tavsif                     |
| ------ | ---- | -------------------------- |
| key    | TEXT | Sozlama nomi (Primary Key) |
| value  | TEXT | Sozlama qiymati            |

## ⚠️ Muhim eslatmalar

1. **Bot huquqlari:**

   - Bot kanalda admin bo'lishi shart
   - "Post messages" huquqi bo'lishi kerak
   - "Delete messages" huquqi tavsiya etiladi

2. **Obuna tekshirish:**

   - Bot kanalda admin bo'lishi kerak
   - Aks holda obunani tekshira olmaydi

3. **Ma'lumotlar bazasi:**

   - `votes.db` fayliga ovozlar saqlanadi
   - Server o'chsa ham ma'lumotlar saqlanadi
   - Backup olishni unutmang!

4. **Xavfsizlik:**
   - `.env` faylini hech qachon repositoryga yuborimang
   - Bot tokenini boshqalarga bermang
   - Admin ID larni e'tibor bilan saqlang

## 🆘 Muammolarni hal qilish

### Bot xabar yubora olmayapti

- ✅ Bot kanalda admin ekanligini tekshiring
- ✅ Kanal ID to'g'ri ekanligini tekshiring
- ✅ Bot tokenini qayta tekshiring

### Ovozlar saqlanmayapti

- ✅ `votes.db` fayliga yozish huquqi borligini tekshiring
- ✅ Ma'lumotlar bazasi xatolarini terminalda ko'ring

### Obuna tekshirish ishlamayapti

- ✅ Bot kanalda admin bo'lishi kerak
- ✅ Kanal ID to'g'ri formatda ekanligini tekshiring (masalan: `-1001234567890`)

### Post yangilanmayapti

- ✅ Bot qayta ishga tushganda post ID yuklanganligini tekshiring
- ✅ Terminalda "✅ Post ID yuklandi" xabarini qidiring

## 🔄 Yangilanishlar

Bot muntazam yangilanadi. Yangilanishlarni olish uchun:

```bash
git pull origin master
npm install
```

## 📝 Litsenziya

MIT License - Batafsil ma'lumot uchun [LICENSE](LICENSE) faylini ko'ring.

## 👨‍💻 Muallif

**Hojiakbar Murodillayev**

- GitHub: [@uzhojiakbar](https://github.com/uzhojiakbar)
- Telegram: [Murodillayev Hojiakbar](https://t.me/murodillayev_hojiakbar)

## 🤝 Hissa qo'shish

Hissa qo'shishni xohlaysizmi? Pull request yuboring yoki issue oching!

1. Fork qiling
2. O'z branch yarating (`git checkout -b feature/AmazingFeature`)
3. O'zgarishlarni commit qiling (`git commit -m 'Add some AmazingFeature'`)
4. Branch ga push qiling (`git push origin feature/AmazingFeature`)
5. Pull Request oching

## ⭐ Qo'llab-quvvatlash

Agar loyiha foydali bo'lsa, ⭐ (star) qo'yishni unutmang!

## 📞 Yordam

Savollar bo'lsa:

- Email: uzhojiakbar3@gmail.com
- Telegram: [Telegram](https://t.me/murodillayev_hojiakbar)

---

**2025 © Murodillayev Hojiakbar. Barcha huquqlar himoyalangan.**
