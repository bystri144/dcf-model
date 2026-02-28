import { DCFProvider } from './context/DCFContext.js';
import { InputPanel } from './components/InputPanel/InputPanel.js';
import { OutputPanel } from './components/OutputPanel/OutputPanel.js';

function App() {
  return (
    <DCFProvider>
      <div className="flex h-screen">
        <InputPanel />
        <OutputPanel />
      </div>
    </DCFProvider>
  );
}

export default App;
