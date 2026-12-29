# Implementation Plan: Thư viện câu lạc bộ Đọc sách

> Plan lập từ spec đã duyệt. Làm lần lượt từng task; xong mỗi task thì chạy các lệnh kiểm bên dưới rồi dừng để người làm đọc diff.

**Spec:** `docs/specs/library.md`

**Goal:** Cài đặt đầy đủ bốn lệnh hợp đồng (`books`, `overdue`, `borrow`, `return`) cùng lệnh tìm sách mới `search` cho chương trình dòng lệnh thư viện câu lạc bộ Đọc sách.

**Architecture:** Tách nghiệp vụ sách và tìm kiếm vào `src/books.js`, nghiệp vụ phiếu mượn trả và quá hạn vào `src/loans.js`. `src/app.js` chỉ phân tích đối số dòng lệnh, gọi hàm tương ứng, in kết quả và đặt mã thoát.

**Tech Stack:** Node 18+, CommonJS (không thêm gói npm).

## Global Constraints

- Mọi thao tác đọc ghi JSON gọi `readData`, `writeData` từ `src/store.js`.
- Ngày hôm nay lấy từ `today()` và tính ngày bằng `addDays`, `daysBetween`, `formatDate` từ `src/dates.js`.
- Không sửa `data/`, `scripts/try.js`, `package.json`, `test/contract.test.js`, `docs/contract.md` và `docs/specs/library.md`.
- Xong mỗi task thì dừng để người làm đọc diff, không tự tạo bản ghi git.

---

### Task 1: Cài đặt lệnh `books` và hàm tính số bản còn

**Files:**
- Create: `src/books.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData` từ `src/store.js`.
- Produces: `availableCopies(book, loans)`, `formatBookLine(book, loans)`, `listBooks()` trong `src/books.js`; nhánh lệnh `books` trong `src/app.js`.

- [ ] **Step 1: Tạo `src/books.js`**

Viết `availableCopies(book, loans)` tính `book.copies` trừ số phiếu có `return_date === null` và `book === book.code`. Viết `formatBookLine(book, loans)` trả chuỗi `<mã> | <tên> | <tác giả> | còn <số bản còn>/<số bản>`. Viết `listBooks()` đọc `books` và `loans` qua `readData`, trả `{ code: 0, lines }`.

- [ ] **Step 2: Nối lệnh `books` vào `src/app.js`**

Khi `params[0] === 'books'` thì gọi `listBooks()`. Không gõ lệnh hoặc lệnh lạ giữ nguyên trả `{ code: 1, errors: USAGE }`.

- [ ] **Step 3: Chạy lệnh kiểm và dừng để đọc diff**

Run: `node scripts/try.js books`
Expected:
```text
S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2
S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1
S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3
S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2
S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1
S06 | Git cho người mới | Vũ Đức Anh | còn 1/2
S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1
S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2
mã thoát 0
```

Run: `node scripts/try.js delete-all`
Expected: dòng đầu `Cách dùng:` và `mã thoát 1`.

---

### Task 2: Cài đặt lệnh `overdue` liệt kê phiếu quá hạn

**Files:**
- Create: `src/loans.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData` từ `src/store.js`; `today`, `daysBetween`, `formatDate` từ `src/dates.js`.
- Produces: `isOverdue(loan, currentDate)`, `listOverdue()` trong `src/loans.js`; nhánh lệnh `overdue` trong `src/app.js`.

- [ ] **Step 1: Tạo `src/loans.js` với `isOverdue` và `listOverdue`**

Viết `isOverdue(loan, currentDate)` trả `true` khi `loan.return_date === null` và `loan.due_date < currentDate` (hạn đúng hôm nay chưa quá hạn). Viết `listOverdue()` lọc phiếu quá hạn, sắp xếp theo `due_date` tăng dần rồi `code` tăng dần; rỗng thì trả `['Không có phiếu quá hạn']`, ngược lại định dạng `<mã phiếu> | <mã sách> | <mã bạn đọc> | hạn <dd/mm/yyyy> | trễ <n> ngày`.

