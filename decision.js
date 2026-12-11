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
      return ['solar', ['PV', 'LIGHT', 'OFF']];
    case 1:
      return ['battery', ['unchanged', 'UPS', 'OFF']];
    case 2:
      return ['grid', ['GRID', 'LIGHT', 'ON']];
    default:
      return ['unavailable'];
  }
}
