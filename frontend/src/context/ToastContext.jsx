import { createContext, useCallback, useContext, useRef, useState } from 'react';
import Icon from '../components/Icon';

const ToastContext = createContext(() => { });
export const useToast = () => useContext(ToastContext);

// Short messages in the corner: toast('Saved'), toast('Not saved', true)
export function ToastProvider({ children }) {
    const [message, setMessage] = useState(null);
    const timer = useRef();

    const show = useCallback((text, isError = false) => {
        clearTimeout(timer.current);
        setMessage({ text, isError });
        timer.current = setTimeout(() => setMessage(null), isError ? 5000 : 2500);
    }, []);

    return (
        <ToastContext.Provider value={show}>
            {children}
            <div role="status" aria-live="polite">
                {message && (
                    <div className={`toast${message.isError ? ' error' : ''}`}>
                        <Icon name={message.isError ? 'alert' : 'check'} size={18} />
                        {message.text}
                    </div>
                )}
            </div>
        </ToastContext.Provider>
    );
}
