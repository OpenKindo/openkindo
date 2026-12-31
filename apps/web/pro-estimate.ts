// 官网费用试算，单价和合计均为美分。按全年设备数不变计算。
export function estimatePro(devices: number) {
  const monthly = 99 * devices
  const annual = 990 * devices
  const twelveMonths = monthly * 12
  if (!Number.isSafeInteger(devices) || devices < 1 || !Number.isSafeInteger(twelveMonths)) {
    return null
  }
  return { monthly, annual, twelveMonths, saved: twelveMonths - annual }
}
