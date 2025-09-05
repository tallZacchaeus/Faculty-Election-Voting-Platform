import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { CheckCircle, Vote } from 'lucide-react';

interface ThankYouPageProps {
  voterName: string;
}

export function ThankYouPage({ voterName }: ThankYouPageProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100 p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div className="mx-auto mb-4 w-16 h-16 bg-green-500 rounded-full flex items-center justify-center">
            <CheckCircle className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl text-green-700">Vote Recorded!</CardTitle>
          <CardDescription className="text-green-600">
            Thank you for participating in the faculty election
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-green-100 rounded-lg">
            <p className="text-green-800">
              Dear <span className="font-semibold">{voterName}</span>,
            </p>
            <p className="text-green-700 mt-2">
              Your vote has been successfully recorded and counted. Thank you for exercising your democratic right and participating in this important faculty election.
            </p>
          </div>
          
          <div className="flex items-center justify-center gap-2 text-sm text-green-600 mt-6">
            <Vote className="w-4 h-4" />
            <span>Faculty Election 2025</span>
          </div>
          
          <div className="text-xs text-green-500 mt-4 p-3 bg-green-50 rounded">
            Your vote is confidential and secure. The election results will be announced according to the scheduled timeline.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}