import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

import { Amplify } from "aws-amplify";
import outputs from "../amplify_outputs.json"; // Gen 2
import { UserProvider } from './context/UserContext.jsx';
import { ModalProvider } from './context/ModalContext.jsx';
import { BrowserRouter } from "react-router-dom";

// ✅ THIS WAS MISSING
Amplify.configure(outputs);

createRoot(document.getElementById('root')).render(
    <BrowserRouter>
        <StrictMode>
            <ModalProvider>
                <UserProvider>
                    <App />
                </UserProvider>
            </ModalProvider>
        </StrictMode>
    </BrowserRouter>,
)