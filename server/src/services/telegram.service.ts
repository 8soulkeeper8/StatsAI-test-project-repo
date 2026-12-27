
import fetch from "node-fetch";
import { SocksProxyAgent } from "socks-proxy-agent";

const telegramAgent = new SocksProxyAgent(
  "socks5h://127.0.0.1:10808"
);

export async function sendTelegramMessage(message: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    throw new Error("Telegram credentials are not configured");
  }

  const response = await fetch(
    `https://api.telegram.org/bot${token}/sendMessage`,
    {
      method: "POST",
      agent: telegramAgent,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: "HTML",
      }),
    }
  );

  const result = await response.json() as {
    ok: boolean;
    description?: string;
  };

  if (!response.ok || !result.ok) {
    throw new Error(
      result.description || "Failed to send Telegram message"
    );
  }

  return result;
}
