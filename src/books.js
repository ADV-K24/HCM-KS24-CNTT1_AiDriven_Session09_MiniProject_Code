const { readData } = require('./store');

function availableCopies(book, loans) {
  const borrowed = loans.filter((loan) => loan.return_date === null && loan.book === book.code).length;
  return book.copies - borrowed;
}

function formatBookLine(book, loans) {
  const available = availableCopies(book, loans);
  return `${book.code} | ${book.name} | ${book.author} | còn ${available}/${book.copies}`;
}

function listBooks() {
  const books = readData('books');
  const loans = readData('loans');
  const lines = books.map((book) => formatBookLine(book, loans));
  return { code: 0, lines };
}

function normalizeSearchText(text) {
  return String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

function searchBooks(keywordParts) {
  const rawKeyword = (keywordParts || []).join(' ').trim();
  const normalizedKeyword = normalizeSearchText(rawKeyword);
  if (!normalizedKeyword) {
    return { code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] };
  }
  const books = readData('books');
  const loans = readData('loans');
  const matches = books.filter((book) => {
    const nameMatch = normalizeSearchText(book.name).includes(normalizedKeyword);
    const authorMatch = normalizeSearchText(book.author).includes(normalizedKeyword);
    return nameMatch || authorMatch;
  });
  if (matches.length === 0) {
    return { code: 0, lines: [`Không tìm thấy sách với từ khóa "${rawKeyword}"`] };
  }
  const lines = matches.map((book) => formatBookLine(book, loans));
  return { code: 0, lines };
}

module.exports = { availableCopies, formatBookLine, listBooks, normalizeSearchText, searchBooks };
