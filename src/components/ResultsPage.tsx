import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { AlertCircle, BarChart3, Users, Trophy, ArrowLeft } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';
import { Progress } from './ui/progress';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface Candidate {
  id: number;
  name: string;
  nickname: string;
  picture: string;
  voteCount: number;
  percentage: number;
}

interface ResultsData {
  candidates: Candidate[];
  totalVotes: number;
  totalVoters: number;
  turnoutPercentage: number;
}

interface ResultsPageProps {
  apiUrl: string;
  onBackToLogin: () => void;
}

export function ResultsPage({ apiUrl, onBackToLogin }: ResultsPageProps) {
  const [results, setResults] = useState<ResultsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    try {
      const formData = new FormData();
      formData.append('action', 'results');

      const response = await fetch(apiUrl, {
        method: 'POST',
        body: formData
      });

      const result = await response.json();
      
      if (result.success) {
        setResults(result.data);
      } else {
        setError(result.message || 'Failed to load results.');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-pink-100">
        <Card className="w-full max-w-2xl">
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="animate-pulse">Loading election results...</div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-pink-100 p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
            <Button onClick={fetchResults} className="w-full mt-4">
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!results) {
    return null;
  }

  const winner = results.candidates.reduce((prev, current) => 
    prev.voteCount > current.voteCount ? prev : current
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-primary-foreground" />
                </div>
                <div>
                  <CardTitle>Election Results 2025</CardTitle>
                  <CardDescription>Live election results and statistics</CardDescription>
                </div>
              </div>
              <Button variant="outline" onClick={onBackToLogin}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Login
              </Button>
            </div>
          </CardHeader>
        </Card>

        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-3 mb-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <Users className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Total Votes</p>
                  <p className="text-2xl font-bold">{results.totalVotes}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <BarChart3 className="w-5 h-5 text-green-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Voter Turnout</p>
                  <p className="text-2xl font-bold">{results.turnoutPercentage.toFixed(1)}%</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <Trophy className="w-5 h-5 text-yellow-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Leading Candidate</p>
                  <p className="text-lg font-bold truncate">{winner.name}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Results */}
        <Card>
          <CardHeader>
            <CardTitle>Candidate Results</CardTitle>
            <CardDescription>
              Vote distribution among all candidates
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {results.candidates
                .sort((a, b) => b.voteCount - a.voteCount)
                .map((candidate, index) => (
                <div key={candidate.id} className="space-y-3">
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <ImageWithFallback
                        src={candidate.picture}
                        alt={candidate.name}
                        className="w-16 h-16 rounded-full object-cover border-2 border-gray-200"
                      />
                      {index === 0 && candidate.voteCount > 0 && (
                        <div className="absolute -top-1 -right-1 w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center">
                          <Trophy className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <h3 className="font-semibold">{candidate.name}</h3>
                          <p className="text-sm text-muted-foreground">"{candidate.nickname}"</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-lg">{candidate.voteCount} votes</p>
                          <p className="text-sm text-muted-foreground">{candidate.percentage.toFixed(1)}%</p>
                        </div>
                      </div>
                      
                      <Progress 
                        value={candidate.percentage} 
                        className="h-3"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {results.totalVotes === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No votes have been cast yet.</p>
                <p className="text-sm">Results will appear here as voting progresses.</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="mt-8 text-center">
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground">
                Results are updated in real-time. Last updated: {new Date().toLocaleString()}
              </p>
              <Button 
                variant="outline" 
                onClick={fetchResults}
                className="mt-4"
              >
                Refresh Results
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}