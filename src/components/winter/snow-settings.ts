// During December and January mainland Portugal uses UTC.
export function isSnowSeason(date: Date) {
  const month = date.getUTCMonth();
  return month === 11 || (month === 0 && date.getUTCDate() <= 6);
}

export function snowBudget(width: number, height: number, cores: number, memory?: number) {
  const light = (cores > 0 && cores <= 4) || (memory !== undefined && memory <= 4);
  const density = Math.max(40, Math.min(115, Math.round(width * height / 5000)));
  return {
    count: light ? Math.ceil(density * 0.55) : density,
    fps: light ? 20 : 30,
    maxPixelRatio: light ? 1 : 1.5,
  };
}

export function snowDefault(reducedMotion: boolean, saveData: boolean, disabled: boolean) {
  return !reducedMotion && !saveData && !disabled;
}
