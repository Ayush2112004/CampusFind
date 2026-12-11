import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { api } from '@/services/api';
import { UploadCloud, CheckCircle, BrainCircuit } from 'lucide-react';

export const ClaimVerification = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [serialNumber, setSerialNumber] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const submitDocument = async () => {
    if (!file) return alert('Please select a file');
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('document', file);
      formData.append('documentType', 'INVOICE');
      
      // Upload document
      await api.post(`/verification/${id}/documents`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setStep(2);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to upload document');
    } finally {
      setLoading(false);
    }
  };

  const runAIVerification = async () => {
    setLoading(true);
    try {
      // Trigger AI verification and submit final proof
      await api.post(`/verification/${id}/verify`, { serialNumber });
      setStep(3);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to verify');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Verify Ownership</h1>
          <p className="text-muted-foreground">Provide proof to claim your item.</p>
        </div>
        <Button variant="outline" onClick={() => navigate('/dashboard')}>Cancel</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>AI Verification Process</CardTitle>
          <CardDescription>
            Our AI will automatically scan your documents to verify ownership against the hidden details of the found item.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          
          {/* Step 1: Upload Document */}
          <div className={`p-4 border rounded-lg ${step === 1 ? 'border-primary bg-primary/5' : 'opacity-50'}`}>
            <h3 className="font-semibold flex items-center gap-2 mb-4">
              <span className="bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center text-sm">1</span> 
              Upload Purchase Receipt / Invoice
            </h3>
            
            {step === 1 ? (
              <div className="space-y-4">
                <div className="border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center text-muted-foreground">
                  <UploadCloud className="w-10 h-10 mb-2" />
                  <input type="file" id="doc" className="hidden" onChange={handleFileChange} />
                  <label htmlFor="doc" className="cursor-pointer font-medium text-primary hover:underline">
                    {file ? file.name : "Click to select a document (Image or PDF)"}
                  </label>
                </div>
                <Button onClick={submitDocument} disabled={!file || loading} className="w-full">
                  {loading ? "Uploading..." : "Upload & Continue"}
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-success">
                <CheckCircle className="w-5 h-5 text-green-500" /> Document uploaded successfully.
              </div>
            )}
          </div>

          {/* Step 2: Extra Details & AI Run */}
          <div className={`p-4 border rounded-lg ${step === 2 ? 'border-primary bg-primary/5' : 'opacity-50'}`}>
            <h3 className="font-semibold flex items-center gap-2 mb-4">
              <span className="bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center text-sm">2</span> 
              Run AI Verification
            </h3>
            
            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Serial Number / IMEI (Optional)</label>
                  <input 
                    type="text" 
                    value={serialNumber} 
                    onChange={e => setSerialNumber(e.target.value)}
                    placeholder="Enter serial number if applicable..."
                    className="w-full p-2 border rounded-md bg-background"
                  />
                </div>
                <Button onClick={runAIVerification} disabled={loading} className="w-full gap-2">
                  <BrainCircuit className="w-4 h-4" />
                  {loading ? "AI is scanning..." : "Run AI Verification Match"}
                </Button>
              </div>
            )}
            
            {step > 2 && (
              <div className="flex items-center gap-2 text-success">
                <CheckCircle className="w-5 h-5 text-green-500" /> AI Verification Complete.
              </div>
            )}
          </div>

          {/* Step 3: Complete */}
          {step === 3 && (
            <div className="p-6 bg-green-50 text-green-800 rounded-lg border border-green-200 text-center space-y-4">
              <CheckCircle className="w-12 h-12 text-green-500 mx-auto" />
              <h3 className="text-xl font-bold">Verification Submitted!</h3>
              <p>Your documents have been analyzed and submitted to the admin for final approval.</p>
              <Button onClick={() => navigate('/dashboard')} variant="default" className="mt-4">
                Return to Dashboard
              </Button>
            </div>
          )}
          
        </CardContent>
      </Card>
    </div>
  );
};
