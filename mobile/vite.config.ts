import { lstatSync, mkdirSync, readlinkSync, realpathSync, symlinkSync, unlinkSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { defineConfig, normalizePath, type Plugin } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'

const watchMobileLockfile: Plugin = {
  name: 'watch-mobile-lockfile',
  apply: 'serve',
  configResolved(config) {
    // npm 升级组件包时沿用 Vite 的配置重启流程，刷新预构建缓存。
    config.configFileDependencies.push(normalizePath(resolve(__dirname, 'package-lock.json')))
  },
}

function weixinPackageDirectory() {
  const packages = resolve(__dirname, 'node_modules/@chengjian')
  const input = process.env.UNI_INPUT_DIR || resolve(__dirname, 'src')
  const directory = join(input, 'uni_modules/chengjian-foundation-uniapp-npm')
  mkdirSync(dirname(directory), { recursive: true })
  // 让小程序从输入目录引用 npm 源码，避开 Windows 对编译暂存目录的重命名限制。
  const existing = lstatSync(directory, { throwIfNoEntry: false })
  if (existing?.isSymbolicLink()) {
    const target = resolve(dirname(directory), readlinkSync(directory))
    if (!relative(packages, target)) return directory
    // Windows 的目录联接使用绝对路径，项目迁移后需要更新。
    unlinkSync(directory)
  }
  try {
    symlinkSync(packages, directory, 'junction')
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EEXIST' || realpathSync(directory) !== realpathSync(packages)) {
      throw error
    }
  }
  return directory
}

export default defineConfig(async () => {
  const { foundationUniapp } = await import('@chengjian/foundation-uniapp/vite')
  const plugins = []
  const platform = process.env.UNI_PLATFORM
  const weixin = platform === 'mp-weixin'

  if (weixin) {
    const directory = weixinPackageDirectory()
    const { foundationUniappChat } = await import('@chengjian/foundation-uniapp-chat/vite')
    plugins.push(
      foundationUniapp({ sourceRoot: join(directory, 'foundation-uniapp') }),
      foundationUniappChat({ sourceRoot: join(directory, 'foundation-uniapp-chat') }),
    )
  } else if (platform === 'h5') {
    plugins.push(foundationUniapp())
  }

  return {
    plugins: [...plugins, uni(), watchMobileLockfile],
    resolve: { preserveSymlinks: weixin },
    server: { port: 5174 },
  }
})
