# Kế hoạch: app Cờ Tướng cho Android và Windows

Đích: vào trang release tải `CoTuong.apk` và `CoTuong-Windows-Setup.exe` về cài, đánh với Pikafish không cần mạng.

## Đã có

`app/web/index.html` đã nối với Pikafish thật (bản Linux) và chạy thử được:

- [x] Đi quân, máy trả nước, đi lại, phân tích 3 nước có mũi tên, máy tự đánh hai bên.
- [x] Sinh nước đi khớp với `go perft 1..3` của Pikafish ở 3 thế cờ.
- [x] Bố cục máy tính 1280×800 và điện thoại 390×844.

Có code nhưng chưa thử: đuổi mãi, chiếu mãi, sắp quân, dán FEN, mở lại ván cũ, quét bàn cờ từ ảnh, tự mở lại engine khi chết, độ chênh giữa 5 mức khó.

## Đã chốt

| Chuyện | Chọn | Vì sao |
|---|---|---|
| Thứ tự | Android trước, Windows sau | Anh Quyên chọn |
| Engine | Pikafish, commit trong `engine/VERSION` | Dịch từ nguồn trong GitHub Actions |
| Cách chạy | Tiến trình riêng, nói chuyện UCI | Dễ thay bản engine mới, engine chết thì app vẫn sống |
| Windows | Tauri 2 như cờ úp | Nhẹ, dùng lại được workflow cũ |
| Android | WebView + Java như cờ úp | Dùng lại được code cũ |
| Android hỗ trợ | arm64, Android 10 trở lên | Makefile của Pikafish mặc định API 29. Điện thoại 32-bit bỏ qua |
| Mã app | Android `top.qvtek.chess` (anh Quyên đổi ngày 28/12/2026, trước là `top.qvtek.cotuong`), Windows `top.qvtek.cotuong` | Cài song song với cờ úp |

## Bước 1. Engine cho Android

- [x] Tải `pikafish.nnue` theo `engine/VERSION`, kiểm SHA-256, commit vào `engine/pikafish.nnue` (50.308.806 byte, dưới mức 100 MB của GitHub). Link gốc bị thay file mỗi khi có mạng mới nên không tải lúc build. Lệch SHA thì lấy commit Pikafish mới nhất với mạng mới nhất, sửa `engine/VERSION` và số commit trong phần Giới thiệu của trang.
- [x] Job Android: `make build ARCH=armv8 COMP=ndk` và `ARCH=armv8-dotprod`, NDK r27c trở lên. Kiểm file ra căn trang 16 KB.

Xong khi: Actions ra đủ 2 file engine arm64.

## Bước 2. Android (`app/android`)

- [x] Chép vỏ từ cờ úp, bỏ JNI. Cầu nối tên `CtAndroid`.
- [x] Đặt 2 bản engine thành `jniLibs/arm64-v8a/libpikafish.so` và `libpikafish_dot.so`, bật `useLegacyPackaging true`, chạy từ `nativeLibraryDir`. Android không cho chạy file nằm trong thư mục dữ liệu của app.
- [x] CPU có `asimddp` trong `/proc/cpuinfo` thì dùng bản dotprod.
- [x] `pikafish.nnue` để trong assets, lần đầu mở (hoặc đổi bản) thì chép ra `filesDir`. Chép ra file tạm rồi đổi tên, tránh file dở dang. Chạy engine với thư mục làm việc là `filesDir`.
- [x] Đọc và ghi engine ở luồng riêng, không chặn giao diện.
- [x] Rời app thì gửi `stop` cho đỡ hao pin, thoát hẳn thì tắt engine.
- [x] Giữ quyền camera cho nút Quét. Nút Back đóng menu trước rồi mới thoát.
- [x] Icon mới, khác cờ úp để khỏi bấm lộn.

Xong khi: APK cài được, bật chế độ máy bay vẫn đánh được.

Đã thử trên máy ảo Android 11 (`tools/thu-android.sh`): cài được, máy bay bật vẫn trả nước, rời app quay lại được, thoát thì engine tắt. Chưa thử trên điện thoại thật: bản dotprod, quyền camera, giọng đọc.

## Bước 3. Phát hành bản Android

- [x] `.github/workflows/app.yml` theo mẫu cờ úp: đẩy lên `main` là build APK, đưa lên release `app-latest`. Lưu cache engine theo `engine/VERSION`. Chưa có khoá ký thì chỉ build, chưa đưa lên release.
- [x] Khoá ký Android cố định trong Secrets. Thiếu khoá này thì mỗi lần lên bản mới phải gỡ app cũ. Hướng dẫn anh Quyên từng bước để tạo và cất khoá.
- [x] Báo cập nhật trong app như cờ úp (`checkUpdate`), hỏi release của repo này. Chỗ này là lần duy nhất app gọi mạng.
- [x] `README.md` cho người chơi: tải ở đâu, cài sao, có gì.

Xong khi: anh Quyên tải APK từ trang release về cài được.

## Bước 4. Thử kỹ trên Android

