import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { AlertCircle, Vote } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';

interface LoginPageProps {
  onLogin: (voterData: { matric: string; name: string }) => void;
  apiUrl: string;
}

export function LoginPage({ onLogin, apiUrl }: LoginPageProps) {
  const [matric, setMatric] = useState('');
  const [lga, setLga] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('action', 'login');
      formData.append('matric', matric);
      formData.append('lga', lga);

      const response = await fetch(apiUrl, {
        method: 'POST',
        body: formData
      });

      const result = await response.json();

      if (result.success) {
        onLogin({ matric, name: result.name });
      } else {
        setError(result.message || 'Login failed. Please check your credentials.');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-12 h-12 bg-primary rounded-full flex items-center justify-center">
            <Vote className="w-6 h-6 text-primary-foreground" />
          </div>
          <CardTitle>Faculty Election 2025</CardTitle>
          <CardDescription>
            Enter your credentials to cast your vote
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="matric">Matriculation Number</Label>
              <Input
                id="matric"
                type="text"
                placeholder="e.g., 20/001"
                value={matric}
                onChange={(e) => setMatric(e.target.value)}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="lga">Local Government Area</Label>
              <Input
                id="lga"
                type="text"
                placeholder="e.g., Ikeja"
                value={lga}
                onChange={(e) => setLga(e.target.value)}
                required
              />
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button 
              type="submit" 
              className="w-full" 
              disabled={loading}
            >
              {loading ? 'Verifying...' : 'Login to Vote'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}