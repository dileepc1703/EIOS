import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { EiosErrorBoundary } from './components/EiosErrorBoundary.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <EiosErrorBoundary scopeLabel="EIOS Application Shell">
    <App />
  </EiosErrorBoundary>
);

