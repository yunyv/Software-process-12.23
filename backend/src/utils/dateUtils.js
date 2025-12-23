import dayjs from 'dayjs';

export const addDays = (date, days) => {
  return dayjs(date).add(days, 'day').toDate();
};

export const formatDate = (date, format = 'YYYY-MM-DD') => {
  return dayjs(date).format(format);
};

export const isOverdue = (dueDate) => {
  return dayjs().isAfter(dueDate);
};

export const calculateDaysOverdue = (dueDate) => {
  const now = dayjs();
  const due = dayjs(dueDate);
  return Math.max(0, now.diff(due, 'day'));
};

export default { addDays, formatDate, isOverdue, calculateDaysOverdue };
