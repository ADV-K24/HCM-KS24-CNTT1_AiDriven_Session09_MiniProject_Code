const { readData } = require('./store');
const { today, daysBetween, formatDate } = require('./dates');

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

module.exports = { isOverdue, listOverdue };
