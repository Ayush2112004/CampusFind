import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { api } from '@/services/api';

export const ItemMatches = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const res = await api.get(`/matching/${id}`);
        setMatches(res.data.data);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to fetch matches');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchMatches();
  }, [id]);

  if (loading) return <div className="p-8 text-center">Finding AI matches...</div>;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Matches</h1>
          <p className="text-muted-foreground">Potential found items matching your lost item report.</p>
        </div>
        <Button variant="outline" onClick={() => navigate('/items')}>Back to Items</Button>
      </div>

      {matches.length === 0 ? (
        <Card className="p-12 text-center text-muted-foreground">
          <p>No matches found yet. We will notify you if a matching item is reported.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {matches.map((match, idx) => (
            <Card key={idx} className="overflow-hidden flex flex-col border-primary/20">
              <div className="aspect-video w-full bg-muted flex items-center justify-center relative overflow-hidden">
                {match.foundItem.images && match.foundItem.images.length > 0 ? (
                  <img 
                    src={match.foundItem.images[0].startsWith('http') ? match.foundItem.images[0] : `http://localhost:5000${match.foundItem.images[0]}`} 
                    alt={match.foundItem.title} 
                    className="object-cover w-full h-full"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                      (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                    }}
                  />
                ) : null}
                
                <div className={`text-muted-foreground flex flex-col items-center justify-center h-full w-full ${match.foundItem.images && match.foundItem.images.length > 0 ? 'hidden' : ''}`}>
                  <span className="text-sm">No Image</span>
                </div>

                <div className="absolute top-2 right-2 bg-background/90 text-primary px-3 py-1 rounded-full text-sm font-bold shadow">
                  {match.matchScore.toFixed(0)}% Match
                </div>
              </div>
              
              <CardHeader className="flex-1">
                <CardTitle className="text-lg">{match.foundItem.title}</CardTitle>
                <CardDescription>Found: {new Date(match.foundItem.dateLostFound).toLocaleDateString()} • {match.foundItem.location}</CardDescription>
              </CardHeader>
              
              <CardContent className="pt-0 space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Visual Match</span>
                    <span>{match.visualScore?.toFixed(0)}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Metadata Match</span>
                    <span>{match.metadataScore?.toFixed(0)}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Location Match</span>
                    <span>{match.locationScore?.toFixed(0)}%</span>
                  </div>
                </div>

                <Button className="w-full" onClick={() => navigate(`/items/${match.foundItem.id}`)}>
                  View Details & Claim
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
