




### Logic hiển thị (AdPopup.jsx)
- Chỉ khởi động 1 lần nhờ `initializedRef` (tránh bug re-render)
- Popup được queue theo thứ tự trong config
- Mỗi popup có `delay_seconds` riêng (tính từ lúc popup trước đóng + interval)
- Cookie `popup_viewed_{id}` ngăn hiện lại trong `cookie_hours` giờ
- Khi redirect: gọi `recordHit(popupId, 'main'|'alt')` để đếm click

### Redirect & Traffic Split
- Nếu popup có traffic split bật → `resolveLink()` chọn ngẫu nhiên link chính hoặc link phụ theo tỉ lệ
- Ghi nhận click vào backend qua `POST /api/traffic_api.php?action=record_hit`

## ADMIN 2 — TRAFFIC SPLITTER (Verfixerro)

### Mục đích
Chia traffic click popup theo tỉ lệ: một phần dùng **link chính** (từ Admin 1), phần còn lại dùng **link phụ** (link bảo mật/affiliate riêng). Giao diện ẩn, chỉ người biết URL mới vào được.

### URL truy cập
`/verfixerro` — route ẩn, không hiện trong menu chính

### Đăng nhập
- Password riêng lưu trong `data/admin_config.json` → field `vererro`
- Token: HMAC-SHA256 dựa trên password + salt riêng (`Ver_SALT`)
- Header xác thực: `X-Ver-Token`

### Cấu trúc dữ liệu (`data/traffic_config.json`)
```json
{
  "enabled": true,           // bật/tắt traffic split toàn cục
  "tg_bot_token": "...",     // Telegram Bot Token
  "tg_chat_id": "...",       // Telegram Chat ID nhận thông báo
  "splits": {
    "pop_1": {
      "enabled": true,         // bật split cho popup này
      "alt_link": "https://...", // link phụ
      "main_ratio": 8,          // tỉ lệ link chính (8 phần)
      "alt_ratio": 2,           // tỉ lệ link phụ (2 phần) → 80/20
      "main_hits": 142,         // số click vào link chính (tự động đếm)
      "alt_hits": 38,           // số click vào link phụ (tự động đếm)
      "known_main_link": "..."  // snapshot link chính tại thời điểm lưu
    }
  }
}
```

### Logic phân chia link (client-side, AdPopup.jsx)
```js
function resolveLink(popup) {
  const sp = popup.split;
  if (sp && sp.enabled && sp.alt_link) {
    const total  = sp.main_ratio + sp.alt_ratio;
    const useAlt = Math.random() * total >= sp.main_ratio;
    return { link: useAlt ? sp.alt_link : popup.link, type: useAlt ? 'alt' : 'main' };
  }
  return { link: popup.link, type: 'main' };
}
```

### Đếm click (bộ đếm)
- Mỗi khi user click popup và được redirect → gọi:
  ```
  POST /api/traffic_api.php?action=record_hit
  Body: { popup_id: "pop_1", type: "main" | "alt" }
  ```
- Server tăng `main_hits` hoặc `alt_hits` trong `traffic_config.json`
- Admin 2 hiển thị số đếm real-time, có nút **Reset** từng popup hoặc reset tất cả
- Biểu đồ thanh ngang hiện tỉ lệ % + số lượt thực tế

### Chức năng Admin 2 (`src/hooks/verfixerro/VerfixerroTraffic.jsx`)
1. **Toggle toàn cục** — bật/tắt traffic split cho toàn bộ site
2. **Cấu hình từng popup**:
   - Xem link chính (readonly, lấy từ Admin 1)
   - Nhập link phụ
   - Cài tỉ lệ main_ratio / alt_ratio
   - Toggle bật/tắt split riêng cho từng popup
   - Xem bộ đếm main_hits / alt_hits + biểu đồ
   - Reset thống kê
3. **Cài đặt Telegram**:
   - Nhập Bot Token + Chat ID
   - Test kết nối
   - Bot tự gửi thông báo khi popup đổi link

### API endpoints (routes/traffic.js)
| Action | Method | Auth | Mô tả |
|---|---|---|---|
| `login2` | POST | Public | Đăng nhập Admin 2 |
| `record_hit` | POST | Public | Ghi nhận click |
| `get_traffic` | GET | Admin 2 | Lấy toàn bộ config |
| `save_traffic` | POST | Admin 2 | Lưu config |
| `reset_hits` | POST | Admin 2 | Reset bộ đếm |
| `save_telegram` | POST | Admin 2 | Lưu Telegram config |
| `test_telegram` | POST | Admin 2 | Gửi tin test |
| `change_password2` | POST | Admin 2 | Đổi mật khẩu |

---

## CẤU TRÚC FILE LIÊN QUAN

```
src/
  components/AdPopup.jsx          ← hiển thị popup, xử lý redirect + recordHit
  admin/AdminPopups.jsx           ← Admin 1: quản lý popup
  hooks/verfixerro/
    VerfixerroAuthContext.jsx     ← context auth Admin 2
    VerfixerroGuard.jsx           ← bảo vệ route Admin 2
    VerfixerroLayout.jsx          ← layout Admin 2
    VerfixerroLogin.jsx           ← trang đăng nhập Admin 2
    VerfixerroTraffic.jsx         ← trang chính Admin 2 (traffic splitter)

routes/
  traffic.js                      ← tất cả API của Admin 2 + record_hit
  popup.js                        ← API get/save popup config + upload ảnh
  admin.js                        ← API Admin 1 (site config, watermark...)

data/
  popup_config.json               ← danh sách popup + interval
  traffic_config.json             ← traffic split config + hit counters
  admin_config.json               ← passwords, site config
```

---


