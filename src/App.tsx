import { Toaster } from 'react-hot-toast';
import AppRouter from "./routes/AppRouter";

function App() {
    return (
        <>
            <Toaster
                position="top-right"
                toastOptions={{
                    style: {
                        fontFamily: "'Glacial Indifference', 'Nunito', system-ui, sans-serif",
                        fontSize: '14px',
                        color: '#091b4a',
                    },
                    success: {
                        iconTheme: { primary: '#009d5d', secondary: '#fff' },
                    },
                }}
            />
            <AppRouter />
        </>
    );
}

export default App;