- [ ] **Step 2: Nối lệnh `overdue` vào `src/app.js`**

Khi `params[0] === 'overdue'` thì gọi `listOverdue()`.

- [ ] **Step 3: Chạy lệnh kiểm và dừng để đọc diff**

Run: `node scripts/try.js overdue`
Expected:
```text
PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày
PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày
mã thoát 0
```

Run: `node scripts/try.js books`
Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` và `mã thoát 0`.

---

### Task 3: Cài đặt lệnh `borrow` với đủ sáu bước kiểm tra lỗi

**Files:**
- Modify: `src/loans.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `availableCopies` từ `src/books.js` (Task 1); `isOverdue` từ `src/loans.js` (Task 2); `readData`, `writeData` từ `src/store.js`; `today`, `addDays`, `formatDate` từ `src/dates.js`.
- Produces: `borrowBook(bookCode, readerCode)` trong `src/loans.js`; nhánh lệnh `borrow` trong `src/app.js`.

- [ ] **Step 1: Viết `borrowBook` trong `src/loans.js`**

Kiểm tra theo đúng thứ tự: (1) thiếu mã sách hoặc mã bạn đọc → `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>`; (2) tìm sách không phân biệt hoa thường sau `trim()`, không thấy → `Không có sách <chữ đã trim>`; (3) tìm bạn đọc không phân biệt hoa thường, không thấy → `Không có bạn đọc <chữ đã trim>`; (4) bạn đọc có phiếu `isOverdue` → `<mã> có sách quá hạn, cần trả trước khi mượn`; (5) bạn đọc đang giữ từ 3 cuốn chưa trả → `<mã> đang mượn 3 cuốn, không mượn thêm được`; (6) `availableCopies(book, loans) <= 0` → `Sách <mã> đã hết bản`. Hợp lệ thì sinh mã phiếu tiếp theo (`PM010`), `borrow_date: today()`, `due_date: addDays(borrowDate, 14)`, `return_date: null`, ghi bằng `writeData('loans', loans)`.

- [ ] **Step 2: Nối lệnh `borrow` vào `src/app.js`**

Khi `params[0] === 'borrow'` thì gọi `borrowBook(params[1], params[2])`.

- [ ] **Step 3: Chạy lệnh kiểm và dừng để đọc diff**

Run: `node scripts/try.js borrow s03 bd05 + books`
Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`, `mã thoát 0`.

Run: `node scripts/try.js borrow S01`
Expected: `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>`, `mã thoát 1`.

Run: `node scripts/try.js borrow s99 BD01`
Expected: `Không có sách s99`, `mã thoát 1`.

Run: `node scripts/try.js borrow S01 BD09`
Expected: `Không có bạn đọc BD09`, `mã thoát 1`.

Run: `node scripts/try.js borrow S02 BD04`
Expected: `BD04 có sách quá hạn, cần trả trước khi mượn`, `mã thoát 1`.

Run: `node scripts/try.js borrow S02 BD03`
Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được`, `mã thoát 1`.

Run: `node scripts/try.js borrow S02 BD05 + books`
Expected: `Sách S02 đã hết bản`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `mã thoát 0`.

---

### Task 4: Cài đặt lệnh `return` trong `src/loans.js` và nối vào `src/app.js`

**Files:**
- Modify: `src/loans.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData`, `writeData` từ `src/store.js`; `today`, `daysBetween`, `formatDate` từ `src/dates.js`; `listOverdue` từ `src/loans.js` (Task 2).
- Produces: `returnBook(loanCode)` trong `src/loans.js`; nhánh lệnh `return` trong `src/app.js`.

- [ ] **Step 1: Viết `returnBook` trong `src/loans.js`**

