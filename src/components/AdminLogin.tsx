import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { AlertCircle, Shield, BarChart3 } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';

interface AdminLoginProps {
  onAdminLogin: () => void;
  onBackToVoting: () => void;
}

export function AdminLogin({ onAdminLogin, onBackToVoting }: AdminLoginProps) {
  const [adminCode, setAdminCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Simple admin code - in production, this should be more secure
  const ADMIN_CODE = "ELECTORAL2025";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    if (adminCode === ADMIN_CODE) {
      onAdminLogin();
    } else {
      setError('Invalid admin code. Please contact the electoral body.');
    }
    
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-12 h-12 bg-slate-700 rounded-full flex items-center justify-center">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <CardTitle className="text-slate-700">Electoral Body Access</CardTitle>
          <CardDescription>
            Enter admin code to view election results
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="adminCode">Admin Access Code</Label>
              <Input
                id="adminCode"
                type="password"
                placeholder="Enter admin code"
                value={adminCode}
                onChange={(e) => setAdminCode(e.target.value)}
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
              {loading ? 'Verifying...' : (
                <>
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Access Results
                </>
              )}
            </Button>
          </form>

          <div className="mt-4 pt-4 border-t">
            <Button 
              variant="outline" 
              className="w-full" 
              onClick={onBackToVoting}
            >
              Back to Voting Portal
            </Button>
          </div>

          <div className="mt-4 p-3 bg-slate-50 rounded text-xs text-slate-600 text-center">
            <p>Authorized personnel only. Contact the electoral body for access.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}