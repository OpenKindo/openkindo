import { resolve } from 'node:path'
import { defineConfig, loadEnv, mergeConfig, normalizePath } from 'vite'
import aliOss from 'vite-plugin-ali-oss'
import webConfig from './vite.config.mjs'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'OSS_')
  const { OSS_REGION: region, OSS_ACCESS_KEY_ID: accessKeyId, OSS_ACCESS_KEY_SECRET: accessKeySecret } = env
  const test = env.OSS_DRY_RUN === '1'
  if (!region && !accessKeyId && !accessKeySecret && !test) {
    console.info('未配置 OSS，跳过上传。')
    return webConfig
  }
  if (!region || !accessKeyId || !accessKeySecret) {
    throw Error('请同时配置 OSS_REGION、OSS_ACCESS_KEY_ID 和 OSS_ACCESS_KEY_SECRET')
  }
  if (!/^oss-[a-z0-9-]+$/.test(region)) throw Error('OSS_REGION 应使用 oss-cn-hangzhou 一类的 OSS 地域名称')

  const bucket = 'openkindo-web'
  const base = `https://${bucket}.${region}.aliyuncs.com/`
  const options = { bucket, region, accessKeyId, accessKeySecret, test, secure: true, overwrite: true, retry: 3 }

  // 先上传资源，全部成功后再更新 SPA 入口。
  const plugins = [false, true].map((entryOnly) => {
    const upload = { ...options, headers: { 'Cache-Control': 'no-cache' } }
    const { configResolved, closeBundle, ...plugin } = aliOss(upload)
    return {
      ...plugin,
      configResolved(config) {
        const excluded = entryOnly ? '!(index.html)' : 'index.html'
        upload.ignore = normalizePath(resolve(config.build.outDir, excluded))
        // 插件用绝对 URL 推导对象路径，网页资源仍使用站点根路径。
        configResolved({ ...config, base })
      },
      writeBundle: closeBundle
    }
  })
  return mergeConfig(webConfig, { plugins })
})
