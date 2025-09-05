import React, { useState } from 'react';
import { LoginPage } from './components/LoginPage';
import { VotePage } from './components/VotePage';
import { ThankYouPage } from './components/ThankYouPage';
import { ResultsPage } from './components/ResultsPage';
import { AdminLogin } from './components/AdminLogin';
import { Toaster } from './components/ui/sonner';

type AppState = 'login' | 'vote' | 'complete' | 'admin-login' | 'results';

interface Voter {
  matric: string;
  name: string;
}

export default function App() {
  const [currentState, setCurrentState] = useState<AppState>('login');
  const [voter, setVoter] = useState<Voter | null>(null);
  
  // Replace this with your actual Google Apps Script Web App URL
  const API_URL = "https://script.google.com/macros/s/YOUR_WEB_APP_ID/exec";

  // Check if admin mode is requested via URL parameter
  const urlParams = new URLSearchParams(window.location.search);
  const isAdminRequested = urlParams.get('admin') === 'true';

  const handleLogin = (voterData: Voter) => {
    setVoter(voterData);
    setCurrentState('vote');
  };

  const handleVoteComplete = () => {
    setCurrentState('complete');
  };

  const handleAdminLogin = () => {
    setCurrentState('results');
  };

  const handleBackToLogin = () => {
    setCurrentState('login');
    setVoter(null);
    // Remove admin parameter from URL
    window.history.replaceState({}, document.title, window.location.pathname);
  };

  const handleBackToVoting = () => {
    setCurrentState('login');
    // Remove admin parameter from URL
    window.history.replaceState({}, document.title, window.location.pathname);
  };

  // Show admin login if admin parameter is present
  if (isAdminRequested && currentState === 'login') {
    return (
      <AdminLogin 
        onAdminLogin={handleAdminLogin} 
        onBackToVoting={handleBackToVoting} 
      />
    );
  }

  if (currentState === 'results') {
    return <ResultsPage apiUrl={API_URL} onBackToLogin={handleBackToLogin} />;
  }

  if (currentState === 'login') {
    return <LoginPage onLogin={handleLogin} apiUrl={API_URL} />;
  }

  if (currentState === 'vote' && voter) {
    return (
      <VotePage 
        voter={voter} 
        onVoteComplete={handleVoteComplete} 
        apiUrl={API_URL} 
      />
    );
  }

  if (currentState === 'complete' && voter) {
    return <ThankYouPage voterName={voter.name} />;
  }

  // Fallback to login if something goes wrong
  return <LoginPage onLogin={handleLogin} apiUrl={API_URL} />;
}