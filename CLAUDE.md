# CLAUDE.md: Cờ Tướng

App cờ tướng cho Android và Windows, máy đánh bằng engine Pikafish. Việc cần làm nằm trong `KE-HOACH.md`: làm theo thứ tự, xong mục nào đánh dấu mục đó.

- Chủ repo là anh Quyên (`qvtek`). Trả lời tiếng Việt, xưng "em", gọi anh Quyên là "anh", ngắn gọn, đừng nghe như AI. Anh mới dùng Git: nhánh, gộp, release thì Claude tự lo rồi báo lại. Đẩy lên main phải hỏi trước.
- Repo anh em: `qvtek/co-tuong-up`. Vỏ Android, vỏ Tauri, workflow GitHub Actions lấy mẫu từ đó. Repo cờ úp cũng theo GPL v3 và có Pikafish bản cờ úp (anh Quyên đồng ý ngày 26/12/2026), nên chép qua lại được.

## Cấu trúc

- `app/web/index.html`: toàn bộ giao diện, luật, âm thanh. Một file, font nhúng sẵn, không gọi mạng. Cả hai app dùng chung file này.
- `engine/VERSION`: commit Pikafish và SHA-256 của mạng nơ-ron. Đổi một cái thì phải thử lại cái kia, engine không nhận mạng khác kiến trúc.
- `engine/build-android.sh`: dịch Pikafish ra 2 file arm64 (thường và dotprod). Chỉ chạy được trong GitHub Actions vì cần NDK.
- `engine/build-windows.sh`: dịch chéo trên Linux ra 2 file exe (AVX2 và SSE4.1), cần gói `g++-mingw-w64-x86-64-posix`.
- `app/android/`: vỏ Android. `Engine.java` lo tiến trình Pikafish, `MainActivity.java` lo WebView và cầu nối.
- `.github/workflows/app.yml`: đẩy lên `main` hay nhánh `claude/**` là build APK với file Setup, chạy thử trên máy ảo Android (`tools/thu-android.sh`) và máy Windows (`tools/thu-windows.js`). Chỉ `main` mới đưa lên release `app-latest`, và phải có khoá ký trong Secrets. Ghi chú release có dòng `Bản build: N`, app dựa vào đó để báo cập nhật, đừng xoá.
- `tools/`: sửa trang xong thì chạy `test-luat.js` (luật) và `thu-trang.js <pikafish>` (bấm thử cả trang). Đổi `LEVELS` thì chạy `dau-muc.js` cho hai mức đánh nhau.
- Sách khai cuộc nằm trong `index.html`, giữa hai dấu `/*BOOK*/`, do `tools/tao-khai-cuoc.js` dựng (khoảng 4 tiếng nếu làm lại từ đầu với 4 nhân). Tên khai cuộc sửa trong `tools/khai-cuoc.txt`. Đừng sửa tay phần dữ liệu.
- Khung trên và quanh bàn cờ để chiều cao cố định, đừng để chữ làm nó co giãn, bàn cờ sẽ nhảy khi đánh.
- `app/desktop/`: vỏ Windows bằng Tauri. `src/engine.rs` lo tiến trình Pikafish, `src/main.rs` lo cửa sổ và `CtNative`. File Setup chỉ đóng gói trong GitHub Actions.

## Trang cờ nối với engine

Pikafish chạy thành tiến trình riêng, trang nói chuyện bằng UCI qua `window.CtNative`:

| Vỏ app phải có | Việc |
|---|---|
| `app` | `'android'` hoặc `'windows'` |
| `start()` | mở engine; đang chạy thì tắt cái cũ rồi mở lại |
| `send(dòng)` | ghi một dòng vào stdin. Được gọi ngay sau `start()`, phải giữ đúng thứ tự |
| `threads()` | số nhân CPU, trả về ngay (không phải Promise) |
| `speak(vi, zh)` | chỉ Android, đọc "Chiếu tướng!" |
| `build()` | số bản đang cài (`github.run_number`), để báo cập nhật |
| `open(url)` | mở link tải bản mới bằng trình duyệt, chỉ nhận link release của repo này |

- Dòng engine trả về: gọi `window.__uci([dòng, ...])`. Gom khoảng 60 ms một lần, riêng `readyok` và `bestmove` gửi liền.
- Engine tự tắt: gọi `window.__uciExit()`. Tắt do `start()` hay do đóng app thì đừng gọi.
- Android: đặt tên cầu nối là `CtAndroid`, đầu trang tự bọc thành `CtNative`.
- Windows: `CtNative` phải có trước khi trang chạy (initialization script của Tauri).
- Trong trang, `engRun(job)` chỉ cho chạy một lượt tính một lúc. Lượt mới thì gửi `stop`, đợi `bestmove` rồi mới chạy tiếp. Đừng gửi `position` hay `go` lúc đang tính.
- Gặp thế cờ sai, Pikafish tự thoát. `buildState()` và `canStand()` chặn trước, đừng bỏ.

## Luật (không tự đổi)

- Hết nước đi là thua, kể cả khi không bị chiếu.
- Lặp thế cờ 3 lần: bên chiếu mãi thua; không ai chiếu mãi thì bên đuổi mãi một quân thua; còn lại hoà. Đang đuổi mà có nước chiếu xen vào (không chiếu mãi) thì hoà, giống Pikafish (anh Quyên chốt ngày 25/12/2026). Sửa chỗ này thì chạy `tools/so-luat.js` so với engine.
- 120 nước liền không ăn quân thì hoà.

## Không được làm

- Không thu tiền, không gắn quảng cáo: giấy phép của `pikafish.nnue` cấm dùng thương mại khi chưa xin phép.
- Không bỏ phần "Giới thiệu, bản quyền" trong menu. Repo để GPL v3.
- Không đẩy khoá ký, mật khẩu lên repo. Khoá nằm trong GitHub Secrets.
- Không nói đã chạy được trên điện thoại hay Windows thật khi chưa ai cài thử.

Commit bằng tiếng Việt, ngắn.
