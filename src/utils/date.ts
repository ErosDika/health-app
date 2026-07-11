export const getTodayDate = () => {
  return new Date().toISOString().slice(0, 10);
};

export const getDateDaysAgo = (daysAgo: number) => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().slice(0, 10);
};
