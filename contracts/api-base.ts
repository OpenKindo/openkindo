/** 本地评审客户端只从受信运行配置读取 Sandbox 源地址。 */
export function apiBase(): string {
  const base = process.env.KINDO_SANDBOX_ORIGIN
  if (!base) throw new Error('缺少 KINDO_SANDBOX_ORIGIN')
  const url = new URL(base)
  if (url.protocol !== 'https:' || url.origin !== base) {
    throw new Error('Sandbox 必须配置为 HTTPS 源地址，不带凭据、路径或尾斜线')
  }
  return url.origin
}
