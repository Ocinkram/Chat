import { createContext, useState } from "react";

export const ModalContext = createContext(null);

export const ModalProvider = ({ children }) => {
    const [modalUpdateProfile, setModalUpdateProfile] = useState(false);

    const value = {
        modalUpdateProfile,
        setModalUpdateProfile
    }

    return (
        <ModalContext.Provider value={value}>
            {children}
        </ModalContext.Provider>
    );
};