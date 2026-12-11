export const powerSettings = {
  solar: ['PV', 'LIGHT', 'OFF'],
  battery: ['unchanged', 'UPS', 'OFF'],
  grid: ['GRID', 'LIGHT', 'ON'],
};

export function choosePower({ solar, battery, grid }) {
  const available = [solar, battery, grid];
  const firstAvailable = available.indexOf('yes');
  const relevant = firstAvailable < 0 ? available : available.slice(0, firstAvailable);
  if (relevant.includes('unknown')) {
    return ['uncertain'];
  }
  if (relevant.some(answer => answer !== 'no')) {
    return ['pending'];
  }
  switch (firstAvailable) {
    case 0:
      return ['solar', powerSettings.solar];
    case 1:
      return ['battery', powerSettings.battery];
    case 2:
      return ['grid', powerSettings.grid];
    default:
      return ['unavailable'];
  }
}
