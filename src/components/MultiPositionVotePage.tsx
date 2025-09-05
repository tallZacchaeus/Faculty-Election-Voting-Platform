import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { ChevronLeft, ChevronRight, Vote, CheckCircle, Users } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Alert, AlertDescription } from './ui/alert';
import { toast } from "sonner@2.0.3";
import stargirl from "figma:asset/63ccda2a0a935feee10d945dc57e016a6f5326a2.png";
import choco from "figma:asset/f8666f2bf03bf136cdbfcacd93b48a5dbc1a0b2c.png";

interface Candidate {
  id: string;
  name: string;
  nickname?: string;
  picture?: string;
}

interface Position {
  id: string;
  title: string;
  candidates: Candidate[];
}

interface MultiPositionVotePageProps {
  voter: { matric: string; name: string };
  onVoteComplete: () => void;
  apiUrl: string;
}

// Mock candidate data - this would normally come from the API
const positions: Position[] = [
  {
    id: 'president',
    title: 'President',
    candidates: [
      {
        id: 'pres_1',
        name: 'Adegbite Oluwadamilola Christiana',
        nickname: 'Stargirl',
        picture: stargirl
      },
      {
        id: 'pres_2',
        name: 'Oyedele Fadare Oyefunbi',
        nickname: 'Ifa'
      }
    ]
  },
  {
    id: 'vice_president',
    title: 'Vice-President',
    candidates: [
      {
        id: 'vp_1',
        name: 'Ismail Olaide Bayonle',
        nickname: 'OLAX'
      }
    ]
  },
  {
    id: 'general_secretary',
    title: 'General Secretary',
    candidates: [
      {
        id: 'gs_1',
        name: 'Farayola Rofiat Remilekun',
        nickname: 'Frayol'
      }
    ]
  },
  {
    id: 'assistant_general_secretary',
    title: 'Assistant General Secretary',
    candidates: [
      {
        id: 'ags_1',
        name: 'Lawal Islamiyat Damilola',
        nickname: 'OGO'
      }
    ]
  },
  {
    id: 'treasurer',
    title: 'Treasurer',
    candidates: [
      {
        id: 'treas_1',
        name: 'Soremi Precious Moyinoluwa'
      }
    ]
  },
  {
    id: 'auditor',
    title: 'Auditor',
    candidates: [
      {
        id: 'audit_1',
        name: 'Adedimeji Opeyemi Ayomide',
        nickname: 'Ayoola'
      }
    ]
  },
  {
    id: 'pro_1',
    title: 'PRO I',
    candidates: [
      {
        id: 'pro1_1',
        name: 'Agoro Waris Olalekan',
        nickname: 'GOLD'
      }
    ]
  },
  {
    id: 'pro_2',
    title: 'PRO II',
    candidates: [
      {
        id: 'pro2_1',
        name: 'Akinfenwa Christopher Tolulope',
        nickname: 'CHOCO',
        picture: choco
      }
    ]
  },
  {
    id: 'social_director_2',
    title: 'Social Director 2',
    candidates: [
      {
        id: 'sd2_1',
        name: 'Tajudeen Aramide Gavolee',
        nickname: 'King Gavolee'
      }
    ]
  },
  {
    id: 'welfare_director_2',
    title: 'Welfare Director 2',
    candidates: [
      {
        id: 'wd2_1',
        name: 'Adeagbo Sheriff Olamide',
        nickname: 'Alfa BAM'
      }
    ]
  }
];