Kiểm tra theo đúng thứ tự: (1) thiếu mã phiếu → `Cách dùng: node src/app.js return <mã phiếu>`; (2) không có phiếu (so không phân biệt hoa thường sau `trim()`) → `Không có phiếu <chữ đã trim>`; (3) phiếu đã trả (`return_date !== null`) → `Phiếu <mã> đã trả ngày <dd/mm/yyyy>`. Hợp lệ thì ghi `return_date = today()`, lưu `loans` bằng `writeData`; nếu `daysBetween(loan.due_date, currentDate) > 0` thì nối thêm ` (trễ <n> ngày)`.

- [ ] **Step 2: Nối lệnh `return` vào `src/app.js`**

Khi `params[0] === 'return'` thì gọi `returnBook(params[1])`.

- [ ] **Step 3: Chạy lệnh kiểm, chạy bộ test hợp đồng và dừng để đọc diff**

Run: `node scripts/try.js return PM004`
Expected: `Đã trả phiếu PM004: S03 của BD03`, `mã thoát 0`.

Run: `node scripts/try.js return pm003`
Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`, `mã thoát 0`.

Run: `node scripts/try.js return PM003 + return PM009 + overdue`
Expected: `Không có phiếu quá hạn`, `mã thoát 0`.

Run: `node scripts/try.js return`
Expected: `Cách dùng: node src/app.js return <mã phiếu>`, `mã thoát 1`.

Run: `node scripts/try.js return PM999`
Expected: `Không có phiếu PM999`, `mã thoát 1`.

Run: `node scripts/try.js return PM001`
Expected: `Phiếu PM001 đã trả ngày 02/12/2026`, `mã thoát 1`.

Run: `npm test`
Expected: `pass 18`, `fail 0` (18/18 ca hợp đồng qua).

---

### Task 5: Cài đặt lệnh mới `search` tìm sách không dấu và cập nhật `AGENTS.md`

**Files:**
- Modify: `src/books.js`
- Modify: `src/app.js`
- Modify: `AGENTS.md`

**Interfaces:**
- Consumes: `formatBookLine` từ `src/books.js` (Task 1); `readData` từ `src/store.js`.
- Produces: `normalizeSearchText(text)`, `searchBooks(keywordParts)` trong `src/books.js`; nhánh `search` và dòng hướng dẫn mới trong `USAGE` của `src/app.js`; dòng lệnh `search` trong `AGENTS.md`.

- [ ] **Step 1: Viết `normalizeSearchText` và `searchBooks` trong `src/books.js`**

Chuẩn hóa chuỗi bỏ dấu tiếng Việt (NFD loại bỏ dấu thanh, đổi `đ`/`Đ` thành `d`), viết thường và bỏ khoảng trắng thừa. Nếu thiếu từ khóa hoặc chỉ có khoảng trắng thì trả `{ code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] }`. Lọc các sách trong `books.json` có `name` hoặc `author` sau chuẩn hóa chứa từ khóa, giữ nguyên thứ tự sổ, in từng dòng bằng `formatBookLine`. Không có sách nào khớp thì trả `{ code: 0, lines: ['Không tìm thấy sách với từ khóa "<từ khóa>"'] }`.

- [ ] **Step 2: Nối lệnh `search` vào `src/app.js` và bổ sung vào `AGENTS.md`**

Thêm dòng `search <từ khóa>` vào `USAGE` và nhánh `params[0] === 'search'` gọi `searchBooks(params.slice(1))`. Bổ sung lệnh `node scripts/try.js search mang` vào mục `## Lệnh` của `AGENTS.md`.

- [ ] **Step 3: Chạy lệnh kiểm, chạy lại `npm test` và dừng để đọc diff**

Run: `node scripts/try.js search mang`
Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, `mã thoát 0`.

Run: `node scripts/try.js search hung`
Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `mã thoát 0`.

Run: `node scripts/try.js search "giao dien"`
Expected: `S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1`, `mã thoát 0`.

Run: `node scripts/try.js search python`
Expected: `Không tìm thấy sách với từ khóa "python"`, `mã thoát 0`.

Run: `node scripts/try.js search`
Expected: `Cách dùng: node src/app.js search <từ khóa>`, `mã thoát 1`.

Run: `npm test`
Expected: `pass 18`, `fail 0` (18/18 ca hợp đồng qua).
