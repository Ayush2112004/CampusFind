import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { api } from '@/services/api';
import { useAuthStore } from '@/contexts/useAuthStore';

export const ItemDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [item, setItem] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const res = await api.get(`/items/${id}`);
        setItem(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchItem();
  }, [id]);

  const handleClaim = async () => {
    try {
      await api.post(`/claims/${id}`);
      alert('Claim submitted successfully! Check your dashboard.');
      navigate('/dashboard');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to submit claim.');
    }
  };

  if (loading) return <div className="p-8 text-center">Loading details...</div>;
  if (!item) return <div className="p-8 text-center">Item not found.</div>;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Item Details</h1>
        <Button variant="outline" onClick={() => navigate(-1)}>Go Back</Button>
      </div>

      <Card>
        {item.images && item.images.length > 0 && (
          <div className="w-full bg-muted aspect-video flex justify-center items-center overflow-hidden">
            <img 
              src={item.images[0].startsWith('http') ? item.images[0] : `http://localhost:5000${item.images[0]}`}
              alt={item.title}
              className="object-cover w-full h-full"
            />
          </div>
        )}
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-2xl">{item.title}</CardTitle>
              <CardDescription>
                {new Date(item.dateLostFound).toLocaleDateString()} • {item.location}
              </CardDescription>
            </div>
            <Badge variant={item.itemType === 'LOST' ? 'destructive' : 'default'}>
              {item.itemType}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="font-semibold mb-2">Description</h3>
            <p className="text-muted-foreground">{item.description || 'No description provided.'}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-semibold block">Category</span>
              <span className="text-muted-foreground">{item.category}</span>
            </div>
            <div>
              <span className="font-semibold block">Brand</span>
              <span className="text-muted-foreground">{item.brand || 'N/A'}</span>
            </div>
            <div>
              <span className="font-semibold block">Color</span>
              <span className="text-muted-foreground">{item.color || 'N/A'}</span>
            </div>
            <div>
              <span className="font-semibold block">Status</span>
              <Badge variant="outline">{item.status}</Badge>
            </div>
          </div>

          {user && item.itemType === 'FOUND' && item.status !== 'HANDED_OVER' && item.reportedBy?.id !== user.id && (
            <div className="pt-4 border-t">
              <Button onClick={handleClaim} className="w-full md:w-auto">
                Submit Claim for this Item
              </Button>
            </div>
          )}
          {user && item.reportedBy?.id === user.id && (
            <div className="pt-4 border-t">
              <p className="text-sm text-muted-foreground italic">You reported this item.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