- [x] Test luật trong Node: chiếu mãi, đuổi mãi, hai bên cùng chiếu, hết nước đi, 120 nước. Chạy `node tools/test-luat.js`.
- [x] Thử hết mục "chưa thử" ở trên bằng Playwright, nối với engine Linux. Chạy `node tools/thu-trang.js <pikafish>`. Quét ảnh mới thử với bàn cờ của chính app, chưa thử ảnh app khác hay ảnh camera.
- [x] Cho các mức khó đánh với nhau, mỗi cặp 20 ván đổi bên (`tools/dau-muc.js`). Vừa thắng Dễ 19, thua 1. Khó thắng Vừa cả 20. Cao thủ thắng Khó 18, hoà 2. Đại sư thắng Cao thủ 14, hoà 6. Cao thủ đã chỉnh yếu đi (`noise: 30`) vì trước đó Đại sư gần như toàn hoà với nó.
- [x] Anh Quyên cài thử điện thoại: cài được, chạy ổn (25/12/2026). Chưa nói riêng về độ nóng và mức Dễ.

Xong khi: anh Quyên nói bản Android ổn. Chưa có câu đó thì đừng qua Bước 5.

## Bước 5. Windows (`app/desktop`)

- [x] Dịch chéo trên Linux (`engine/build-windows.sh`): `make build ARCH=x86-64-avx2 COMP=mingw` và `ARCH=x86-64-sse41-popcnt`. Liên kết tĩnh, không cần DLL đi kèm.
- [x] Mỗi bản Windows chạy thử trong Actions: `uci`, `isready`, `go depth 10`, phải ra `bestmove`. Hai bản chạy `bench` phải ra cùng số nút.
- [x] Chép vỏ Tauri từ cờ úp, bỏ phần C++ trong `build.rs`.
- [x] Đóng gói 2 file exe và `pikafish.nnue` vào cùng một thư mục resource. Chạy engine với thư mục làm việc là thư mục đó, ẩn cửa sổ đen (`CREATE_NO_WINDOW`).
- [x] CPU có AVX2 thì dùng bản AVX2, không thì bản SSE4.1 (`is_x86_feature_detected!`).
- [x] Làm `CtNative` theo bảng trong `CLAUDE.md`. Đóng app là engine phải tắt theo.
- [x] Nút Quét: thử `getDisplayMedia` trong WebView2 như cờ úp. Chụp được, nhưng máy thử tự đồng ý hộp chọn màn hình, chưa ai bấm tay.
- [x] Thêm job Windows vào `app.yml`, đưa file Setup lên cùng release `app-latest`.
- [ ] Anh Quyên cài thử trên máy Windows thật.

Xong khi: cài được bằng file Setup, máy trả nước, đóng app không còn `pikafish` trong Task Manager.

Đã thử trên máy Windows của GitHub Actions (`tools/thu-windows.js`): cài bằng Setup vào thư mục có dấu, máy trả nước, engine chết thì mở lại, cài đè còn ván cũ, đóng app hay app bị tắt ngang thì engine tắt. Chưa thử: máy thật, app chạy với bản SSE4.1 (engine SSE4.1 chạy riêng thì được), giọng đọc.

## Bước 6. Anh Quyên góp ý sau khi đánh thử (26/12/2026)

- [x] Giao diện giựt khi đánh: bàn cờ nhảy 25 px gần như mỗi nước do khung tên và thanh nút đổi chiều cao. Đã cho cao cố định, engine chạy ưu tiên thấp hơn giao diện.
- [x] Sách khai cuộc: hơn 33 nghìn thế, có tên khai cuộc, tắt mở được trong menu.
- [x] Anh Quyên cài thử bản 19: cài được, hết giựt (26/12/2026). Chưa nói riêng về khai cuộc và bản Windows.
- [x] Tab Khai cuộc như cờ úp: nước trong sách, điểm, tên khai cuộc, bấm vào là đi.
- [x] File Setup Windows ghi đúng số bản (1.0.N) thay vì 1.0.0.
- [x] Quét: canh giữa từng quân, có mẫu chữ lệ thư, bỏ hoa văn góc khung.
- [x] Chỉ nước đi dở sau ván, bấm vào là thấy mũi tên nước đã đi và nước nên đi.
- [x] Chấp quân, máy chấp hoặc bạn chấp.
- [x] Nhập biên bản: kiểu của app, viết chữ, chữ Hán, WXF, uci.
- [x] Quét ảnh chụp bàn thật: bàn nằm ngang, chụp xéo, lưới tự hút vào đường kẻ, quân xoay đủ hướng (28/12/2026).
- [x] Quét ảnh chụp màn hình tivi: dò lưới khi chụp nghiêng, xa, tối; đọc chữ lệ thư; nhận quân có vòng sáng nước vừa đi (28/12/2026).

## Để sau

- [x] Pikafish cho cờ úp: làm trong repo `co-tuong-up`, nhánh `claude/modest-euler-cb6827`, đã đổi repo đó sang GPL v3. Đã lên `main`, bản 1.0.19.
