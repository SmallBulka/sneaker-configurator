import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
// import Header from './components/Header/Header';
import { Provider } from 'react-redux';
import { store } from './store';
// import Footer from './components/Footer/Footer';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <React.StrictMode>
    {/* <Header /> */}
    <Provider store={store}>
      <App />
    </Provider>
    {/* <Footer/> */}
  </React.StrictMode>
);
