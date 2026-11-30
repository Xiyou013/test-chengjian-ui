import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'

export default defineConfig(async () => {
  const plugins = []

  if (process.env.UNI_PLATFORM === 'mp-weixin') {
    const { foundationUniapp } = await import('@chengjian/foundation-uniapp/vite')
    plugins.push(foundationUniapp())
  }

  return {
    plugins: [...plugins, uni()],
    server: { port: 5174 },
  }
  // plugins: [uni()],
  // server: { port: 5174 },
})
