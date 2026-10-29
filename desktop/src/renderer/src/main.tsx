import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { installMotionCss } from './motion'
import { IS_MAC } from './platform'
import './styles.css'
import './app.css'

// 맥: 창 왼쪽 위 신호등 버튼 자리를 비운다 (styles.css 의 .is-mac)
if (IS_MAC) document.documentElement.classList.add('is-mac')
// 움직임 곡선·스프링을 CSS 변수로 (MOTION.md)
installMotionCss()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
)
