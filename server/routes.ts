import type { Express } from "express";
import { createServer, type Server } from "http";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const COOKIE_FILE = path.join(process.cwd(), "cookie_data.json");
const COOKIE_LIFETIME = 24 * 60 * 60;

function getSavedCookie(): { cookie: string | null; timeLeft: number } {
  if (fs.existsSync(COOKIE_FILE)) {
    try {
      const raw = fs.readFileSync(COOKIE_FILE, "utf-8");
      const data = JSON.parse(raw);
      const elapsed = Date.now() / 1000 - (data.timestamp || 0);
      if (elapsed < COOKIE_LIFETIME) {
        return { cookie: data.cookie, timeLeft: COOKIE_LIFETIME - elapsed };
      }
    } catch {
      // ignore
    }
  }
  return { cookie: null, timeLeft: 0 };
}

function saveCookie(cookieVal: string) {
  if (!cookieVal) return;
  if (!cookieVal.includes("datadome=")) {
    cookieVal = `datadome=${cookieVal}`;
  }
  const data = { cookie: cookieVal, timestamp: Date.now() / 1000 };
  fs.writeFileSync(COOKIE_FILE, JSON.stringify(data), "utf-8");
}

async function sendGarenaRequest(email: string, cookie: string) {
  const url = "https://sso.garena.com/api/send_register_code_email";
  const headers: Record<string, string> = {
    Host: "sso.garena.com",
    Accept: "application/json, text/plain, */*",
    "Content-Type": "application/x-www-form-urlencoded;charset=utf-8",
    "User-Agent":
      "Mozilla/5.0 (iPhone; CPU iPhone OS 16_7_12 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6.1 Mobile/15E148 Safari/604.1",
    Origin: "https://sso.garena.com",
    Referer: "https://sso.garena.com/universal/register?locale=vi-VN",
    Cookie: cookie || "",
  };
  const body = new URLSearchParams({
    username: "nhayycte0017",
    email,
    locale: "vi-VN",
    format: "json",
    id: "1769753701558",
  });

  const response = await fetch(url, {
    method: "POST",
    headers,
    body: body.toString(),
  });
  return response;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get("/api/cookie-status", (_req, res) => {
    const { cookie, timeLeft } = getSavedCookie();
    res.json({
      hasValidCookie: !!cookie && timeLeft > 0,
      timeLeft: Math.round(timeLeft),
      hoursLeft: parseFloat((timeLeft / 3600).toFixed(1)),
    });
  });

  app.post("/api/save-cookie", (req, res) => {
    const { cookie } = req.body;
    if (!cookie || typeof cookie !== "string" || !cookie.trim()) {
      return res.status(400).json({ error: "Bạn chưa nhập cookie." });
    }
    saveCookie(cookie.trim());
    const { timeLeft } = getSavedCookie();
    res.json({
      success: true,
      message: "Đã lưu Cookie thành công! Bạn có thể sử dụng tool trong 24 giờ tới.",
      hoursLeft: parseFloat((timeLeft / 3600).toFixed(1)),
    });
  });

  app.post("/api/get-captcha-link", async (_req, res) => {
    try {
      const response = await sendGarenaRequest("abcxyz123test@gmail.com", "");
      if (response.status === 403) {
        let captchaUrl = "";
        try {
          const json = await response.json();
          captchaUrl = json.url || "";
        } catch {
          captchaUrl = "";
        }
        return res.json({
          success: true,
          captchaUrl,
          message: "Lấy link giải Captcha thành công!",
        });
      } else {
        return res.json({
          success: false,
          message: `Mạng của bạn hiện tại không bị DataDome chặn (HTTP ${response.status}). Nếu API vẫn hoạt động thì không cần cập nhật cookie lúc này!`,
        });
      }
    } catch (err: any) {
      return res.status(500).json({ error: `Lỗi khi lấy link: ${err.message}` });
    }
  });

  app.post("/api/send-otp", async (req, res) => {
    const { email } = req.body;
    if (!email || typeof email !== "string" || !email.trim()) {
      return res.status(400).json({ error: "Vui lòng nhập địa chỉ email." });
    }

    const { cookie, timeLeft } = getSavedCookie();
    if (!cookie || timeLeft <= 0) {
      return res.status(403).json({
        error: "no_cookie",
        message:
          "Cookie chưa có hoặc đã hết hạn (quá 24h). Vui lòng sang tab Cài Cookie để cập nhật.",
      });
    }

    try {
      const response = await sendGarenaRequest(email.trim(), cookie);

      if (response.status === 200) {
        const json = await response.json();
        if (
          ("error" in json && json.error === 0) ||
          ("result" in json && json.result === 0)
        ) {
          return res.json({
            success: true,
            message: `Đã gửi mã xác nhận về email ${email.trim()} thành công!`,
          });
        } else {
          return res.json({
            success: false,
            message: `Lỗi từ Garena (Email sai hoặc spam): ${JSON.stringify(json)}`,
          });
        }
      } else if (response.status === 403) {
        return res.status(403).json({
          error: "cookie_blocked",
          message:
            "Cookie của bạn đã bị DataDome khóa sớm! Vui lòng sang tab Cài Cookie để lấy link Captcha mới.",
        });
      } else {
        return res.json({ success: false, message: `Lỗi HTTP ${response.status}` });
      }
    } catch (err: any) {
      return res.status(500).json({ error: `Lỗi hệ thống khi gửi: ${err.message}` });
    }
  });

  return httpServer;
}