export function MultiPositionVotePage({ voter, onVoteComplete, apiUrl }: MultiPositionVotePageProps) {
  const [currentPositionIndex, setCurrentPositionIndex] = useState(0);
  const [votes, setVotes] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<string | null>(null);

  const currentPosition = positions[currentPositionIndex];
  const progress = ((currentPositionIndex + 1) / positions.length) * 100;
  const isLastPosition = currentPositionIndex === positions.length - 1;
  const isFirstPosition = currentPositionIndex === 0;

  // Check if current position has a vote
  const hasVotedForCurrentPosition = votes[currentPosition.id] !== undefined;

  // Set selected candidate when viewing a position that already has a vote
  useEffect(() => {
    if (hasVotedForCurrentPosition) {
      setSelectedCandidate(votes[currentPosition.id]);
    } else {
      setSelectedCandidate(null);
    }
  }, [currentPositionIndex, votes, currentPosition.id, hasVotedForCurrentPosition]);

  const handleCandidateSelect = (candidateId: string) => {
    setSelectedCandidate(candidateId);
  };

  const handleNext = () => {
    if (selectedCandidate) {
      // Save vote for current position
      setVotes(prev => ({
        ...prev,
        [currentPosition.id]: selectedCandidate
      }));
    }

    if (isLastPosition) {
      // Submit all votes
      handleFinalSubmit();
    } else {
      // Move to next position
      setCurrentPositionIndex(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (!isFirstPosition) {
      setCurrentPositionIndex(prev => prev - 1);
    }
  };

  const handleFinalSubmit = async () => {
    if (!selectedCandidate) return;

    // Add current selection to votes
    const finalVotes = {
      ...votes,
      [currentPosition.id]: selectedCandidate
    };

    setLoading(true);
    
    try {
      // Submit all votes to backend
      const formData = new FormData();
      formData.append('action', 'vote');
      formData.append('matric', voter.matric);
      formData.append('votes', JSON.stringify(finalVotes));

      const response = await fetch(apiUrl, {
        method: 'POST',
        body: formData
      });

      const result = await response.json();
      
      if (result.success) {
        toast.success('All votes submitted successfully!');
        onVoteComplete();
      } else {
        toast.error(result.message || 'Failed to submit votes');
      }
    } catch (error) {
      console.error('Error submitting votes:', error);
      toast.error('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSkipPosition = () => {
    if (isLastPosition) {
      handleFinalSubmit();
    } else {
      setCurrentPositionIndex(prev => prev + 1);
    }
  };

  const getProgressText = () => {
    const completedVotes = Object.keys(votes).length + (selectedCandidate ? 1 : 0);
    return `${completedVotes} of ${positions.length} positions`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Progress Header */}
        <div className="mb-6">
          <Card>
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-slate-700 flex items-center gap-2">
                    <Vote className="w-5 h-5" />
                    Faculty Election 2025
                  </CardTitle>
                  <CardDescription>
                    Welcome, {voter.name} • {getProgressText()}
                  </CardDescription>
                </div>
                <Badge variant="outline" className="text-xs">
                  Position {currentPositionIndex + 1} of {positions.length}
                </Badge>
              </div>
              <div className="mt-4">
                <Progress value={progress} className="h-2" />
                <p className="text-xs text-slate-500 mt-1">
                  {Math.round(progress)}% Complete
                </p>
              </div>
            </CardHeader>
          </Card>
        </div>

        {/* Current Position */}
        <Card className="mb-6">
          <CardHeader className="text-center">
            <CardTitle className="text-slate-700 flex items-center justify-center gap-2">
              <Users className="w-5 h-5" />
              {currentPosition.title}
            </CardTitle>
            <CardDescription>
              Select your preferred candidate for this position
            </CardDescription>
          </CardHeader>
          <CardContent>
            {currentPosition.candidates.length === 1 ? (
              <Alert className="mb-4">
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  This position has only one candidate running.
                </AlertDescription>
              </Alert>
            ) : (
              <Alert className="mb-4">
                <Users className="h-4 w-4" />
                <AlertDescription>
                  Choose one candidate from the options below.
                </AlertDescription>
              </Alert>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              {currentPosition.candidates.map((candidate) => (
                <Card 
                  key={candidate.id}
                  className={`cursor-pointer transition-all duration-200 ${
                    selectedCandidate === candidate.id 
                      ? 'ring-2 ring-slate-600 bg-slate-50' 
                      : 'hover:shadow-md'
                  }`}
                  onClick={() => handleCandidateSelect(candidate.id)}
                >
                  <CardContent className="p-6">
                    <div className="flex flex-col items-center text-center space-y-4">
                      <div className="w-24 h-24 rounded-full overflow-hidden bg-slate-200">
                        {candidate.picture ? (
                          <img 
                            src={candidate.picture} 
                            alt={candidate.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Users className="w-8 h-8 text-slate-400" />
                          </div>
                        )}
                      </div>
                      
                      <div>
                        <h3 className="text-slate-700 mb-1">{candidate.name}</h3>
                        {candidate.nickname && (
                          <Badge variant="secondary" className="text-xs">
                            "{candidate.nickname}"
                          </Badge>
                        )}
                      </div>

                      <Button
                        variant={selectedCandidate === candidate.id ? "default" : "outline"}
                        size="sm"
                        className="w-full"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCandidateSelect(candidate.id);
                        }}
                      >
                        {selectedCandidate === candidate.id ? (
                          <>
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Selected
                          </>
                        ) : (
                          'Select Candidate'
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between items-center">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={isFirstPosition}
            className="flex items-center gap-2"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </Button>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleSkipPosition}
              disabled={loading}
            >
              Skip Position
            </Button>

            <Button
              onClick={handleNext}
              disabled={!selectedCandidate || loading}
              className="flex items-center gap-2"
            >
              {loading ? (
                'Submitting...'
              ) : isLastPosition ? (
                <>
                  Submit All Votes
                  <Vote className="w-4 h-4" />
                </>
              ) : (
                <>
                  Next Position
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Vote Summary */}
        {Object.keys(votes).length > 0 && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-slate-700">Your Votes Summary</CardTitle>
              <CardDescription>
                Positions you have voted for so far
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {Object.entries(votes).map(([positionId, candidateId]) => {
                  const position = positions.find(p => p.id === positionId);
                  const candidate = position?.candidates.find(c => c.id === candidateId);
                  return (
                    <div key={positionId} className="flex justify-between items-center py-2 border-b border-slate-100 last:border-b-0">
                      <span className="text-slate-600">{position?.title}</span>
                      <Badge variant="secondary" className="text-xs">
                        {candidate?.nickname || candidate?.name}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}