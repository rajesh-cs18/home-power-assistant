export function choosePower({ solar, battery, grid }) {
  const available = [solar, battery, grid];
  const firstAvailable = available.indexOf('yes');
  const relevant = firstAvailable < 0 ? available : available.slice(0, firstAvailable);
  if (relevant.includes('unknown')) {
    return ['Check the uncertain supply', 'Confirm the higher-priority sources before changing any settings.'];
  }
  if (relevant.some(answer => answer !== 'no')) {
    return ['Power source', 'Select the current conditions to see the result.'];
  }
  switch (firstAvailable) {
    case 0:
      return ['STS PV', 'Solar PV supplies the house. The UPS can charge from solar.', ['PV', 'LIGHT', 'OFF']];
    case 1:
      return ['UPS battery', 'The UPS battery supplies the house.', ['Leave as is', 'UPS', 'OFF']];
    case 2:
      return ['WAPDA grid', 'The grid supplies the house and can recharge the UPS.', ['GRID', 'LIGHT', 'ON']];
    default:
      return ['No power source available', 'Check again when solar, the UPS battery or WAPDA becomes available.'];
  }
}
