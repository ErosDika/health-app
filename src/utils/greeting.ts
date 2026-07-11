export const getGreeting = (name = "Genc") => {
  const hour = new Date().getHours();
  const period = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";
  return { greeting: `Good ${period}, ${name}`, subtitle: "Here is your fitness overview for today" };
};

export const clampProgress = (current: number, target: number) => {
  if (target <= 0) return 0;
  return Math.min(1, Math.max(0, current / target));
};
