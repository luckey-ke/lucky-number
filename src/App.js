import React, { useEffect, useState, useRef } from 'react'
import { createTheme, ThemeProvider } from '@mui/material/styles'
import { Box, Typography, Paper, CircularProgress, Chip, Alert, TextField, IconButton, Checkbox } from '@mui/material'
import StarIcon from '@mui/icons-material/Star'
import CalendarTodayIcon from '@mui/icons-material/CalendarToday'
import ComputerIcon from '@mui/icons-material/Computer'
import CakeIcon from '@mui/icons-material/Cake'
import DateRangeIcon from '@mui/icons-material/DateRange'
import HelpOutlineIcon from '@mui/icons-material/HelpOutline'
import CloseIcon from '@mui/icons-material/Close'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'

const THEME_DIC = {
  light: createTheme({
    palette: { mode: 'light', primary: { main: '#6366f1' }, secondary: { main: '#f59e0b' }, background: { default: '#f8fafc', paper: '#ffffff' } },
    typography: { fontFamily: 'system-ui, -apple-system, sans-serif' }
  }),
  dark: createTheme({
    palette: { mode: 'dark', primary: { main: '#818cf8' }, secondary: { main: '#fbbf24' }, background: { default: '#0f172a', paper: '#1e293b' } },
    typography: { fontFamily: 'system-ui, -apple-system, sans-serif' }
  })
}

const JIAN_CHU = ['建', '除', '满', '平', '定', '执', '破', '危', '成', '收', '开', '闭']
const HUANG_DAO = ['天德', '月德', '天恩', '月恩', '天喜', '三合', '圣心', '成', '开']

