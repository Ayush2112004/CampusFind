import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { api } from '@/services/api';

const CATEGORIES = ["Phone", "Laptop", "Watch", "Wallet", "Bag", "Earbuds", "ID Card", "Keys", "Other"];

export const ReportFound = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    category: 'Phone',
    title: '',
    description: '',
    location: '',
    dateLostFound: '',
    brand: '',
    color: '',
  });

  const [files, setFiles] = useState<FileList | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const data = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value) data.append(key, value);
      });
      
      if (files) {
        for (let i = 0; i < files.length; i++) {
          data.append('images', files[i]);
        }
      }

      await api.post('/items/found', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      navigate(`/items`);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit report');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8">
      <Card>
        <CardHeader>
          <CardTitle>Report Found Item</CardTitle>
          <CardDescription>Thank you for finding this! Please provide basic details. Do not include highly specific markings (let the owner prove it).</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <select 
                  name="category" 
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={formData.category} 
                  onChange={handleChange}
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Title / Short Description</Label>
                <Input name="title" value={formData.title} onChange={handleChange} required placeholder="e.g. Black iPhone found in Library" />
              </div>
              <div className="space-y-2">
                <Label>Location Found</Label>
                <Input name="location" value={formData.location} onChange={handleChange} required placeholder="e.g. Main Library, 2nd floor desk" />
              </div>
              <div className="space-y-2">
                <Label>Date Found</Label>
                <Input name="dateLostFound" type="date" value={formData.dateLostFound} onChange={handleChange} required />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Brand (if obvious)</Label>
                  <Input name="brand" value={formData.brand} onChange={handleChange} placeholder="e.g. Apple" />
                </div>
                <div className="space-y-2">
                  <Label>Color</Label>
                  <Input name="color" value={formData.color} onChange={handleChange} placeholder="e.g. Black" />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Public Description</Label>
                <textarea 
                  name="description" 
                  value={formData.description} 
                  onChange={handleChange} 
                  className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm" 
                  required 
                  placeholder="General condition. Leave out serial numbers or hidden details."
                />
              </div>

              <div className="space-y-2">
                <Label>Upload Photos</Label>
                <Input 
                  type="file" 
                  multiple 
                  accept="image/*" 
                  onChange={(e) => setFiles(e.target.files)} 
                />
              </div>
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}
            
            <div className="pt-4 border-t">
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? 'Submitting...' : 'Submit Found Report'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
