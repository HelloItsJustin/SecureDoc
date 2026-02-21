import { useState } from 'react';
import { LoadingScreen } from './components/LoadingScreen';
import { StarField } from './components/StarField';
import { Landing } from './pages/Landing';
import { IssueDocument } from './pages/IssueDocument';
import { VerifyDocument } from './pages/VerifyDocument';
import { BlockchainExplorer } from './pages/BlockchainExplorer';

function App() {
  const [loaded, setLoaded] = useState(false);
  const [currentPage, setCurrentPage] = useState<'home' | 'issue' | 'verify' | 'explorer'>('home');

  const handleNavigate = (page: string) => {
    setCurrentPage(page as 'home' | 'issue' | 'verify' | 'explorer');
  };

  if (!loaded) {
    return <LoadingScreen onComplete={() => setLoaded(true)} />;
  }

  return (
    <div className="min-h-screen relative">
      <StarField />

      {currentPage === 'home' && <Landing onNavigate={handleNavigate} />}
      {currentPage === 'issue' && <IssueDocument onNavigate={handleNavigate} />}
      {currentPage === 'verify' && <VerifyDocument onNavigate={handleNavigate} />}
      {currentPage === 'explorer' && <BlockchainExplorer onNavigate={handleNavigate} />}
    </div>
  );
}

export default App;
