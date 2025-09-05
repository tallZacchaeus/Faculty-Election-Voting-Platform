import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { AlertCircle, User, CheckCircle } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface Candidate {
  id: number;
  name: string;
  nickname: string;
  picture: string;
}

interface VotePageProps {
  voter: { matric: string; name: string };
  onVoteComplete: () => void;
  apiUrl: string;
}

export function VotePage({ voter, onVoteComplete, apiUrl }: VotePageProps) {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [loadingCandidates, setLoadingCandidates] = useState(true);

  useEffect(() => {
    fetchCandidates();
  }, []);

  const fetchCandidates = async () => {
    try {
      const formData = new FormData();
      formData.append('action', 'candidates');

      const response = await fetch(apiUrl, {
        method: 'POST',
        body: formData
      });

      const result = await response.json();
      setCandidates(result);
    } catch (err) {
      setError('Failed to load candidates. Please refresh the page.');
    } finally {
      setLoadingCandidates(false);
    }
  };

  const handleVote = async () => {
    if (!selectedCandidate) return;

    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('action', 'vote');
      formData.append('matric', voter.matric);
      formData.append('candidateId', selectedCandidate.toString());

      const response = await fetch(apiUrl, {
        method: 'POST',
        body: formData
      });

      const result = await response.json();

      if (result.success) {
        onVoteComplete();
      } else {
        setError(result.message || 'Failed to record vote. Please try again.');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loadingCandidates) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <Card className="w-full max-w-2xl">
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="animate-pulse">Loading candidates...</div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Welcome, {voter.name}
            </CardTitle>
            <CardDescription>
              Select your preferred candidate and cast your vote
            </CardDescription>
          </CardHeader>
        </Card>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {candidates.map((candidate) => (
            <Card 
              key={candidate.id} 
              className={`cursor-pointer transition-all hover:shadow-lg ${
                selectedCandidate === candidate.id 
                  ? 'ring-2 ring-primary border-primary' 
                  : ''
              }`}
              onClick={() => setSelectedCandidate(candidate.id)}
            >
              <CardContent className="p-6">
                <div className="text-center space-y-4">
                  <div className="relative">
                    <ImageWithFallback
                      src={candidate.picture}
                      alt={candidate.name}
                      className="w-24 h-24 rounded-full mx-auto object-cover border-4 border-gray-200"
                    />
                    {selectedCandidate === candidate.id && (
                      <div className="absolute -top-2 -right-2 w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                        <CheckCircle className="w-5 h-5 text-primary-foreground" />
                      </div>
                    )}
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-semibold">{candidate.name}</h3>
                    <p className="text-muted-foreground">"{candidate.nickname}"</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {error && (
          <Alert variant="destructive" className="mt-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="mt-8 text-center">
          <Button 
            onClick={handleVote}
            disabled={!selectedCandidate || loading}
            size="lg"
            className="px-8"
          >
            {loading ? 'Recording Vote...' : 'Cast My Vote'}
          </Button>
          
          {!selectedCandidate && (
            <p className="text-sm text-muted-foreground mt-2">
              Please select a candidate to continue
            </p>
          )}
        </div>
      </div>
    </div>
  );
}