export const designs = ['พีชโปสการ์ด','บลูสกาย','สวนมิ้นต์','ม่วงโฟโต้บูธ','ซันไชน์ทิกเก็ต']
export const other = 'อื่น ๆ'
export function nextStyle(current, random = Math.random) {
  const skip = Number.isInteger(current) && current >= 0 && current < designs.length
  const n = Math.floor(random() * (designs.length - Number(skip)))
  return skip && n >= current ? n + 1 : n
}
export function originText(source, custom, era) {
  const label = source === other ? (custom || '').trim() : source
  return [label && `จุดเริ่มต้น: ${label}`, era && `เริ่มตาม: ${era}`].filter(Boolean).join(' · ')
}
