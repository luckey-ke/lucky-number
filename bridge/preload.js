/*
preload.js 说明
- 运行于 Electron 预加载环境（preload），可使用：Node.js API、Electron 渲染进程 API、Web API、第三方 Node.js 库。
- 在此编写 Node.js / Electron 相关逻辑。
- 通过 window.services 向前端 UI 暴露封装后的服务接口。

约束：
- 禁止将 Node.js 原生模块（如 fs、child_process、require 等）直接暴露给前端。
- 仅允许暴露函数形式的受控能力。

示例：
const fs = require('fs')
const { ipcRenderer } = require('electron')
window.services = {
  readFile: (filePath) => {
    return fs.readFileSync(filePath, 'utf-8')
  },
  listenChildWindowMessage: (callback) => {
    ipcRenderer.on('channelName', (event, ...args) => {
      callback(args)
    })
  }
}
*/

const os = require('os')
const { execSync } = require('child_process')

// 获取本机 Mac 地址
function getMacAddress() {
  const networkInterfaces = os.networkInterfaces()
  for (const name of Object.keys(networkInterfaces)) {
    const interfaces = networkInterfaces[name]
    for (const iface of interfaces) {
      // 过滤掉内部地址、虚拟地址和无效地址
      if (!iface.internal && iface.mac && iface.mac !== '00:00:00:00:00:00') {
        return iface.mac
      }
    }
  }
  // 如果没有找到，返回一个基于机器信息的备用地址
  return os.hostname() + os.platform()
}

// 获取设备唯一标识
function getDeviceId() {
  return utools.getNativeId()
}

window.services = {
  getMacAddress,
  getDeviceId
}
