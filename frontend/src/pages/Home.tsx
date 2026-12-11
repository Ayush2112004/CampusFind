import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Search, ShieldCheck, Zap, PackageSearch } from 'lucide-react';

export const Home = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center space-y-12">
      <div className="space-y-6 max-w-3xl">
        <h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl">
          Find what you lost. <br />
          <span className="text-primary text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">Powered by AI.</span>
        </h1>
        <p className="text-xl text-muted-foreground mx-auto max-w-2xl">
          The smart, secure, and automated lost and found system for our college campus. 
          Report lost items, verify ownership, and recover your belongings with AI image matching.
        </p>
        <div className="flex justify-center gap-4 pt-4">
          <Link to="/report/lost">
            <Button size="lg" className="h-12 px-8 text-base shadow-lg hover:shadow-primary/25 transition-all">
              I Lost Something
            </Button>
          </Link>
          <Link to="/report/found">
            <Button variant="outline" size="lg" className="h-12 px-8 text-base">
              I Found Something
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8 pt-16 max-w-5xl w-full text-left">
        <div className="bg-card p-6 rounded-xl border shadow-sm">
          <Zap className="h-10 w-10 text-primary mb-4" />
          <h3 className="text-xl font-semibold mb-2">AI Image Matching</h3>
          <p className="text-muted-foreground">Our intelligent system analyzes photos to find exact matches between lost and found reports instantly.</p>
        </div>
        <div className="bg-card p-6 rounded-xl border shadow-sm">
          <ShieldCheck className="h-10 w-10 text-primary mb-4" />
          <h3 className="text-xl font-semibold mb-2">Secure Verification</h3>
          <p className="text-muted-foreground">Multi-step ownership verification using OCR for invoices, receipts, and hidden serial numbers.</p>
        </div>
        <div className="bg-card p-6 rounded-xl border shadow-sm">
          <PackageSearch className="h-10 w-10 text-primary mb-4" />
          <h3 className="text-xl font-semibold mb-2">Admin Overseen</h3>
          <p className="text-muted-foreground">Every claim is reviewed by college administration before physical handover to prevent fraud.</p>
        </div>
      </div>
    </div>
  );
};
