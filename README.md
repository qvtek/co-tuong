# Cờ Tướng

App cờ tướng cho Android và Windows, máy đánh bằng Pikafish chạy thẳng trên máy bạn. Miễn phí, không quảng cáo, không cần mạng.

## Tải và cài

Trang tải: https://github.com/qvtek/co-tuong/releases/tag/app-latest

### Android

1. Tải `CoTuong.apk` về điện thoại.
2. Mở file để cài. Máy hỏi thì cho phép cài từ nguồn ngoài.
3. Lần đầu mở app đợi vài giây để chép dữ liệu engine.

Cần Android 10 trở lên, máy 64-bit (arm64).

### Windows

1. Tải `CoTuong-Windows-Setup.exe` rồi chạy.
2. Windows hiện bảng xanh "Windows protected your PC" thì bấm More info, rồi Run anyway. App chưa mua chữ ký số nên bị hỏi vậy.

Cần Windows 10 trở lên, 64-bit.

### Cập nhật

Có bản mới thì lúc mở app sẽ hiện thông báo, bấm vào tải về rồi cài đè, ván cờ và cài đặt vẫn còn. App chỉ lên mạng đúng một việc đó.

## Có gì

- 5 mức: Dễ, Vừa, Khó, Cao thủ, Đại sư. Hai mức cao chỉnh được thời gian máy nghĩ
- Sách khai cuộc hơn 33 nghìn thế, có tên từng khai cuộc: Bình phong mã, Phản cung mã, Thuận pháo, Phi tượng, Tiên nhân chỉ lộ... Muốn máy tự nghĩ từ đầu thì tắt trong menu
- Chỉ nước đi dở: đánh xong máy chấm lại cả ván, chỉ nước hớ và nước nên đi
- Chấp quân: Mã, Pháo, Xe, 2 Mã, 2 Pháo, Xe và Mã, 2 Xe
- Nhập biên bản có sẵn: P2-5 M8.7, Pháo 2 bình 5, 炮二平五, C2=5 đều đọc được
- Tab Khai cuộc: xem các nước trong sách cho thế cờ trên bàn, có điểm và tên, bấm vào là đi
- Bạn cầm Đỏ hay Đen, máy tự đánh cả hai bên, hoặc hai người chơi chung máy
- Phân tích 3 nước hay nhất, có điểm và mũi tên trên bàn. Bí thì cho máy đi giùm một nước
- Đi lại, xem lại từng nước, đi tiếp từ một nước cũ
- Sắp quân, chép và dán FEN, chép biên bản
- Quét bàn cờ từ ảnh, bằng camera (Android) hoặc chụp màn hình (Windows)
- Tiếng quân cờ, giọng đọc "Chiếu tướng!"

## Luật

- Hết nước đi là thua, kể cả khi không bị chiếu
- Lặp thế cờ 3 lần: bên chiếu mãi thua. Không ai chiếu mãi thì bên đuổi mãi một quân thua. Còn lại hoà, kể cả đuổi mà có nước chiếu xen vào
- 120 nước liền không ăn quân thì hoà

## Giấy phép

Mã nguồn theo GNU GPL v3. Engine là [Pikafish](https://github.com/official-pikafish/Pikafish) (GPL v3), đúng commit ghi trong `engine/VERSION`. Mạng nơ-ron `pikafish.nnue` lấy từ [official-pikafish/Networks](https://github.com/official-pikafish/Networks): không dùng để gian lận khi đánh online, không dùng vào mục đích thương mại khi chưa được tác giả cho phép.
