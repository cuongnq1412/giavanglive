# Tài liệu: Hành vi Popup trên Máy tính vs Mobile

**File liên quan:** `src/components/AdPopup.jsx`  
**Ngày cập nhật:** 13/03/2026

---

## 1. Yêu cầu (Requirements)

### Hành vi trên Máy tính (Desktop)
- Khi user **click vào ảnh/nội dung popup** → mở link ra tab mới (redirect bình thường).
- Khi user **nhấn nút X (close)** → chỉ đóng popup, **KHÔNG redirect**, KHÔNG mở link.
- Khi user **click vào overlay (vùng tối ngoài popup)** → chỉ đóng popup, **KHÔNG redirect**, KHÔNG mở link.
- Mục tiêu: tôn trọng trải nghiệm người dùng desktop, không bẫy redirect.

### Hành vi trên Mobile (Điện thoại thật)
- Giữ nguyên config từ `popup_config.json` (`redirect_on_click`, `redirect_on_close`, `redirect_on_overlay`).
- Cho phép bật "bẫy" redirect khi đóng hoặc click overlay nếu muốn.

---

## 2. Vấn đề phát sinh: Chrome DevTools giả lập Mobile

Chrome DevTools cho phép chọn "Mobile Device" → nó fake:
- `navigator.userAgent` → chuỗi Android/iPhone
- `screen.width`, `innerWidth` → kích thước màn hình nhỏ
- `navigator.maxTouchPoints` → > 0

**Nhưng DevTools KHÔNG THỂ fake:**
- `navigator.deviceMemory` → luôn trả về RAM thật của máy tính (thường 8, 16, 32 GB)
- `navigator.hardwareConcurrency` → số nhân CPU thật của máy (thường 8, 12, 16+)

→ Dựa vào 2 tín hiệu này để phân biệt desktop thật vs mobile thật.

---

## 3. Logic nhận diện thiết bị (isMobileDevice)

```js
function isMobileDevice() {
  // Bước 1: Kiểm tra userAgent có chứa từ khóa mobile không
  const uaMobile = /Android|iPhone|iPad|iPod|Mobile|webOS|BlackBerry|IEMobile|Opera Mini/i
    .test(navigator.userAgent);

  // Nếu UA không có từ khóa mobile → chắc chắn là desktop
  if (!uaMobile) return false;

  // Bước 2: Kiểm tra RAM vật lý (DevTools không fake được)
  // Desktop có RAM >= 8GB → deviceMemory = 8
  // Mobile thật thường 2-6GB → deviceMemory = 2, 3, 4, 6
  const ram = navigator.deviceMemory; // undefined nếu browser không hỗ trợ
  if (ram !== undefined && ram >= 8) return false; // → là desktop đang fake UA

  // Bước 3: Backup - số nhân CPU >= 16 → desktop cao cấp
  const cores = navigator.hardwareConcurrency || 0;
  if (cores >= 16) return false;

  // Qua hết các bước → đây là mobile thật
  return true;
}
```

**Kết quả:**

| Thiết bị | userAgent | deviceMemory | Kết quả |
|---|---|---|---|
| Desktop Chrome bình thường | `Windows` | 8 | `false` (desktop) |
| Desktop Chrome bật DevTools Mobile | `Android` (fake) | 8 (thật) | `false` (desktop) |
| Điện thoại Android 6GB | `Android` | 6 | `true` (mobile) |
| iPhone 4GB | `iPhone` | 4 | `true` (mobile) |

---

## 4. Logic xử lý redirect (handleAction)

```js
function handleAction(redirect) {
  // redirect = 'click' | 'close' | 'overlay'

  const isDesktop = !isMobileDevice();

  const configMap = {
    click:   current.redirect_on_click,
    close:   current.redirect_on_close,
    overlay: current.redirect_on_overlay,
  };

  const shouldRedirect = isDesktop
    // DESKTOP: chỉ redirect khi user chủ động CLICK vào popup
    // close/overlay → luôn = false (không bẫy)
    ? (redirect === 'click' ? current.redirect_on_click : false)
    // MOBILE: đọc từ config popup_config.json
    : (configMap[redirect] ?? redirect);

  if (shouldRedirect && resolvedLink) {
    recordHit(current.id, linkType); // ghi nhận click
    // Mở link trong tab mới
    const a = document.createElement('a');
    a.href = resolvedLink;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }
}
```

**Bảng hành vi:**

| Hành động | Desktop | Mobile (config = true) |
|---|---|---|
| Click vào ảnh/nội dung | ✅ Redirect + ghi hit | ✅ Redirect + ghi hit |
| Nhấn nút X | ❌ Chỉ đóng | ✅ Redirect (nếu config bật) |
| Click vùng tối overlay | ❌ Chỉ đóng | ✅ Redirect (nếu config bật) |

---

## 5. Flow tổng thể của Popup

```
App load
  └─ config.json tải về (1 lần duy nhất)
       └─ useEffect khởi tạo (initializedRef guard, chỉ chạy 1 lần)
            └─ Lọc popup còn lại (chưa xem theo cookie)
                 └─ processNext() → setTimeout(delay_seconds)
                      └─ setCurrent(popup) → hiển thị popup
                           ├─ User click ảnh → handleAction('click')
                           ├─ User nhấn X   → handleAction('close')
                           └─ User click overlay → handleAction('overlay')
                                └─ setCookie(popup_viewed, cookie_hours)
                                └─ shouldRedirect? → mở link tab mới
                                └─ setTimeout(processNext, interval_seconds)
                                     └─ Hiển thị popup tiếp theo (nếu còn)
```

---

## 6. Cấu hình liên quan trong `popup_config.json`

```json
{
  "interval_seconds": 5,
  "popups": [
    {
      "id": "popup_1",
      "enabled": true,
      "delay_seconds": 3,
      "cookie_hours": 2,
      "redirect_on_click": true,
      "redirect_on_close": false,
      "redirect_on_overlay": false,
      "link": "https://example.com",
      "split": {
        "enabled": false,
        "main_ratio": 8,
        "alt_ratio": 2,
        "alt_link": "https://example2.com"
      }
    }
  ]
}
```

- `redirect_on_close: false` → mobile cũng không bẫy khi nhấn X
- `redirect_on_overlay: false` → mobile cũng không bẫy khi click ngoài
- Giá trị này chỉ có tác dụng trên **Mobile** — Desktop luôn dùng `false` cho close/overlay

---

## 7. Ghi chú triển khai

- **Không cần đổi backend** — logic hoàn toàn ở client-side (`AdPopup.jsx`)
- `recordHit()` chỉ gọi khi thực sự redirect (không ghi hit nếu chỉ đóng popup)
- `navigator.deviceMemory` được hỗ trợ: Chrome 63+, Edge 79+, Opera 50+ — **không hỗ trợ Firefox và Safari** (sẽ trả về `undefined` → fallback sang kiểm tra `hardwareConcurrency`)
