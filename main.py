import os
import json
import time
import requests
from flask import Flask, request, render_template_string, redirect, url_for

app = Flask(__name__)

# File lưu trữ trạng thái cookie
CONFIG_FILE = "cookie_data.json"
COOKIE_LIFETIME = 24 * 60 * 60  # 24 giờ tính bằng giây

# --- HÀM XỬ LÝ COOKIE ---
def get_saved_cookie():
    """Lấy cookie đã lưu nếu nó còn hạn (dưới 24h)"""
    if os.path.exists(CONFIG_FILE):
        try:
            with open(CONFIG_FILE, "r") as f:
                data = json.load(f)
                elapsed_time = time.time() - data.get("timestamp", 0)
                if elapsed_time < COOKIE_LIFETIME:
                    return data.get("cookie"), COOKIE_LIFETIME - elapsed_time
        except:
            pass
    return None, 0

def save_cookie(cookie_val):
    """Lưu cookie mới cùng thời gian hiện tại"""
    if not cookie_val: return
    if "datadome=" not in cookie_val:
        cookie_val = f"datadome={cookie_val}"

    data = {
        "cookie": cookie_val,
        "timestamp": time.time()
    }
    with open(CONFIG_FILE, "w") as f:
        json.dump(data, f)

# --- HÀM GỬI REQUEST API ---
def send_garena_request(target_email, current_cookie):
    url = "https://sso.garena.com/api/send_register_code_email"
    headers = {
        "Host": "sso.garena.com",
        "Accept": "application/json, text/plain, */*",
        "Content-Type": "application/x-www-form-urlencoded;charset=utf-8",
        "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 16_7_12 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6.1 Mobile/15E148 Safari/604.1",
        "Origin": "https://sso.garena.com",
        "Referer": "https://sso.garena.com/universal/register?locale=vi-VN",
        "Cookie": current_cookie if current_cookie else ""
    }
    data = {
        "username": "nhayycte0017",
        "email": target_email,
        "locale": "vi-VN",
        "format": "json",
        "id": "1769753701558"
    }

    return requests.post(url, headers=headers, data=data)

# --- GIAO DIỆN HTML ---
HTML_TEMPLATE = """
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ title }}</title>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #12121c; color: #ffffff; padding: 20px; margin: 0; }
        .nav-bar { max-width: 500px; margin: 0 auto 20px auto; display: flex; gap: 10px; }
        .nav-btn { flex: 1; text-align: center; padding: 12px; background: #2a2a40; color: #b3b3cc; text-decoration: none; border-radius: 8px; font-weight: bold; transition: 0.3s; }
        .nav-btn.active { background: #00bcd4; color: #fff; }
        .container { max-width: 500px; margin: 0 auto; background-color: #1e1e2f; padding: 30px; border-radius: 12px; box-shadow: 0 8px 16px rgba(0,0,0,0.5); border: 1px solid #2a2a40; }
        h2 { text-align: center; color: #00bcd4; margin-top: 0; margin-bottom: 25px; }
        label { font-weight: bold; margin-bottom: 8px; display: block; color: #b3b3cc; }
        input { width: 100%; padding: 14px; margin-bottom: 20px; border: 1px solid #3f3f5a; border-radius: 8px; background: #12121c; color: #fff; box-sizing: border-box; font-size: 15px; }
        input:focus { outline: none; border-color: #00bcd4; }
        button { width: 100%; padding: 14px; background-color: #00bcd4; color: white; border: none; border-radius: 8px; font-size: 16px; font-weight: bold; cursor: pointer; transition: background 0.3s; }
        button:hover { background-color: #0097a7; }
        button.btn-warning { background-color: #ff9800; margin-bottom: 20px;}
        button.btn-warning:hover { background-color: #e68a00; }
        .result-box { margin-top: 20px; padding: 15px; border-radius: 8px; word-break: break-word; }
        .success { background-color: rgba(76, 175, 80, 0.1); border: 1px solid #4caf50; color: #4caf50; }
        .error { background-color: rgba(244, 67, 54, 0.1); border: 1px solid #f44336; color: #f44336; }
        .warning { background-color: rgba(255, 152, 0, 0.1); border: 1px solid #ff9800; color: #ff9800; }
        .info { background-color: rgba(0, 188, 212, 0.1); border: 1px solid #00bcd4; color: #00bcd4; margin-bottom: 20px; }
        a { color: #00bcd4; font-weight: bold; }
        .footer-text { text-align: center; margin-top: 20px; font-size: 12px; color: #555; }
    </style>
</head>
<body>
    <div class="nav-bar">
        <a href="/" class="nav-btn {% if active_tab == 'home' %}active{% endif %}">🏠 Lấy Mã</a>
        <a href="/cookie" class="nav-btn {% if active_tab == 'cookie' %}active{% endif %}">⚙️ Cài Cookie</a>
    </div>

    <div class="container">
        <!-- NỘI DUNG TRANG CHỦ -->
        {% if active_tab == 'home' %}
            <h2>GỬI MÃ XÁC NHẬN</h2>
            <form method="POST">
                <label>➤ Nhập email cần lấy mã:</label>
                <input type="email" name="email" required placeholder="example@gmail.com">
                <button type="submit">🚀 Gửi Mã Ngay</button>
            </form>
        {% endif %}

        <!-- NỘI DUNG TRANG QUẢN LÝ COOKIE -->
        {% if active_tab == 'cookie' %}
            <h2>QUẢN LÝ COOKIE (24H)</h2>

            <div class="result-box info" style="margin-top:0">
                {% if time_left > 0 %}
                    <strong>✅ Trạng thái:</strong> Đang có Cookie hợp lệ.<br>
                    <strong>⏳ Thời gian còn lại:</strong> khoảng {{ (time_left / 3600)|round(1) }} giờ.
                {% else %}
                    <strong>❌ Trạng thái:</strong> Chưa có Cookie hoặc đã hết hạn!
                {% endif %}
            </div>

            <form method="POST">
                <input type="hidden" name="action" value="get_link">
                <button type="submit" class="btn-warning">🔍 1. Kích hoạt lấy Link Captcha</button>
            </form>

            <form method="POST">
                <input type="hidden" name="action" value="save_cookie">
                <label>➤ Nhập Cookie Datadome mới:</label>
                <input type="text" name="cookie" required placeholder="Ví dụ: datadome=nKQerwa...">
                <button type="submit">💾 2. Lưu Cookie Này</button>
            </form>
        {% endif %}

        <!-- HIỂN THỊ THÔNG BÁO -->
        {% if status %}
            <div class="result-box {{ status }}">
                {% if status == 'success' %}
                    <strong>✅ THÀNH CÔNG:</strong> {{ message }}
                {% elif status == 'error' %}
                    <strong>❌ LỖI:</strong> {{ message|safe }}
                {% elif status == 'warning' %}
                    <strong>⚠️ DATADOME CHẶN:</strong><br>
                    {{ message }}<br><br>
                    <a href="{{ captcha_url }}" target="_blank">>> NHẤN VÀO ĐÂY ĐỂ GIẢI CAPTCHA <<</a>
                {% endif %}
            </div>
        {% endif %}
    </div>
    <div class="footer-text">Tool dev by Nhayy - Tự động quản lý vòng đời Cookie 24h</div>
</body>
</html>
"""

