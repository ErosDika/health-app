export const formatLiters = (ml: number, decimals = 1) => `${(ml / 1000).toFixed(decimals)}L`;

export const formatWaterDisplay = (ml: number, targetMl: number) =>
  `${formatLiters(ml)} / ${formatLiters(targetMl)}`;
