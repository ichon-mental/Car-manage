import React from 'react'
import ReactDOM from 'react-dom/client'
import AppPC from './AppPC.jsx'     // ← 여기만 수정
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppPC />
  </React.StrictMode>
)