function getHuangDaoInfo(date) {
  const year = date.getFullYear(), month = date.getMonth() + 1, day = date.getDate()
  let y = year, m = month
  if (m <= 2) { y -= 1; m += 12 }
  const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4)
  const JD = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5
  const jianChuIndex = Math.floor((JD + 6) % 12)
  const jianChu = JIAN_CHU[jianChuIndex]
  const isHuangDao = HUANG_DAO.includes(jianChu) || (jianChu === '定') || (jianChu === '执') || (jianChu === '成')
  return { jianChu, isHuangDao, date: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}` }
}

function getFortuneByLuckyNumber(number) {
  if (number >= 90) return { level: '大吉', desc: '今日运势极佳！超级幸运数字降临，任何行动都将顺利达成，收获意想不到的惊喜与好运。', score: 98 }
  if (number >= 80) return { level: '吉', desc: '今日运势很好，幸运女神眷顾，做事顺心如意，适合开展新计划或重要决定。', score: 88 }
  if (number >= 70) return { level: '小吉', desc: '今日运势不错，整体平稳向上，保持积极心态将获得更多好运。', score: 75 }
  if (number >= 60) return { level: '中平', desc: '今日运势一般，保持平常心，稳步前行，不宜冒进。', score: 65 }
  if (number >= 50) return { level: '平', desc: '今日运势平稳，一切如常运转，按部就班做好每件事即可。', score: 55 }
  if (number >= 40) return { level: '小逆', desc: '今日运势稍有不顺，需耐心等待时机，保持冷静应对。', score: 42 }
  if (number >= 30) return { level: '逆', desc: '今日运势较低，建议低调行事，避免冲动，待时机好转。', score: 32 }
  return { level: '大逆', desc: '今日运势低迷，宜静不宜动，养精蓄锐，等待明日转运。', score: 15 }
}

// 计算幸运数字
function calculateLuckyNumber(options) {
  const { macAddress, deviceId, birthday, currentDate, isHuangDao } = options

  // 检查是否有任何参数参与计算
  const hasAnyParam = macAddress || deviceId || birthday || currentDate || isHuangDao

  let hash = 5381

  if (macAddress) {
    const macClean = macAddress.replace(/:/g, '')
    for (let i = 0; i < macClean.length; i++) { hash = ((hash << 5) + hash) + macClean.charCodeAt(i) }
  }

  if (deviceId) {
    for (let i = 0; i < deviceId.length; i++) { hash = ((hash << 5) + hash) + deviceId.charCodeAt(i) }
  }

  if (birthday) {
    const bd = birthday.replace(/-/g, '')
    for (let i = 0; i < bd.length; i++) { hash = ((hash << 5) + hash) + bd.charCodeAt(i) }
  }

  // 若没有任何参数，默认使用当前日期和黄道吉日
  if (!hasAnyParam && currentDate) {
    const parts = currentDate.split('-')
    const dateSeed = parseInt(parts[0]) * 10000 + parseInt(parts[1]) * 100 + parseInt(parts[2])
    hash = hash * 31 + dateSeed
  } else if (currentDate) {
    const parts = currentDate.split('-')
    const dateSeed = parseInt(parts[0]) * 10000 + parseInt(parts[1]) * 100 + parseInt(parts[2])
    hash = hash * 31 + dateSeed
  }

  // 黄道吉日权重
  if (!hasAnyParam && isHuangDao) {
    hash += 2024
  } else if (isHuangDao) {
    hash += 2024
  }

  const luckyNumber = ((hash & 0x7FFFFFFF) % 100) + 1
  return luckyNumber
}

function formatDate(date) {
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return `${date.getFullYear()}年${String(date.getMonth() + 1).padStart(2, '0')}月${String(date.getDate()).padStart(2, '0')}日 ${weekdays[date.getDay()]}`
}

// 生日输入框组件
function BirthdayInput({ value, onChange, onClear }) {
  const inputRef = useRef(null)

  const handleIconClick = () => {
    inputRef.current?.showPicker?.() || inputRef.current?.click()
  }

  return (
    <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
      <TextField
        fullWidth
        size="small"
        value={value}
        onChange={(e) => {
          let v = e.target.value.replace(/\D/g, '')
          if (v.length >= 4) v = v.slice(0, 4) + '-' + v.slice(4)
          if (v.length >= 7) v = v.slice(0, 7) + '-' + v.slice(7)
          if (v.length > 10) v = v.slice(0, 10)
          onChange(v)
        }}
        placeholder="YYYY-MM-DD"
        inputProps={{ maxLength: 10 }}
        sx={{ '& input': { py: 0.5, fontSize: 12 } }}
      />
      <IconButton size="small" onClick={handleIconClick} sx={{ color: 'primary.main' }}>
        <DateRangeIcon />
      </IconButton>
      <IconButton size="small" onClick={onClear} sx={{ color: 'error.main' }}>
        <CloseIcon />
      </IconButton>
      <input ref={inputRef} type="date" value={value} onChange={(e) => onChange(e.target.value)} style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }} />
    </Box>
  )
}

export default function App() {
  const [theme, setTheme] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  const [luckyNumber, setLuckyNumber] = useState(null)
  const [fortune, setFortune] = useState(null)
  const [todayInfo, setTodayInfo] = useState(null)
  const [macAddress, setMacAddress] = useState('')
  const [deviceId, setDeviceId] = useState('')
  const [error, setError] = useState(null)

  // 参数开关
  const [useMac, setUseMac] = useState(true)
  const [useDeviceId, setUseDeviceId] = useState(true)
  const [useBirthday, setUseBirthday] = useState(false)
  const [useCurrentDate, setUseCurrentDate] = useState(true)
  const [useHuangDao, setUseHuangDao] = useState(true)

  const [birthday, setBirthday] = useState('')
  const [showBirthdayInput, setShowBirthdayInput] = useState(false)
  const [showAlgorithmInfo, setShowAlgorithmInfo] = useState(false)
  const [rememberOptions, setRememberOptions] = useState(false)

  // 初始化 - 提前加载存储的设置
  useEffect(() => {
    const init = async () => {
      try {
        // 先加载记忆的设置（优先于默认值）
        const savedRemember = window.utools?.dbStorage?.getItem('rememberOptions')
        const savedMac = window.utools?.dbStorage?.getItem('useMac')
        const savedDeviceId = window.utools?.dbStorage?.getItem('useDeviceId')
        const savedCurrentDate = window.utools?.dbStorage?.getItem('useCurrentDate')
        const savedHuangDao = window.utools?.dbStorage?.getItem('useHuangDao')
        const savedBirthday = window.utools?.dbStorage?.getItem('birthday')
        const savedUseBirthday = window.utools?.dbStorage?.getItem('useBirthday')

        // 如果记忆功能开启，加载保存的设置
        if (savedRemember === 'true') {
          setRememberOptions(true)
          // 只有明确保存过 false 才设为 false，否则默认 true
          if (savedMac !== undefined) setUseMac(savedMac === 'true')
          if (savedDeviceId !== undefined) setUseDeviceId(savedDeviceId === 'true')
          if (savedCurrentDate !== undefined) setUseCurrentDate(savedCurrentDate === 'true')
          if (savedHuangDao !== undefined) setUseHuangDao(savedHuangDao === 'true')
          if (savedUseBirthday !== undefined) setUseBirthday(savedUseBirthday === 'true')

          if (savedBirthday) {
            setBirthday(savedBirthday)
            setShowBirthdayInput(true)
          }
        }

        const mac = window.services?.getMacAddress?.() || ''
        setMacAddress(mac)
        const devId = window.utools?.getNativeId?.() || ''
        setDeviceId(devId)

        const now = new Date()
        const info = getHuangDaoInfo(now)
        setTodayInfo(info)

      } catch (err) {
        console.error('初始化失败:', err)
        setError('初始化失败')
      }
    }

    window.utools.onPluginEnter(({ code }) => {
      if (code === 'lucky_number') init()
    })

    setTimeout(init, 100)
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => setTheme(e.matches ? 'dark' : 'light'))
  }, [])

  // 计算幸运数字
  useEffect(() => {
    if (!todayInfo) return

    const mac = macAddress || window.services?.getMacAddress?.() || ''
    const devId = deviceId || window.utools?.getNativeId?.() || ''

    const number = calculateLuckyNumber({
      macAddress: useMac ? mac : '',
      deviceId: useDeviceId ? devId : '',
      birthday: useBirthday && birthday ? birthday : '',
      currentDate: useCurrentDate ? todayInfo.date : '',
      isHuangDao: useHuangDao ? todayInfo.isHuangDao : false
    })

    setLuckyNumber(number)
    setFortune(getFortuneByLuckyNumber(number))
  }, [useMac, useDeviceId, useBirthday, useCurrentDate, useHuangDao, birthday, todayInfo])

  // 切换参数时保存记忆
  const handleToggle = (setter, currentValue, storageKey) => {
    const newValue = !currentValue
    setter(newValue)
    if (rememberOptions && storageKey) {
      window.utools?.dbStorage?.setItem(storageKey, String(newValue))
    }
  }

  // 切换生日开关时保存记忆
  const handleBirthdayToggle = () => {
    const newValue = !useBirthday
    setUseBirthday(newValue)
    if (rememberOptions) {
      window.utools?.dbStorage?.setItem('useBirthday', String(newValue))
    }
  }

  // 切换记忆功能
  const handleRememberToggle = (e) => {
    const checked = e.target.checked
    setRememberOptions(checked)
    window.utools?.dbStorage?.setItem('rememberOptions', String(checked))

    if (checked) {
      // 保存当前设置
      window.utools?.dbStorage?.setItem('useMac', String(useMac))
      window.utools?.dbStorage?.setItem('useDeviceId', String(useDeviceId))
      window.utools?.dbStorage?.setItem('useCurrentDate', String(useCurrentDate))
      window.utools?.dbStorage?.setItem('useHuangDao', String(useHuangDao))
    }
  }

  // 生日变化时保存
  const handleBirthdayChange = (value) => {
    setBirthday(value)
    setUseBirthday(true)
    if (rememberOptions) {
      window.utools?.dbStorage?.setItem('birthday', value)
      window.utools?.dbStorage?.setItem('useBirthday', 'true')
    }
  }

  // 清除生日
  const handleBirthdayClear = () => {
    setBirthday('')
    setUseBirthday(false)
    setShowBirthdayInput(false)
    if (rememberOptions) {
      window.utools?.dbStorage?.removeItem('birthday')
      window.utools?.dbStorage?.setItem('useBirthday', 'false')
    }
  }

  return (
    <ThemeProvider theme={THEME_DIC[theme]}>
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', p: 3, background: theme === 'dark' ? 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)' : 'linear-gradient(135deg, #e0e7ff 0%, #f8fafc 100%)' }}>
        <IconButton onClick={() => setShowAlgorithmInfo(true)} sx={{ position: 'absolute', top: 16, right: 16, color: 'primary.main' }}>
          <HelpOutlineIcon fontSize="small" />
        </IconButton>

        <Paper elevation={3} sx={{ p: 3, borderRadius: 4, maxWidth: 420, width: '100%', textAlign: 'center', background: theme === 'dark' ? 'rgba(30, 41, 59, 0.9)' : 'rgba(255, 255, 255, 0.9)' }}>
          <Typography variant="h5" sx={{ mb: 2, fontWeight: 600, color: 'primary.main' }}>今日幸运数字</Typography>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          {todayInfo && (
            <>
              <Box sx={{ position: 'relative', display: 'inline-flex', mb: 2 }}>
                <CircularProgress variant="determinate" value={100} size={140} thickness={3} sx={{ color: 'grey.200', position: 'absolute' }} />
                <CircularProgress variant="determinate" value={luckyNumber || 0} size={140} thickness={3} sx={{ color: (luckyNumber || 0) >= 70 ? 'secondary.main' : (luckyNumber || 0) >= 40 ? 'primary.main' : 'grey.500', '& .MuiCircularProgress-circle': { strokeLinecap: 'round' } }} />
                <Box sx={{ top: 0, left: 0, bottom: 0, right: 0, position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography variant="h2" sx={{ fontWeight: 700, color: 'text.primary' }}>{luckyNumber || '-'}</Typography>
                </Box>
              </Box>

              <Box sx={{ textAlign: 'left', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}><CalendarTodayIcon sx={{ mr: 1, color: 'primary.main', fontSize: 20 }} /><Typography variant="body1" sx={{ color: 'text.primary' }}>{formatDate(new Date())}</Typography></Box>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}><StarIcon sx={{ mr: 1, color: 'secondary.main', fontSize: 20 }} /><Typography variant="body1" sx={{ color: 'text.primary' }}>今日宜：{todayInfo.jianChu}</Typography></Box>

                {/* 运势解读 */}
                {fortune && (
                  <Box sx={{ mt: 2, p: 1.5, borderRadius: 2, bgcolor: theme === 'dark' ? 'rgba(99, 102, 241, 0.1)' : 'rgba(99, 102, 241, 0.08)', border: `1px solid ${theme === 'dark' ? 'rgba(99, 102, 241, 0.3)' : 'rgba(99, 102, 241, 0.2)'}` }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 500 }}>运势解读</Typography>
                      <Chip label={`${fortune.score}分`} size="small" color={fortune.score >= 70 ? 'secondary' : 'primary'} sx={{ height: 20, fontSize: 10 }} />
                    </Box>
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: 12, lineHeight: 1.5 }}>{fortune.desc}</Typography>
                  </Box>
                )}

                {/* 参数选择 */}
                <Box sx={{ mt: 2, p: 1.5, borderRadius: 2, bgcolor: theme === 'dark' ? 'rgba(0,0,0,0.2)' : 'rgba(0,0,0,0.04)' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>参与幸运计算（点击切换）</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <CheckCircleIcon sx={{ fontSize: 14, color: rememberOptions ? 'primary.main' : 'text.disabled', mr: 0.5 }} />
                      <Typography variant="caption" sx={{ color: rememberOptions ? 'primary.main' : 'text.disabled', fontSize: 10 }}>记忆</Typography>
                      <Checkbox checked={rememberOptions} onChange={handleRememberToggle} size="small" sx={{ p: 0, ml: 0.5 }} />
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    <Chip clickable icon={<ComputerIcon sx={{ fontSize: 14 }} />} label="Mac地址" size="small" color={useMac ? 'primary' : 'default'} variant={useMac ? 'filled' : 'outlined'} onClick={() => handleToggle(setUseMac, useMac, 'useMac')} sx={{ fontSize: 10 }} />
                    <Chip clickable icon={<CakeIcon sx={{ fontSize: 14 }} />} label="设备ID" size="small" color={useDeviceId ? 'primary' : 'default'} variant={useDeviceId ? 'filled' : 'outlined'} onClick={() => handleToggle(setUseDeviceId, useDeviceId, 'useDeviceId')} sx={{ fontSize: 10 }} />
                    <Chip clickable icon={<CakeIcon sx={{ fontSize: 14 }} />} label={useBirthday && birthday ? birthday : '添加生日'} size="small" color={useBirthday ? 'secondary' : 'default'} variant={useBirthday ? 'filled' : 'outlined'} onClick={() => { handleBirthdayToggle(); if (!showBirthdayInput) setShowBirthdayInput(true) }} sx={{ fontSize: 10 }} />
                    <Chip clickable icon={<CalendarTodayIcon sx={{ fontSize: 14 }} />} label="当前日期" size="small" color={useCurrentDate ? 'primary' : 'default'} variant={useCurrentDate ? 'filled' : 'outlined'} onClick={() => handleToggle(setUseCurrentDate, useCurrentDate, 'useCurrentDate')} sx={{ fontSize: 10 }} />
                    <Chip clickable icon={<StarIcon sx={{ fontSize: 14 }} />} label="黄道吉日" size="small" color={useHuangDao ? 'secondary' : 'default'} variant={useHuangDao ? 'filled' : 'outlined'} onClick={() => handleToggle(setUseHuangDao, useHuangDao, 'useHuangDao')} sx={{ fontSize: 10 }} />
                  </Box>

                  {/* 生日输入框 */}
                  {showBirthdayInput && (
                    <BirthdayInput value={birthday} onChange={handleBirthdayChange} onClear={handleBirthdayClear} />
                  )}

                  {/* 参数详情 */}
                  <Box sx={{ mt: 1.5, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                    {useMac && macAddress && <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: 10 }}>Mac地址：{macAddress}</Typography>}
                    {useDeviceId && deviceId && <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: 10 }}>设备ID：{deviceId}</Typography>}
                    {useBirthday && birthday && <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: 10 }}>生日：{birthday}</Typography>}
                  </Box>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                {todayInfo.isHuangDao && <Chip label="黄道吉日" color="secondary" size="small" />}
                {fortune && <Chip label={fortune.level} color={fortune.score >= 70 ? 'secondary' : 'primary'} size="small" />}
              </Box>
            </>
          )}
        </Paper>

        {/* 算法说明弹窗 */}
        {showAlgorithmInfo && (
          <Box sx={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, bgcolor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setShowAlgorithmInfo(false)}>
            <Paper sx={{ p: 3, maxWidth: 380, width: '90%', maxHeight: '80vh', overflow: 'auto' }} onClick={e => e.stopPropagation()}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>算法说明</Typography>
                <IconButton size="small" onClick={() => setShowAlgorithmInfo(false)}><HelpOutlineIcon /></IconButton>
              </Box>
              <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.8 }}>
                <Box component="span" sx={{ fontWeight: 600, color: 'primary.main' }}>幸运数字计算方法：</Box>
                <br /><br />
                基于以下参数通过哈希算法计算得出 1-100 的幸运数字：
                <Box component="ul" sx={{ pl: 2, mt: 1 }}>
                  <li><Box component="span" sx={{ fontWeight: 500 }}>Mac地址</Box> - 本机网络设备标识</li>
                  <li><Box component="span" sx={{ fontWeight: 500 }}>设备ID</Box> - uTools 设备唯一标识</li>
                  <li><Box component="span" sx={{ fontWeight: 500 }}>生日</Box> - 用户出生日期（可选）</li>
                  <li><Box component="span" sx={{ fontWeight: 500 }}>当前日期</Box> - 计算日期</li>
                  <li><Box component="span" sx={{ fontWeight: 500 }}>黄道吉日</Box> - 传统历法吉日判定</li>
                </Box>
                <br />
                <Box component="span" sx={{ fontWeight: 600, color: 'secondary.main' }}>记忆功能：</Box>
                <br />
                开启记忆功能后，选择的参数和生日会被保存，下次打开自动恢复。
                <br /><br />
                <Box component="span" sx={{ fontWeight: 600, color: 'secondary.main' }}>计算公式：</Box>
                <br />
                hash = f(Mac地址) + f(设备ID) + f(生日) + 日期种子 + 黄道权重
                <br /><br />
                幸运数字 = (hash % 100) + 1
                <br /><br />
                <Box component="span" sx={{ fontStyle: 'italic', color: 'text.disabled', fontSize: 11 }}>
                  * 相同参数组合计算出的幸运数字是固定不变的
                </Box>
              </Typography>
            </Paper>
          </Box>
        )}
      </Box>
    </ThemeProvider>
  )
}