const { readData, writeData } = require('./store');
const { today, addDays, daysBetween, formatDate } = require('./dates');
const { availableCopies } = require('./books');

function isOverdue(loan, currentDate) {
  return loan.return_date === null && loan.due_date < currentDate;
}

function listOverdue() {
  const currentDate = today();
  const loans = readData('loans');
  const overdueLoans = loans
    .filter((loan) => isOverdue(loan, currentDate))
    .sort((a, b) => a.due_date.localeCompare(b.due_date) || a.code.localeCompare(b.code));
  if (overdueLoans.length === 0) {
    return { code: 0, lines: ['Không có phiếu quá hạn'] };
  }
  const lines = overdueLoans.map((loan) => {
    const lateDays = daysBetween(loan.due_date, currentDate);
    return `${loan.code} | ${loan.book} | ${loan.reader} | hạn ${formatDate(loan.due_date)} | trễ ${lateDays} ngày`;
  });
  return { code: 0, lines };
}

function nextLoanCode(loans) {
  const maxNum = loans.reduce((max, loan) => {
    const num = Number(String(loan.code).replace(/\D/g, '')) || 0;
    return Math.max(max, num);
  }, 0);
  return `PM${String(maxNum + 1).padStart(3, '0')}`;
}

function borrowBook(bookCode, readerCode) {
  const trimmedBook = bookCode === undefined ? '' : String(bookCode).trim();
  const trimmedReader = readerCode === undefined ? '' : String(readerCode).trim();
  if (!trimmedBook || !trimmedReader) {
    return { code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] };
  }
  const books = readData('books');
  const book = books.find((b) => b.code.toUpperCase() === trimmedBook.toUpperCase());
  if (!book) {
    return { code: 1, errors: [`Không có sách ${trimmedBook}`] };
  }
  const readers = readData('readers');
  const reader = readers.find((r) => r.code.toUpperCase() === trimmedReader.toUpperCase());
  if (!reader) {
    return { code: 1, errors: [`Không có bạn đọc ${trimmedReader}`] };
  }
  const loans = readData('loans');
  const currentDate = today();
  const activeLoans = loans.filter((loan) => loan.return_date === null && loan.reader === reader.code);
  if (activeLoans.some((loan) => isOverdue(loan, currentDate))) {
    return { code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] };
  }
  if (activeLoans.length >= 3) {
    return { code: 1, errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`] };
  }
  if (availableCopies(book, loans) <= 0) {
    return { code: 1, errors: [`Sách ${book.code} đã hết bản`] };
  }
  const code = nextLoanCode(loans);
  const dueDate = addDays(currentDate, 14);
  const newLoan = {
    code,
    book: book.code,
    reader: reader.code,
    borrow_date: currentDate,
    due_date: dueDate,
    return_date: null,
  };
  writeData('loans', [...loans, newLoan]);
  return { code: 0, lines: [`Đã tạo phiếu ${code}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(dueDate)}`] };
}

function returnBook(loanCode) {
  const trimmedCode = loanCode === undefined ? '' : String(loanCode).trim();
  if (!trimmedCode) {
    return { code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] };
  }
  const loans = readData('loans');
  const loan = loans.find((item) => item.code.toUpperCase() === trimmedCode.toUpperCase());
  if (!loan) {
    return { code: 1, errors: [`Không có phiếu ${trimmedCode}`] };
  }
  if (loan.return_date !== null) {
    return { code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] };
  }
  const currentDate = today();
  const updatedLoans = loans.map((item) => (item.code === loan.code ? { ...item, return_date: currentDate } : item));
  writeData('loans', updatedLoans);
  const lateDays = daysBetween(loan.due_date, currentDate);
  const suffix = lateDays > 0 ? ` (trễ ${lateDays} ngày)` : '';
  return { code: 0, lines: [`Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}${suffix}`] };
}

module.exports = { isOverdue, listOverdue, borrowBook, returnBook };
