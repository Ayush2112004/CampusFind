import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { api } from '@/services/api';
import { ShieldCheck, UserCheck, AlertTriangle } from 'lucide-react';

export const AdminDashboard = () => {
  const [claims, setClaims] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [handoverModalOpen, setHandoverModalOpen] = useState(false);
  const [handoverOtp, setHandoverOtp] = useState<string | null>(null);
  const [selectedClaimTitle, setSelectedClaimTitle] = useState("");

  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [claimToReject, setClaimToReject] = useState<any>(null);

  const [alertModalOpen, setAlertModalOpen] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");

  const [processModalOpen, setProcessModalOpen] = useState(false);
  const [processOtp, setProcessOtp] = useState("");
  const [selectedHandoverId, setSelectedHandoverId] = useState("");

  const fetchClaims = async () => {
    try {
      const res = await api.get('/admin/claims');
      setClaims(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClaims();
  }, []);

  const handleApprove = async (claim: any) => {
    try {
      const res = await api.patch(`/admin/claims/${claim.id}/approve`);
      setHandoverOtp(res.data.data.otp);
      setSelectedClaimTitle(claim.item.title);
      setHandoverModalOpen(true);
      fetchClaims();
    } catch (err) {
      console.error(err);
      showAlert('Failed to approve claim');
    }
  };

  const promptReject = (claim: any) => {
    setClaimToReject(claim);
    setRejectModalOpen(true);
  };

  const confirmReject = async () => {
    if (!claimToReject) return;
    try {
      await api.patch(`/admin/claims/${claimToReject.id}/reject`);
      setRejectModalOpen(false);
      setClaimToReject(null);
      fetchClaims();
    } catch (err) {
      console.error(err);
      showAlert('Failed to reject claim');
    }
  };

  const showAlert = (message: string) => {
    setAlertMessage(message);
    setAlertModalOpen(true);
  };

  const openProcessModal = (claim: any) => {
    setSelectedClaimTitle(claim.item.title);
    // Find the latest handover ID for this item
    if (claim.item.handovers && claim.item.handovers.length > 0) {
      setSelectedHandoverId(claim.item.handovers[claim.item.handovers.length - 1].id);
    }
    setProcessOtp("");
    setProcessModalOpen(true);
  };

  const handleConfirmHandover = async () => {
    if (!selectedHandoverId) return showAlert("Error: Handover ID missing");
    if (!processOtp) return showAlert("Please enter the OTP");

    try {
      await api.post(`/admin/handover/${selectedHandoverId}/confirm`, { otp: processOtp });
      setProcessModalOpen(false);
      fetchClaims();
    } catch (err: any) {
      console.error(err);
      showAlert(err.response?.data?.message || 'Invalid OTP');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <ShieldCheck className="h-8 w-8 text-primary" />
        <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Claims</CardTitle>
            <AlertTriangle className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {claims.filter(c => c.status === 'UNDER_VERIFICATION' || c.status === 'PENDING').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved Claims</CardTitle>
            <UserCheck className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {claims.filter(c => c.status === 'APPROVED').length}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Claim Review Queue</CardTitle>
          <CardDescription>Review verification documents and approve claims.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p>Loading...</p>
          ) : (
            <div className="space-y-4">
              {claims.map((claim) => (
                <div key={claim.id} className="flex flex-col md:flex-row items-start md:items-center justify-between border p-4 rounded-lg">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-lg">{claim.item.title}</p>
                      <Badge variant={
                        claim.status === 'APPROVED' ? 'success' :
                        claim.status === 'REJECTED' ? 'destructive' :
                        claim.status === 'UNDER_VERIFICATION' ? 'warning' : 'default'
                      }>
                        {claim.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">Claimant: {claim.claimant?.fullName} ({claim.claimant?.collegeEmail})</p>
                    {claim.verificationRequest && (
                      <p className="text-sm font-medium text-primary mt-2">
                        Verification Score: {claim.verificationRequest.totalScore}/100
                      </p>
                    )}
                  </div>
                  
                  <div className="mt-4 md:mt-0 flex gap-2">
                    {claim.status !== 'APPROVED' && claim.status !== 'CLOSED' && claim.status !== 'REJECTED' && (
                      <>
                        <Button onClick={() => handleApprove(claim)} variant="default">
                          Approve
                        </Button>
                        <Button onClick={() => promptReject(claim)} variant="destructive">
                          Reject
                        </Button>
                      </>
                    )}
                    {claim.status === 'APPROVED' && (
                      <Button variant="outline" onClick={() => openProcessModal(claim)}>
                        Process Handover
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Handover OTP Modal (Shown after Approval) */}
      {handoverModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-background border border-border rounded-xl shadow-2xl p-8 max-w-md w-full mx-4 animate-in zoom-in-95 duration-200">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="h-16 w-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-2 shadow-inner">
                <ShieldCheck className="h-8 w-8" />
              </div>
              <h2 className="text-2xl font-bold tracking-tight">Claim Approved!</h2>
              <p className="text-muted-foreground">
                You have successfully approved the claim for <strong className="text-foreground">{selectedClaimTitle}</strong>.
              </p>
              
              <div className="bg-muted w-full p-6 rounded-xl mt-4 border border-border shadow-inner">
                <p className="text-xs font-bold mb-2 uppercase tracking-widest text-muted-foreground">Secure Handover OTP</p>
                <p className="text-5xl font-mono font-extrabold tracking-widest text-primary">{handoverOtp}</p>
              </div>
              
              <p className="text-sm text-muted-foreground mt-4 px-2">
                Share this OTP with the student when they arrive to pick up their item. They will need it to confirm the handover.
              </p>
              
              <Button 
                className="w-full mt-6 text-lg h-12" 
                onClick={() => setHandoverModalOpen(false)}
              >
                Got it, Thanks!
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Process Handover Modal (Shown when clicking Process Handover) */}
      {processModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-background border border-border rounded-xl shadow-2xl p-8 max-w-md w-full mx-4 animate-in zoom-in-95 duration-200">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="h-16 w-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-2 shadow-inner">
                <UserCheck className="h-8 w-8" />
              </div>
              <h2 className="text-2xl font-bold tracking-tight">Complete Handover</h2>
              <p className="text-muted-foreground">
                Verify the student's OTP to hand over the <strong className="text-foreground">{selectedClaimTitle}</strong>.
              </p>
              
              <div className="w-full mt-4 space-y-2">
                <label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground text-left block">
                  Enter Handover OTP
                </label>
                <input 
                  type="text" 
                  value={processOtp}
                  onChange={e => setProcessOtp(e.target.value)}
                  placeholder="e.g. 8492"
                  className="w-full p-4 text-center text-2xl font-mono font-bold border rounded-lg bg-muted focus:outline-none focus:ring-2 focus:ring-primary"
                  maxLength={4}
                />
              </div>
              
              <div className="w-full flex gap-3 mt-6">
                <Button 
                  variant="outline"
                  className="w-full h-12" 
                  onClick={() => setProcessModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button 
                  className="w-full h-12 gap-2" 
                  onClick={handleConfirmHandover}
                  disabled={processOtp.length < 4}
                >
                  <ShieldCheck className="w-4 h-4" />
                  Confirm Handover
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Reject Confirmation Modal */}
      {rejectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-background border border-border rounded-xl shadow-2xl p-8 max-w-md w-full mx-4 animate-in zoom-in-95 duration-200">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="h-16 w-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-2 shadow-inner">
                <AlertTriangle className="h-8 w-8" />
              </div>
              <h2 className="text-2xl font-bold tracking-tight">Reject Claim?</h2>
              <p className="text-muted-foreground">
                Are you sure you want to reject the claim for <strong className="text-foreground">{claimToReject?.item.title}</strong>? The item will be made available for others to claim.
              </p>
              
              <div className="w-full flex gap-3 mt-6">
                <Button 
                  variant="outline"
                  className="w-full h-12" 
                  onClick={() => { setRejectModalOpen(false); setClaimToReject(null); }}
                >
                  Cancel
                </Button>
                <Button 
                  variant="destructive"
                  className="w-full h-12 gap-2" 
                  onClick={confirmReject}
                >
                  Yes, Reject Claim
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Generic Alert/Error Modal */}
      {alertModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-background border border-border rounded-xl shadow-2xl p-8 max-w-md w-full mx-4 animate-in zoom-in-95 duration-200">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="h-16 w-16 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mb-2 shadow-inner">
                <AlertTriangle className="h-8 w-8" />
              </div>
              <h2 className="text-2xl font-bold tracking-tight">Attention</h2>
              <p className="text-muted-foreground">
                {alertMessage}
              </p>
              
              <Button 
                className="w-full mt-6 text-lg h-12" 
                onClick={() => setAlertModalOpen(false)}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
