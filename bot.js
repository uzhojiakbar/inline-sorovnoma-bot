require("dotenv").config();
const TelegramBot = require("node-telegram-bot-api");
const { candidates, pollMessage } = require("./config");
const db = require("./database");

const token = process.env.BOT_TOKEN;
const channelUsername = process.env.CHANNEL_USERNAME;
const channelId = process.env.CHANNEL_ID;
const adminIds = process.env.ADMIN_IDS.split(",").map((id) =>
  parseInt(id.trim())
);

const bot = new TelegramBot(token, { polling: true });

let pollMessageId = null; // Kanaldagi post ID

// Bot ishga tushganda post ID ni database dan yuklash
async function loadPollMessageId() {
  try {
    pollMessageId = await db.getPollMessageId();
    if (pollMessageId) {
      console.log(`✅ Post ID yuklandi: ${pollMessageId}`);
    }
  } catch (error) {
    console.error("Post ID yuklanmadi:", error);
  }
}

// Inline klaviaturani yaratish
async function createKeyboard() {
  const keyboard = [];

  for (const candidate of candidates) {
    const votes = await db.getVotes(candidate.id);
    keyboard.push([
      {
        text: `${votes} - ${candidate.name}`,
        url: `https://t.me/${bot.options.username}?start=vote_${candidate.id}`,
      },
    ]);
  }

  return {
    inline_keyboard: keyboard,
  };
}

// Kanal postini yangilash
async function updateChannelPost() {
  if (!pollMessageId) return;

  try {
    const keyboard = await createKeyboard();
    await bot.editMessageReplyMarkup(keyboard, {
      chat_id: channelId,
      message_id: pollMessageId,
    });
  } catch (error) {
    console.error("Post yangilashda xatolik:", error.message);
  }
}

// Kanalga post yuborish
async function sendPollToChannel() {
  try {
    const keyboard = await createKeyboard();
    const message = await bot.sendMessage(channelId, pollMessage, {
      reply_markup: keyboard,
      parse_mode: "HTML",
    });

    pollMessageId = message.message_id;

    // Post ID ni database ga saqlash
    await db.savePollMessageId(pollMessageId);

    console.log(`✅ Post kanalga yuborildi! Message ID: ${pollMessageId}`);

    // Post linkini qo'shish
    const postLink = `https://t.me/${channelUsername}/${pollMessageId}`;
    console.log(`🔗 Post linki: ${postLink}`);

    return message;
  } catch (error) {
    console.error("❌ Kanalga post yuborishda xatolik:", error.message);
    throw error;
  }
}

// Foydalanuvchi kanalga obuna ekanligini tekshirish
async function checkSubscription(userId) {
  try {
    const member = await bot.getChatMember(channelId, userId);
    return ["member", "administrator", "creator"].includes(member.status);
  } catch (error) {
    console.error("Obunani tekshirishda xatolik:", error);
    return false;
  }
}

// /start komandasi
bot.onText(/\/start(.*)/, async (msg, match) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const param = match[1].trim();

  // Agar ovoz berish uchun kelgan bo'lsa
  if (param.startsWith("vote_")) {
    const candidateId = parseInt(param.replace("vote_", ""));
    const candidate = candidates.find((c) => c.id === candidateId);

    if (!candidate) {
      return bot.sendMessage(chatId, "❌ Nomzod topilmadi.");
    }

    // Kanalga obunani tekshirish
    const isSubscribed = await checkSubscription(userId);

    if (!isSubscribed) {
      return bot.sendMessage(
        chatId,
        `📢 Ovoz berish uchun avval kanalga obuna bo'ling!`,
        {
          reply_markup: {
            inline_keyboard: [
              [
                {
                  text: "📢 Kanalga obuna bo'lish",
                  url: `https://t.me/${channelUsername}`,
                },
              ],
              [
                {
                  text: "✅ Tekshirish",
                  callback_data: `check_${candidateId}`,
                },
              ],
            ],
          },
        }
      );
    }

    // Ovoz berish
    const hasVoted = await db.hasUserVoted(userId);
    if (hasVoted) {
      return bot.sendMessage(chatId, "⚠️ Siz allaqachon ovoz bergansiz!");
    }

    await db.addVote(userId, candidateId);
    await bot.sendMessage(
      chatId,
      `✅ Ovozingiz qabul qilindi!\n\n🗳 Siz "${candidate.name}" uchun ovoz berdingiz.`
    );

    // Kanal postini yangilash
    await updateChannelPost();
  } else {
    // Oddiy /start
    bot.sendMessage(
      chatId,
      `👋 Assalomu alaykum!\n\n` +
        `Bu Namangan viloyatidagi eng yaxshi bo'lim boshlig'ini aniqlash uchun so'rovnoma boti.\n\n` +
        `📊 Ovoz berish uchun kanaldagi postdagi tugmalardan foydalaning:\n` +
        `https://t.me/${channelUsername}`
    );
  }
});

