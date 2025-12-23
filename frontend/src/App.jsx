import React from 'react';
import { ConfigProvider } from 'antd';
import jaJP from 'antd/locale/zh_CN';
import Router from './router';
import japaneseTheme from './theme/japaneseTheme';
import './assets/styles/main.css';

function App() {
  return (
    <ConfigProvider locale={jaJP} theme={japaneseTheme}>
      <Router />
    </ConfigProvider>
  );
}

export default App;
