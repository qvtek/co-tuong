# CLAUDE.md: Cờ Tướng

App cờ tướng cho Android và Windows, máy đánh bằng engine Pikafish. Việc cần làm nằm trong `KE-HOACH.md`: làm theo thứ tự, xong mục nào đánh dấu mục đó.

- Chủ repo là anh Quyên (`qvtek`). Trả lời tiếng Việt, xưng "tao", gọi anh là "mày", ngắn gọn, đừng nghe như AI. Anh mới dùng Git: nhánh, gộp, release thì Claude tự lo rồi báo lại.
- Repo anh em: `qvtek/co-tuong-up`. Vỏ Android, vỏ Tauri, workflow GitHub Actions lấy mẫu từ đó. Không chép ngược: Pikafish là GPL, repo cờ úp cấm engine GPL.

## Cấu trúc

- `app/web/index.html`: toàn bộ giao diện, luật, âm thanh. Một file, font nhúng sẵn, không gọi mạng. Cả hai app dùng chung file này.
- `engine/VERSION`: commit Pikafish và SHA-256 của mạng nơ-ron. Đổi một cái thì phải thử lại cái kia, engine không nhận mạng khác kiến trúc.
- `app/android/`, `app/desktop/`, `.github/workflows/app.yml`: chưa có, xem kế hoạch.

## Trang cờ nối với engine

Pikafish chạy thành tiến trình riêng, trang nói chuyện bằng UCI qua `window.CtNative`:

| Vỏ app phải có | Việc |
|---|---|
| `app` | `'android'` hoặc `'windows'` |
| `start()` | mở engine; đang chạy thì tắt cái cũ rồi mở lại |
| `send(dòng)` | ghi một dòng vào stdin. Được gọi ngay sau `start()`, phải giữ đúng thứ tự |
| `threads()` | số nhân CPU, trả về ngay (không phải Promise) |
| `speak(vi, zh)` | chỉ Android, đọc "Chiếu tướng!" |

- Dòng engine trả về: gọi `window.__uci([dòng, ...])`. Gom khoảng 60 ms một lần, riêng `readyok` và `bestmove` gửi liền.
- Engine tự tắt: gọi `window.__uciExit()`. Tắt do `start()` hay do đóng app thì đừng gọi.
- Android: đặt tên cầu nối là `CtAndroid`, đầu trang tự bọc thành `CtNative`.
- Windows: `CtNative` phải có trước khi trang chạy (initialization script của Tauri).
- Trong trang, `engRun(job)` chỉ cho chạy một lượt tính một lúc. Lượt mới thì gửi `stop`, đợi `bestmove` rồi mới chạy tiếp. Đừng gửi `position` hay `go` lúc đang tính.
- Gặp thế cờ sai, Pikafish tự thoát. `buildState()` và `canStand()` chặn trước, đừng bỏ.

## Luật (không tự đổi)

- Hết nước đi là thua, kể cả khi không bị chiếu.
- Lặp thế cờ 3 lần: bên chiếu mãi thua; không ai chiếu mãi thì bên đuổi mãi một quân thua; còn lại hoà.
- 120 nước liền không ăn quân thì hoà.

## Không được làm

- Không thu tiền, không gắn quảng cáo: giấy phép của `pikafish.nnue` cấm dùng thương mại khi chưa xin phép.
- Không bỏ phần "Giới thiệu, bản quyền" trong menu. Repo để GPL v3.
- Không đẩy khoá ký, mật khẩu lên repo. Khoá nằm trong GitHub Secrets.
- Không nói đã chạy được trên điện thoại hay Windows thật khi chưa ai cài thử.

Commit bằng tiếng Việt, ngắn.
