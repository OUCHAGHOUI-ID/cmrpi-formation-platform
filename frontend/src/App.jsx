import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import AppRoutes from './routes/AppRoutes';
import { ParametresProvider } from './context/ParametresContext';

function App() {
  return (
    <BrowserRouter>
      <ParametresProvider>
        <AppRoutes />
      </ParametresProvider>
      <Toaster position="top-right" />
    </BrowserRouter>
  );
}

export default App;
