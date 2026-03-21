export function formatToFa(number) {
  if (number === null || number === undefined) return ''
  try {
    return new Intl.NumberFormat('fa-IR').format(Number(number))
  } catch (e) {
    return String(number)
  }
}

export default formatToFa
