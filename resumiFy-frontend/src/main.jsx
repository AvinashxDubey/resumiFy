import React from 'react'
import ReactDOM from 'react-dom/client'
import { Provider } from 'react-redux'
import App from './App.jsx'
import MotionProvider from './components/animation/MotionProvider.jsx'
import { store } from './state/store.js'
import '@fontsource-variable/instrument-sans'
import '@fontsource/baskervville/400.css'
import './index.css'
import { BrowserRouter  } from 'react-router-dom'

// This is the entry point for your React application - the first file that runs.
// ReactDOM.createRoot(...): Creates the connection between HTML and React.
// BrowserRouter: Enables page navigation using URLs (e.g., /about, /contact).

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <MotionProvider><App /></MotionProvider>
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
)
