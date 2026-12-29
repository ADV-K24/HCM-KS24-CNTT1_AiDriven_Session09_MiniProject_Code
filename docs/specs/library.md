# Spec: Quản lý thư viện sách câu lạc bộ Đọc sách

Ngày: 29/12/2026 · Người duyệt: Phạm Thanh Phong · Trạng thái: đã duyệt
Yêu cầu gốc của chị Ngọc: "Thư viện câu lạc bộ đang ghi mượn trả bằng sổ tay, cuối tuần chị dò sổ mới biết ai giữ sách quá hạn. Em làm giúp chị chương trình mượn, trả sách theo quy định của câu lạc bộ. À, các bạn hay nhắn hỏi thư viện có sách về chủ đề này chủ đề kia không, chị toàn phải mở sổ dò từng dòng."

## User story
Là chị Ngọc phụ trách thư viện câu lạc bộ Đọc sách, mình muốn quản lý danh sách sách, mượn trả, theo dõi phiếu quá hạn theo đúng quy định câu lạc bộ và tìm nhanh sách theo từ khóa tên sách hoặc tác giả không dấu kèm số bản còn, để trả lời ngay cho các bạn đọc và kiểm soát sách quá hạn chính xác mà không phải dò sổ tay.

## Tiêu chí chấp nhận
Chạy ở thư mục `library` bằng `node scripts/try.js` (chạy trên bản sao dữ liệu `data/` với hôm nay là `2026-12-18`). Mỗi tiêu chí ghi rõ lệnh → kết quả in ra đúng từng chữ → mã thoát.

1. Danh sách sách và số bản còn theo thứ tự sổ: `node scripts/try.js books` → in `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2`, `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1`, `S06 | Git cho người mới | Vũ Đức Anh | còn 1/2`, `S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1`, `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2` → mã thoát 0.
2. Mượn sách hợp lệ bằng mã viết thường (in mã viết hoa, hạn trả sau 14 ngày, giảm 1 bản còn): `node scripts/try.js borrow s03 bd05 + books` → in `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` → mã thoát 0.
3. Mượn sách thiếu tham số: `node scripts/try.js borrow S01` → in `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1.
4. Mượn sách không có mã sách (in lại đúng chữ người dùng gõ đã bỏ khoảng trắng hai đầu): `node scripts/try.js borrow s99 BD01` → in `Không có sách s99` → mã thoát 1.
5. Mượn sách không có bạn đọc: `node scripts/try.js borrow S01 BD09` → in `Không có bạn đọc BD09` → mã thoát 1.
6. Mượn sách khi bạn đọc có phiếu quá hạn (kiểm trước điều kiện hết bản): `node scripts/try.js borrow S02 BD04` → in `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
7. Mượn sách khi bạn đọc đang giữ 3 cuốn chưa trả (kiểm trước điều kiện hết bản): `node scripts/try.js borrow S02 BD03` → in `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.
8. Mượn sách đã hết bản: `node scripts/try.js borrow S02 BD05` → in `Sách S02 đã hết bản` → mã thoát 1.
9. Mượn sách gặp lỗi thì dữ liệu giữ nguyên: `node scripts/try.js borrow S02 BD05 + books` → in `Sách S02 đã hết bản` và `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` → mã thoát 0.
10. Trả sách đúng hạn: `node scripts/try.js return PM004` → in `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0.
11. Trả sách trễ hạn bằng mã viết thường: `node scripts/try.js return pm003` → in `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0.
12. Trả sách thiếu mã phiếu: `node scripts/try.js return` → in `Cách dùng: node src/app.js return <mã phiếu>` → mã thoát 1.
13. Trả phiếu không tồn tại: `node scripts/try.js return PM999` → in `Không có phiếu PM999` → mã thoát 1.
14. Trả phiếu đã trả từ trước: `node scripts/try.js return PM001` → in `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1.
15. Xem phiếu quá hạn (hạn sớm trước, phiếu hạn đúng hôm nay chưa tính quá hạn): `node scripts/try.js overdue` → in `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày`, `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` → mã thoát 0.
16. Trả hết phiếu quá hạn thì không còn phiếu quá hạn: `node scripts/try.js return PM003 + return PM009 + overdue` → in `Không có phiếu quá hạn` → mã thoát 0.
17. Tìm sách theo từ khóa tên sách không dấu, chữ thường kèm số bản còn: `node scripts/try.js search mang` → in `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` → mã thoát 0.
18. Tìm sách theo từ khóa tên tác giả không dấu, chữ thường: `node scripts/try.js search hung` → in `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` → mã thoát 0.
19. Tìm sách theo cụm từ nhiều chữ, vẫn hiện sách hết bản để chị báo hết: `node scripts/try.js search "giao dien"` → in `S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1` → mã thoát 0.
20. Tìm sách không khớp đầu sách nào: `node scripts/try.js search python` → in `Không tìm thấy sách với từ khóa "python"` → mã thoát 0.
21. Tìm sách nhưng thiếu từ khóa: `node scripts/try.js search` → in `Cách dùng: node src/app.js search <từ khóa>` → mã thoát 1.

## Ngoài phạm vi
- Thêm, sửa, xóa đầu sách hoặc bạn đọc qua dòng lệnh (chị Ngọc tự sửa tệp JSON).
- Phân trang, lọc nâng cao hoặc sắp xếp kết quả tìm kiếm khác thứ tự trong sổ.
- Gửi tin nhắn nhắc trả sách tự động hay giao diện web.
- Gia hạn phiếu mượn hoặc đặt trước sách đã hết bản.

## Các cách đã cân nhắc
- Chọn: thêm lệnh riêng `search <từ khóa>` tìm không phân biệt dấu và hoa thường trên cả tên sách lẫn tên tác giả, in cùng định dạng với lệnh `books` để thấy ngay số bản còn/hết.
- Bỏ: thêm cờ `--search` vào lệnh `books`. Gõ dài hơn khi chị Ngọc chỉ cần gõ nhanh một từ khóa để trả lời tin nhắn.
- Bỏ: chỉ tìm theo tên sách và bỏ qua tác giả. Không đáp ứng tình huống các bạn hỏi sách của thầy Hùng.
