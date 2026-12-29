# Thư viện câu lạc bộ đọc sách

## Lệnh
- Chạy bộ test hợp đồng: `npm test`
- Thử danh sách sách trên bản sao dữ liệu: `node scripts/try.js books`
- Thử danh sách phiếu quá hạn: `node scripts/try.js overdue`
- Thử tìm sách theo từ khóa không dấu: `node scripts/try.js search mang`
- Thử mượn sách trên bản sao dữ liệu: `node scripts/try.js borrow <mã sách> <mã bạn đọc>`
- Thử trả sách trên bản sao dữ liệu: `node scripts/try.js return <mã phiếu>`

## Cấu trúc thư mục
- `src/app.js`: nhận tham số dòng lệnh qua hàm `run(params)`, in kết quả và đặt mã thoát; giữ phần nghiệp vụ ở các tệp riêng trong `src/`
- `src/store.js`: `readData`, `writeData` đọc ghi JSON theo `APP_DATA` hoặc `data/`
- `src/dates.js`: `today`, `isDate`, `addDays`, `daysBetween`, `formatDate`, `weekday` xử lý ngày theo UTC
- `data/`: dữ liệu thật của thư viện (`books.json`, `readers.json`, `loans.json`)
- `docs/contract.md`: hợp đồng cố định cho bốn lệnh `books`, `borrow`, `return`, `overdue`
- `scripts/try.js`: chạy lệnh trên bản sao tạm của `data/` với mặc định `TODAY=2026-12-18`
- `test/contract.test.js`: bộ 18 test hợp đồng của người soạn

## Quy ước code
- Node thuần CommonJS (`require`, `module.exports`), `const`/`let`, so sánh `===`, thụt lề 2 khoảng trắng, tên biến và hàm tiếng Anh
- Mọi thao tác đọc ghi JSON đều gọi `readData` và `writeData` trong `src/store.js`
- Ngày hôm nay lấy từ `today()` và mọi phép tính, định dạng ngày dùng hàm trong `src/dates.js`
- Câu in ra, thứ tự kiểm tra lỗi, mã không phân biệt hoa thường và mã thoát 0/1 theo đúng `docs/contract.md`
- Thành công trả `{ code: 0, lines }`, lỗi người dùng trả `{ code: 1, errors }` đúng một dòng và giữ nguyên dữ liệu

## Không được làm
- Không sửa tay tệp trong `data/` vì đó là sổ thật của thư viện; luôn thử lệnh bằng `node scripts/try.js`
- Không sửa `test/contract.test.js`, `docs/contract.md`, `scripts/try.js` và `package.json`
- Không cài thêm gói npm ngoài (không chạy `npm install`)
- Agent không tự `git commit`: xong mỗi task thì dừng để người làm đọc diff và tự commit
