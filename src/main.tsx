import {createRoot} from 'react-dom/client'
import './index.css'
import ThemeProvider from "./utils/themeContext/ThemeProvider.tsx";
import {store} from "./store";
import {Provider} from "react-redux";
import App from "./App.tsx";


const root = createRoot(document.getElementById('root')!)

root.render(
    <Provider store={store}>
        <ThemeProvider>
            <App />
        </ThemeProvider>
    </Provider>
)