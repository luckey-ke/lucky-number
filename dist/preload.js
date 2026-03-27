/*
 * ATTENTION: The "eval" devtool has been used (maybe by default in mode: "development").
 * This devtool is neither made for production nor for readable output files.
 * It uses "eval()" calls to create a separate source file in the browser devtools.
 * If you are trying to read the output file, select a different devtool (https://webpack.js.org/configuration/devtool/)
 * or disable the default devtool with "devtool: false".
 * If you are looking for production-ready output files, see mode: "production" (https://webpack.js.org/configuration/mode/).
 */
/******/ (() => { // webpackBootstrap
/******/ 	var __webpack_modules__ = ({

/***/ "./bridge/preload.js"
/*!***************************!*\
  !*** ./bridge/preload.js ***!
  \***************************/
(__unused_webpack_module, __unused_webpack_exports, __webpack_require__) {

eval("{/*\npreload.js 说明\n- 运行于 Electron 预加载环境（preload），可使用：Node.js API、Electron 渲染进程 API、Web API、第三方 Node.js 库。\n- 在此编写 Node.js / Electron 相关逻辑。\n- 通过 window.services 向前端 UI 暴露封装后的服务接口。\n\n约束：\n- 禁止将 Node.js 原生模块（如 fs、child_process、require 等）直接暴露给前端。\n- 仅允许暴露函数形式的受控能力。\n\n示例：\nconst fs = require('fs')\nconst { ipcRenderer } = require('electron')\nwindow.services = {\n  readFile: (filePath) => {\n    return fs.readFileSync(filePath, 'utf-8')\n  },\n  listenChildWindowMessage: (callback) => {\n    ipcRenderer.on('channelName', (event, ...args) => {\n      callback(args)\n    })\n  }\n}\n*/\n\nconst os = __webpack_require__(/*! os */ \"os\");\nconst {\n  execSync\n} = __webpack_require__(/*! child_process */ \"child_process\");\n\n// 获取本机 Mac 地址\nfunction getMacAddress() {\n  const networkInterfaces = os.networkInterfaces();\n  for (const name of Object.keys(networkInterfaces)) {\n    const interfaces = networkInterfaces[name];\n    for (const iface of interfaces) {\n      // 过滤掉内部地址、虚拟地址和无效地址\n      if (!iface.internal && iface.mac && iface.mac !== '00:00:00:00:00:00') {\n        return iface.mac;\n      }\n    }\n  }\n  // 如果没有找到，返回一个基于机器信息的备用地址\n  return os.hostname() + os.platform();\n}\n\n// 获取设备唯一标识\nfunction getDeviceId() {\n  return utools.getNativeId();\n}\nwindow.services = {\n  getMacAddress,\n  getDeviceId\n};\n\n//# sourceURL=webpack:///./bridge/preload.js?\n}");

/***/ },

/***/ "child_process"
/*!********************************!*\
  !*** external "child_process" ***!
  \********************************/
(module) {

"use strict";
module.exports = require("child_process");

/***/ },

/***/ "os"
/*!*********************!*\
  !*** external "os" ***!
  \*********************/
(module) {

"use strict";
module.exports = require("os");

/***/ }

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		if (!(moduleId in __webpack_modules__)) {
/******/ 			delete __webpack_module_cache__[moduleId];
/******/ 			var e = new Error("Cannot find module '" + moduleId + "'");
/******/ 			e.code = 'MODULE_NOT_FOUND';
/******/ 			throw e;
/******/ 		}
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	
/******/ 	// startup
/******/ 	// Load entry module and return exports
/******/ 	// This entry module can't be inlined because the eval devtool is used.
/******/ 	var __webpack_exports__ = __webpack_require__("./bridge/preload.js");
/******/ 	
/******/ })()
;