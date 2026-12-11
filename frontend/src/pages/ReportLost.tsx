import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { api } from '@/services/api';

const CATEGORIES = ["Phone", "Laptop", "Watch", "Wallet", "Bag", "Earbuds", "ID Card", "Keys", "Other"];

export const ReportLost = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    category: 'Phone',
    title: '',
    description: '',
    brand: '',
    model: '',
    color: '',
    location: '',
    dateLostFound: '',
    imei: '',
    serialNumber: '',
  });

  const [files, setFiles] = useState<FileList | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNext = () => setStep(s => s + 1);
  const handleBack = () => setStep(s => s - 1);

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

      const res = await api.post('/items/lost', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      navigate(`/items`); // redirect to items or matches page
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
          <CardTitle>Report Lost Item</CardTitle>
          <CardDescription>Step {step} of 3 - Provide details about what you lost.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={step === 3 ? handleSubmit : (e) => { e.preventDefault(); handleNext(); }} className="space-y-6">
            
            {step === 1 && (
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
                  <Label>Title / Short Name</Label>
                  <Input name="title" value={formData.title} onChange={handleChange} required placeholder="e.g. Black iPhone 13" />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <textarea 
                    name="description" 
                    value={formData.description} 
                    onChange={handleChange} 
                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm" 
                    required 
                    placeholder="Describe distinguishing features, scratches, stickers..."
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Last Known Location</Label>
                  <Input name="location" value={formData.location} onChange={handleChange} required placeholder="e.g. Main Library, 2nd floor" />
                </div>
                <div className="space-y-2">
                  <Label>Date Lost</Label>
                  <Input name="dateLostFound" type="date" value={formData.dateLostFound} onChange={handleChange} required />
                </div>
                
                {/* Dynamic Fields based on category */}
                {(formData.category === 'Phone' || formData.category === 'Laptop' || formData.category === 'Watch') && (
                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div className="space-y-2">
                      <Label>Brand</Label>
                      <Input name="brand" value={formData.brand} onChange={handleChange} placeholder="e.g. Apple, Samsung" />
                    </div>
                    <div className="space-y-2">
                      <Label>Model</Label>
                      <Input name="model" value={formData.model} onChange={handleChange} placeholder="e.g. Series 8, iPhone 14" />
                    </div>
                    <div className="space-y-2">
                      <Label>Color</Label>
                      <Input name="color" value={formData.color} onChange={handleChange} placeholder="e.g. Midnight Black" />
                    </div>
                  </div>
                )}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Upload Photos</Label>
                  <Input 
                    type="file" 
                    multiple 
                    accept="image/*" 
                    onChange={(e) => setFiles(e.target.files)} 
                  />
                  <p className="text-xs text-muted-foreground">Upload any photos you have of the item, or similar reference photos.</p>
                </div>

                <div className="pt-4 border-t space-y-4">
                  <h4 className="font-medium text-sm text-primary">Hidden Verification Details</h4>
                  <p className="text-xs text-muted-foreground mb-4">Provide these so we can verify ownership against found items. This information will NEVER be shown publicly.</p>
                  
                  {formData.category === 'Phone' && (
                    <div className="space-y-2">
                      <Label>IMEI Number</Label>
                      <Input name="imei" value={formData.imei} onChange={handleChange} placeholder="15-digit IMEI" />
                    </div>
                  )}
                  
                  {(formData.category === 'Laptop' || formData.category === 'Watch') && (
                    <div className="space-y-2">
                      <Label>Serial Number</Label>
                      <Input name="serialNumber" value={formData.serialNumber} onChange={handleChange} placeholder="Device serial number" />
                    </div>
                  )}
                </div>
              </div>
            )}

            {error && <p className="text-sm text-destructive">{error}</p>}

            <div className="flex justify-between pt-4">
              {step > 1 ? (
                <Button type="button" variant="outline" onClick={handleBack}>Back</Button>
              ) : <div></div>}
              
              <Button type="submit" disabled={isLoading}>
                {step === 3 ? (isLoading ? 'Submitting...' : 'Submit Report') : 'Next Step'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