// Callback query (tugma bosilganda - faqat "Tekshirish" tugmasi uchun)
bot.on("callback_query", async (query) => {
  const chatId = query.message.chat.id;
  const userId = query.from.id;
  const data = query.data;

  // Obunani tekshirish tugmasi
  if (data.startsWith("check_")) {
    const candidateId = parseInt(data.replace("check_", ""));
    const candidate = candidates.find((c) => c.id === candidateId);

    if (!candidate) {
      return bot.answerCallbackQuery(query.id, {
        text: "❌ Nomzod topilmadi.",
        show_alert: true,
      });
    }

    const isSubscribed = await checkSubscription(userId);

    if (!isSubscribed) {
      return bot.answerCallbackQuery(query.id, {
        text: "❌ Siz hali kanalga obuna bo'lmadingiz!",
        show_alert: true,
      });
    }

    // Ovoz berish
    const hasVoted = await db.hasUserVoted(userId);
    if (hasVoted) {
      return bot.answerCallbackQuery(query.id, {
        text: "⚠️ Siz allaqachon ovoz bergansiz!",
        show_alert: true,
      });
    }

    await db.addVote(userId, candidateId);

    await bot.editMessageText(
      `✅ Ovozingiz qabul qilindi!\n\n🗳 Siz "${candidate.name}" uchun ovoz berdingiz.`,
      {
        chat_id: chatId,
        message_id: query.message.message_id,
      }
    );

    // Kanal postini yangilash
    await updateChannelPost();

    bot.answerCallbackQuery(query.id);
  }
});

// Admin komandasi - postni yuborish
bot.onText(/\/sendpoll/, async (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  // Faqat adminlar yuborishi mumkin
  if (!adminIds.includes(userId)) {
    return bot.sendMessage(
      chatId,
      "❌ Bu komandani faqat admin ishlatishi mumkin!"
    );
  }

  try {
    await sendPollToChannel();
    bot.sendMessage(chatId, "✅ So'rovnoma kanalga muvaffaqiyatli yuborildi!");
  } catch (error) {
    bot.sendMessage(chatId, "❌ Xatolik: " + error.message);
  }
});

// Statistika
bot.onText(/\/stats/, async (msg) => {
  const chatId = msg.chat.id;

  let stats = "📊 SO'ROVNOMA STATISTIKASI\n\n";

  const sortedCandidates = [];
  for (const c of candidates) {
    const votes = await db.getVotes(c.id);
    sortedCandidates.push({ ...c, votes });
  }
  sortedCandidates.sort((a, b) => b.votes - a.votes);

  sortedCandidates.forEach((c, index) => {
    stats += `${index + 1}. ${c.name}\n   📊 ${c.votes} ovoz\n\n`;
  });

  const totalVotes = await db.getTotalVotes();
  stats += `\n✅ Jami ovozlar: ${totalVotes}`;

  bot.sendMessage(chatId, stats);
});

// Botni ishga tushirish
console.log("🤖 Bot ishga tushdi...");

// Bot username ni olish va post ID ni yuklash
bot.getMe().then(async (botInfo) => {
  bot.options.username = botInfo.username;
  console.log(`✅ Bot username: @${botInfo.username}`);

  // Post ID ni database dan yuklash
  await loadPollMessageId();
});
