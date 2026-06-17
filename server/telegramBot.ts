import { DentalDatabase } from "./db";

interface BotState {
  step: "awaiting_phone" | "awaiting_first_name" | "awaiting_last_name";
  phone?: string;
  firstName?: string;
}

const userStates = new Map<number, BotState>();

export function initTelegramBot(token: string) {
  if (!token || token === "DEMO_TOKEN_PLEASE_SET_IN_SECRETS" || token.includes("YOUR_")) {
    console.log("⚠️ Telegram Bot: Token is not configured. Skipping bot polling launch.");
    return;
  }

  console.log("🚀 Telegram Bot: Starting long-polling bot with token " + token.substring(0, 5) + "...");
  let offset = 0;

  async function sendMessage(chatId: number, text: string, replyMarkup?: any) {
    try {
      const body: any = {
        chat_id: chatId,
        text: text,
        parse_mode: "HTML"
      };
      if (replyMarkup) {
        body.reply_markup = replyMarkup;
      }

      await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
    } catch (err) {
      console.error("Error sending Telegram message:", err);
    }
  }

  async function handleMessage(message: any) {
    const chatId = message.chat?.id;
    const userId = message.from?.id;
    const text = message.text?.trim();
    const contact = message.contact;
    const username = message.from?.username || "";

    if (!chatId || !userId) return;

    // Check if user is typing /start or wants to reset state
    if (text === "/start") {
      userStates.set(userId, { step: "awaiting_phone" });
      
      const welcomeText = `<b>Assalomu alaykum!</b> "Maison de Dentiste" xizmatiga xush kelibsiz. 🦷

Tizimda ro'yxatdan o'tish uchun quyidagi tugmani bosib <b>telefon raqamingizni yuboring</b>:`;

      const keyboard = {
        keyboard: [
          [
            {
              text: "📱 Kontaktni ulashish",
              request_contact: true
            }
          ]
        ],
        one_time_keyboard: true,
        resize_keyboard: true
      };

      await sendMessage(chatId, welcomeText, keyboard);
      return;
    }

    const state = userStates.get(userId);

    if (!state) {
      // No active session, prompt to Start
      await sendMessage(chatId, "Iltimos, ro'yxatdan o'tish yoki qayta boshlash uchun /start buyrug'ini yuboring.");
      return;
    }

    if (state.step === "awaiting_phone") {
      let phone = "";
      if (contact && contact.phone_number) {
        phone = contact.phone_number;
      } else if (text) {
        // Simple validation for phone numbers
        const digits = text.replace(/\D/g, "");
        if (digits.length >= 9) {
          phone = text;
        }
      }

      if (!phone) {
        await sendMessage(chatId, "⚠️ Iltimos, pastdagi <b>📱 Kontaktni ulashish</b> tugmasini bosing yoki to'g'ri telefon raqam yozib yuboring (Masalan: +998901234567):");
        return;
      }

      // Ensure start with + if needed
      if (!phone.startsWith("+") && phone.length === 12) {
        phone = "+" + phone;
      } else if (phone.length === 9) {
        phone = "+998" + phone;
      }

      state.phone = phone;
      state.step = "awaiting_first_name";
      userStates.set(userId, state);

      const removeKeyboard = { remove_keyboard: true };
      await sendMessage(chatId, "Ajoyib! Endi iltimos, <b>Ismingizni yozib yuboring:</b>", removeKeyboard);
      return;
    }

    if (state.step === "awaiting_first_name") {
      if (!text) {
        await sendMessage(chatId, "⚠️ Iltimos, ismingizni matn shaklida yozib yuboring:");
        return;
      }

      state.firstName = text;
      state.step = "awaiting_last_name";
      userStates.set(userId, state);

      await sendMessage(chatId, `Rahmat, <b>${text}</b>! Endi esa, iltimos, <b>Familiyangizni yozib yuboring:</b>`);
      return;
    }

    if (state.step === "awaiting_last_name") {
      if (!text) {
        await sendMessage(chatId, "⚠️ Iltimos, familiyangizni matn shaklida yozib yuboring:");
        return;
      }

      const lastName = text;
      const fullName = `${state.firstName} ${lastName}`;
      const phone = state.phone!;

      try {
        // Register in Database
        await DentalDatabase.query(
          "INSERT INTO patients (id, name, phone, telegram_username, created_at) VALUES ($1, $2, $3, $4, $5)",
          [String(userId), fullName, phone, username, new Date().toISOString()]
        );

        userStates.delete(userId); // Clear temporary state upon success

        // Retrieve dynamic server URL
        const appUrl = process.env.APP_URL || "https://ais-dev-2droilru3ij5l3a356bwqb-561691855981.asia-southeast1.run.app";

        const successText = `🎉 <b>Tabriklaymiz, ${fullName}!</b> Ro'yxatdan muvaffaqiyatli o'tdingiz. 
        
Telefon raqamingiz: <b>${phone}</b>

Endi bevosita quyidagi <b>📱 Ilovaga kirish</b> tugmasini bosib dental mini-ilovamizdan to'liq foydalanishingiz mumkin! Shifokorlarimiz qabuliga oson navbat oling, tishlaringizni parvarishlang va AI maslahatlarini bepul oling.`;

        const inlineKeyboard = {
          inline_keyboard: [
            [
              {
                text: "📱 Ilovaga kirish (Mini App)",
                web_app: {
                  url: appUrl
                }
              }
            ]
          ]
        };

        await sendMessage(chatId, successText, inlineKeyboard);

      } catch (err) {
        console.error("Error saving patient in Telegram Bot handler:", err);
        await sendMessage(chatId, "⚠️ Ma'lumotlarni saqlashda muammo yuz berdi. Iltimos, ro'yxatdan o'tishni qaytadan boshlash uchun /start buyrug'ini yuboring.");
      }
    }
  }

  async function poll() {
    while (true) {
      try {
        const response = await fetch(`https://api.telegram.org/bot${token}/getUpdates?offset=${offset}&timeout=30`, {
          signal: AbortSignal.timeout(35000)
        });

        if (!response.ok) {
          console.error("Telegram long-polling connection failed with status:", response.status);
          await new Promise(resolve => setTimeout(resolve, 5000));
          continue;
        }

        const data: any = await response.json();
        if (data.ok && data.result) {
          for (const update of data.result) {
            offset = update.update_id + 1;
            if (update.message) {
              await handleMessage(update.message);
            }
          }
        }
      } catch (err: any) {
        // Prevent aggressive requests if network drops
        await new Promise(resolve => setTimeout(resolve, 3000));
      }
    }
  }

  // Trigger async background long-polling
  poll();
}
