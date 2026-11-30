import { createContext, useContext } from 'react';

// Плавное закрытие окна изнутри: кнопки внутри DialogShell вызывают это вместо мгновенного onClose
export const CloseContext = createContext(() => {});
export const useDialogClose = () => useContext(CloseContext);
