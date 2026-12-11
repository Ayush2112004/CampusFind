import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { api } from '@/services/api';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/contexts/useAuthStore';

export const ItemSearch = () => {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const navigate = useNavigate();
  const { user } = useAuthStore();

  useEffect(() => {
    const fetchItems = async () => {
      try {
        let url = '/items';
        if (filter !== 'ALL') {
          url += `?itemType=${filter}`;
        }
        const res = await api.get(url);
        setItems(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchItems();
  }, [filter]);

  const handleMatchClick = async (itemId: string) => {
    navigate(`/items/${itemId}/matches`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Browse Items</h1>
          <p className="text-muted-foreground">Search and filter through all reported items.</p>
        </div>
        <div className="flex gap-2">
          <Button variant={filter === 'ALL' ? 'default' : 'outline'} onClick={() => setFilter('ALL')}>All</Button>
          <Button variant={filter === 'LOST' ? 'default' : 'outline'} onClick={() => setFilter('LOST')}>Lost</Button>
          <Button variant={filter === 'FOUND' ? 'default' : 'outline'} onClick={() => setFilter('FOUND')}>Found</Button>
        </div>
      </div>

      {loading ? (
        <p>Loading items...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <Card key={item.id} className="overflow-hidden flex flex-col">
              <div className="aspect-video w-full bg-muted flex items-center justify-center relative overflow-hidden">
                {item.images && item.images.length > 0 ? (
                  <img 
                    src={item.images[0].startsWith('http') ? item.images[0] : `http://localhost:5000${item.images[0]}`} 
                    alt={item.title} 
                    className="object-cover w-full h-full" 
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                      (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                    }}
                  />
                ) : null}
                
                <div className={`text-muted-foreground flex flex-col items-center justify-center h-full w-full ${item.images && item.images.length > 0 ? 'hidden' : ''}`}>
                  <span className="text-sm">No Image</span>
                </div>

                <Badge className="absolute top-2 right-2" variant={item.itemType === 'LOST' ? 'destructive' : 'default'}>
                  {item.itemType}
                </Badge>
              </div>
              <CardHeader className="flex-1">
                <CardTitle className="text-lg">{item.title}</CardTitle>
                <CardDescription>
                  {new Date(item.dateLostFound).toLocaleDateString()} • {item.location}
                  <br />
                  <span className="text-xs text-primary font-medium mt-1 inline-block">
                    Reported by {item.reportedBy?.fullName || 'Unknown'}
                  </span>
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0 space-y-4">
                <div className="flex gap-2 flex-wrap">
                  <Badge variant="outline">{item.category}</Badge>
                  <Badge variant="outline">{item.status}</Badge>
                </div>
                
                {user && item.itemType === 'LOST' && item.reportedBy?.id === user.id && (
                  <Button className="w-full" onClick={() => handleMatchClick(item.id)}>
                    Find AI Matches
                  </Button>
                )}
                {user && ((item.itemType === 'FOUND') || (item.itemType === 'LOST' && item.reportedBy?.id !== user.id)) && (
                  <Button className="w-full" variant="secondary" onClick={() => navigate(`/items/${item.id}`)}>
                    View Details
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
