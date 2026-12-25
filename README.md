# Cờ Tướng

App cờ tướng cho Android, máy đánh bằng Pikafish chạy thẳng trên điện thoại. Miễn phí, không quảng cáo, không cần mạng. Bản Windows sẽ có sau.

## Tải và cài

Trang tải: https://github.com/qvtek/co-tuong/releases/tag/app-latest

1. Tải `CoTuong.apk` về điện thoại.
2. Mở file để cài. Máy hỏi thì cho phép cài từ nguồn ngoài.
3. Lần đầu mở app đợi vài giây để chép dữ liệu engine.

Cần Android 10 trở lên, máy 64-bit (arm64). Có bản mới thì lúc mở app sẽ hiện thông báo, bấm vào tải về rồi cài đè, ván cờ và cài đặt vẫn còn. App chỉ lên mạng đúng một việc đó.

## Có gì

- 5 mức: Dễ, Vừa, Khó, Cao thủ, Đại sư. Hai mức cao chỉnh được thời gian máy nghĩ
- Bạn cầm Đỏ hay Đen, máy tự đánh cả hai bên, hoặc hai người chơi chung máy
- Phân tích 3 nước hay nhất, có điểm và mũi tên trên bàn. Bí thì cho máy đi giùm một nước
- Đi lại, xem lại từng nước, đi tiếp từ một nước cũ
- Sắp quân, chép và dán FEN, chép biên bản
- Quét bàn cờ bằng camera hoặc từ ảnh
- Tiếng quân cờ, giọng đọc "Chiếu tướng!"

## Luật

- Hết nước đi là thua, kể cả khi không bị chiếu
- Lặp thế cờ 3 lần: bên chiếu mãi thua. Không ai chiếu mãi thì bên đuổi mãi một quân thua. Còn lại hoà, kể cả đuổi mà có nước chiếu xen vào
- 120 nước liền không ăn quân thì hoà

## Giấy phép

Mã nguồn theo GNU GPL v3. Engine là [Pikafish](https://github.com/official-pikafish/Pikafish) (GPL v3), đúng commit ghi trong `engine/VERSION`. Mạng nơ-ron `pikafish.nnue` lấy từ [official-pikafish/Networks](https://github.com/official-pikafish/Networks): không dùng để gian lận khi đánh online, không dùng vào mục đích thương mại khi chưa được tác giả cho phép.