# ==========================================
# ROUTE 1: TRANG CHỦ (CHỈ NHẬP EMAIL VÀ GỬI)
# ==========================================
@app.route("/", methods=["GET", "POST"])
def index():
    status = None
    message = ""

    if request.method == "POST":
        email_val = request.form.get("email", "").strip()
        cookie_val, time_left = get_saved_cookie()

        if not cookie_val or time_left <= 0:
            status = "error"
            message = 'Cookie chưa có hoặc đã hết hạn (quá 24h). <br><br>👉 Vui lòng sang tab <b><a href="/cookie">Cài Cookie</a></b> để cập nhật.'
        else:
            try:
                response = send_garena_request(email_val, cookie_val)

                if response.status_code == 200:
                    resp_json = response.json()
                    if ("error" in resp_json and resp_json["error"] == 0) or ("result" in resp_json and resp_json["result"] == 0):
                        status = "success"
                        message = f"Đã gửi mã xác nhận về email {email_val} thành công!"
                    else:
                        status = "error"
                        message = f"Lỗi từ Garena (Email sai hoặc spam): {resp_json}"

                elif response.status_code == 403:
                    status = "error"
                    message = 'Cookie của bạn đã bị DataDome khóa sớm! <br><br>👉 Vui lòng sang tab <b><a href="/cookie">Cài Cookie</a></b> để lấy link Captcha mới.'
                else:
                    status = "error"
                    message = f"Lỗi HTTP {response.status_code}"
            except Exception as e:
                status = "error"
                message = f"Lỗi hệ thống khi gửi: {str(e)}"

    return render_template_string(HTML_TEMPLATE, title="Lấy Mã MXT", active_tab="home", status=status, message=message)

# ==========================================
# ROUTE 2: TRANG COOKIE (LẤY LINK & LƯU)
# ==========================================
@app.route("/cookie", methods=["GET", "POST"])
def cookie_manager():
    status = None
    message = ""
    captcha_url = ""
    cookie_val, time_left = get_saved_cookie()

    if request.method == "POST":
        action = request.form.get("action")

        if action == "get_link":
            # Test với email ảo để cố tình ép lấy 403 từ Garena
            dummy_email = "abcxyz123test@gmail.com"
            try:
                # Gửi request không có cookie (hoặc cookie cũ) để trigger 403 chắc chắn
                response = send_garena_request(dummy_email, "") 

                if response.status_code == 403:
                    status = "warning"
                    message = "Lấy link giải Captcha thành công!"
                    try:
                        captcha_url = response.json().get('url', '')
                    except:
                        captcha_url = "Lỗi đọc JSON"
                else:
                    status = "success"
                    message = f"Mạng của bạn hiện tại không bị DataDome chặn (Mã {response.status_code}). Nếu API vẫn hoạt động thì không cần cập nhật cookie lúc này!"
            except Exception as e:
                status = "error"
                message = f"Lỗi khi lấy link: {str(e)}"

        elif action == "save_cookie":
            new_cookie = request.form.get("cookie", "").strip()
            if new_cookie:
                save_cookie(new_cookie)
                cookie_val, time_left = get_saved_cookie() # Cập nhật lại UI
                status = "success"
                message = "Đã lưu Cookie thành công! Bạn có thể sử dụng tool trong 24 giờ tới."
            else:
                status = "error"
                message = "Bạn chưa nhập cookie."

    return render_template_string(
        HTML_TEMPLATE, 
        title="Quản Lý Cookie DataDome", 
        active_tab="cookie", 
        status=status, 
        message=message, 
        captcha_url=captcha_url,
        time_left=time_left
    )

if __name__ == "__main__":
    app.run(debug=True, host='0.0.0.0', port=5000)

