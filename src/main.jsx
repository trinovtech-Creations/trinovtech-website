import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './index.css'
import './overview.css'

// React listens on its root for every event it knows, among them "animationiteration". While a page
// has such a listener the browser calls its main thread each time any looping CSS animation starts
// over, and this site has many (map pins, sparkles, pulses): that alone kept the main thread busy on
// every slide. Nothing here uses onAnimationIteration, so that one listener is left out while React
// sets itself up; the looping animations then run in the compositor alone.
function createQuietRoot(container) {
  const add = EventTarget.prototype.addEventListener
  EventTarget.prototype.addEventListener = function (type, ...rest) {
    if (type === 'animationiteration') return undefined
    return add.call(this, type, ...rest)
  }
  try {
    return ReactDOM.createRoot(container)
  } finally {
    EventTarget.prototype.addEventListener = add
  }
}

createQuietRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
)
