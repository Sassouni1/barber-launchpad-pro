import { useState, useRef, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  UserPlus,
  Ticket,
  Mail,
  Users,
  GraduationCap,
  BookOpen,
  TrendingUp,
  ChevronRight,
  Search,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ListTodo,
  Shield,
  ShieldOff,
  FileSignature,
  Download,
  FileText,
  Eye,
  Package,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAdminMembers, useAdminMemberDetail, useAdminStats, MemberStats, CourseQuizGroup } from '@/hooks/useAdminMembers';
import { useToggleAdminRole } from '@/hooks/useAdminRoles';
import { format, formatDistanceToNow } from 'date-fns';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { isQuizPassed } from '@/lib/quizPass';
import { personalizedHollieStylistHtml } from '@/lib/hollieStylistTemplate';
import type { GuidedWebsiteAnswers } from '@/lib/guidedWebsite';
import hollieStylistSource from '@/templates/hollie/index.html?raw';

function StatCard({ title, value, icon: Icon, subtitle }: { 
  title: string; 
  value: string | number; 
  icon: React.ElementType;
  subtitle?: string;
}) {
  return (
    <div className="glass-card p-6 rounded-xl">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-muted-foreground text-sm">{title}</p>
          <p className="text-3xl font-bold mt-1">{value}</p>
          {subtitle && <p className="text-muted-foreground text-xs mt-1">{subtitle}</p>}
        </div>
        <div className="p-3 rounded-lg bg-primary/10">
          <Icon className="w-5 h-5 text-primary" />
        </div>
      </div>
    </div>
  );
}

function QuizBadge({ average }: { average: number }) {
  const cappedAverage = Math.min(average, 100); // Cap at 100% to handle legacy data
  if (cappedAverage >= 80) {
    return <Badge className="bg-green-500/20 text-green-400 border-green-500/30">{cappedAverage}%</Badge>;
  } else if (cappedAverage >= 60) {
    return <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">{cappedAverage}%</Badge>;
  } else if (cappedAverage > 0) {
    return <Badge className="bg-red-500/20 text-red-400 border-red-500/30">{cappedAverage}%</Badge>;
  }
  return <Badge variant="secondary">No attempts</Badge>;
}

function BehindBadge({ behind }: { behind: number }) {
  if (behind === 0) {
    return <Badge className="bg-green-500/20 text-green-400 border-green-500/30">On Track</Badge>;
  }
  return (
    <Badge className="bg-red-500/20 text-red-400 border-red-500/30">
      <AlertTriangle className="w-3 h-3 mr-1" />
      {behind} behind
    </Badge>
  );
}

function formatWatchTime(seconds: number) {
  const total = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(total / 60);
  const remaining = total % 60;
  return `${minutes}:${remaining.toString().padStart(2, '0')}`;
}

function MemberDetailPanel({ member, onClose, refetch }: { member: MemberStats; onClose: () => void; refetch: () => void }) {
  const [expandedLists, setExpandedLists] = useState<Set<string>>(new Set());
  const { data: detail, isLoading, isError, refetch: retryDetails } = useAdminMemberDetail(member.id);
  const toggleAdminRole = useToggleAdminRole();
  const [updatingSkip, setUpdatingSkip] = useState(false);
  const [creatingOrder, setCreatingOrder] = useState(false);
  const [publishingHollie, setPublishingHollie] = useState(false);
  const [showAgreement, setShowAgreement] = useState(false);
  const [agreementData, setAgreementData] = useState<{ signedAt: string | null; signatureData: string | null } | null>(null);
  const [loadingAgreement, setLoadingAgreement] = useState(false);
  const agreementRef = useRef<HTMLDivElement>(null);

  const handleToggleAdmin = () => {
    toggleAdminRole.mutate({ userId: member.id, makeAdmin: !member.isAdmin });
  };

  const handleToggleSkipAgreement = async () => {
    setUpdatingSkip(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ skip_agreement: !member.skipAgreement })
        .eq('id', member.id);
      
      if (!error) {
        await refetch();
      }
    } finally {
      setUpdatingSkip(false);
    }
  };

  const handleViewAgreement = async () => {
    setLoadingAgreement(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('agreement_signed_at, signature_data')
        .eq('id', member.id)
        .single();

      if (!error && data) {
        setAgreementData({
          signedAt: data.agreement_signed_at,
          signatureData: data.signature_data,
        });
        setShowAgreement(true);
      }
    } finally {
      setLoadingAgreement(false);
    }
  };

  const handleDownloadAgreement = () => {
    if (!agreementRef.current) return;
    
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Agreement - ${member.full_name || member.email}</title>
          <style>
            body { font-family: Georgia, serif; max-width: 800px; margin: 40px auto; padding: 20px; color: #333; }
            h1 { text-align: center; margin-bottom: 30px; }
            h2 { margin-top: 24px; margin-bottom: 12px; }
            p { line-height: 1.6; margin-bottom: 12px; }
            ul { margin-left: 20px; }
            li { margin-bottom: 8px; }
            .signature-section { margin-top: 40px; border-top: 1px solid #ccc; padding-top: 20px; }
            .signature-img { max-width: 300px; border: 1px solid #ddd; padding: 10px; background: #fafafa; }
            .meta { color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          ${agreementRef.current.innerHTML}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Avatar className="w-16 h-16">
          <AvatarImage src={member.avatar_url || ''} />
          <AvatarFallback className="text-xl">
            {member.full_name?.charAt(0) || member.email?.charAt(0) || '?'}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-xl font-semibold break-words">{member.full_name || 'No Name'}</h3>
            {member.isAdmin && <Badge className="bg-primary/20 text-primary border-primary/30">Admin</Badge>}
          </div>
          <p className="text-muted-foreground break-all">{member.email}</p>
          <p className="text-xs text-muted-foreground mt-1">
            Joined {format(new Date(member.created_at), 'MMM d, yyyy')}
          </p>
        </div>
      </div>

      {/* Admin Toggle */}
      <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/30 border border-border/50">
        <div className="flex items-center gap-3">
          {member.isAdmin ? <Shield className="w-5 h-5 text-primary" /> : <ShieldOff className="w-5 h-5 text-muted-foreground" />}
          <div>
            <p className="font-medium">Admin Access</p>
            <p className="text-sm text-muted-foreground">Allow access to admin panel</p>
          </div>
        </div>
        <Switch 
          checked={member.isAdmin} 
          onCheckedChange={handleToggleAdmin}
          disabled={toggleAdminRole.isPending}
        />
      </div>

      {/* Skip Agreement Toggle */}
      <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/30 border border-border/50">
        <div className="flex items-center gap-3">
          <FileSignature className={`w-5 h-5 ${member.skipAgreement ? 'text-primary' : 'text-muted-foreground'}`} />
          <div>
            <p className="font-medium">Skip Agreement</p>
            <p className="text-sm text-muted-foreground">Bypass the agreement signing requirement</p>
          </div>
        </div>
        <Switch 
          checked={member.skipAgreement} 
          onCheckedChange={handleToggleSkipAgreement}
          disabled={updatingSkip}
        />
      </div>

      {/* View Agreement Button */}
      <Button 
        variant="outline" 
        className="w-full" 
        onClick={handleViewAgreement}
        disabled={loadingAgreement}
      >
        <FileText className="w-4 h-4 mr-2" />
        {loadingAgreement ? 'Loading...' : 'View Signed Agreement'}
      </Button>

      {/* Agreement Dialog */}
      <Dialog open={showAgreement} onOpenChange={setShowAgreement}>
        <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
          <DialogHeader className="flex-shrink-0">
            <DialogTitle className="font-display text-2xl flex items-center justify-between">
              <span>Signed Agreement</span>
              <Button variant="outline" size="sm" onClick={handleDownloadAgreement}>
                <Download className="w-4 h-4 mr-2" />
                Print / Download
              </Button>
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto pr-4" style={{ maxHeight: 'calc(90vh - 120px)' }}>
            <div ref={agreementRef} className="space-y-6 text-sm pb-6">
              {(() => {
                // Special case for Rosario - completely different agreement
                const isRosario = member.id === '76bc69e3-1ace-452b-b20e-e6cb707c0341';
                
                if (isRosario) {
                  return (
                    <>
                      <h1 style={{ textAlign: 'center', fontSize: '1.5rem', fontWeight: 'bold' }}>
                        TRAINING SERVICES AGREEMENT
                      </h1>
                      <p className="text-muted-foreground italic">
                        This Agreement ("Agreement") is entered into as of January 20, 2026, by and between Invasion Digital Media ("Service Provider") and Rosario Gamez ("Client").
                      </p>

                      <h2 style={{ fontWeight: 'bold', marginTop: '16px' }}>1. TRAINING PROVIDED</h2>
                      <p>The Service Provider agrees to provide the Client with digital training content related to hair system installation and business education (the "Training").</p>
                      <p style={{ marginTop: '8px' }}>The Training consists of:</p>
                      <ul style={{ marginLeft: '20px', listStyleType: 'disc' }}>
                        <li>Pre-recorded educational videos</li>
                        <li>Digital instructional materials</li>
                        <li>Structured training modules</li>
                      </ul>
                      <p style={{ marginTop: '8px' }}>All Training is educational only and delivered digitally.</p>
                      <p>No live services, coaching, results, outcomes, or ongoing support are guaranteed.</p>

                      <h2 style={{ fontWeight: 'bold', marginTop: '16px' }}>2. DELIVERY & FULFILLMENT</h2>
                      <p>The Client acknowledges and agrees that:</p>
                      <ul style={{ marginLeft: '20px', listStyleType: 'disc' }}>
                        <li>Fulfillment occurs immediately upon being granted access to the Training content.</li>
                        <li>Access to the Training constitutes full and complete delivery of the product.</li>
                        <li>The Training is considered delivered whether or not the Client views, completes, or uses the content.</li>
                        <li>Lack of participation, failure to complete modules, or dissatisfaction with the Training does not constitute non-delivery.</li>
                      </ul>

                      <h2 style={{ fontWeight: 'bold', marginTop: '16px' }}>3. PAYMENT TERMS</h2>
                      <p>The Client agrees to pay the total Training fee selected at enrollment, which may include:</p>
                      <ul style={{ marginLeft: '20px', listStyleType: 'disc' }}>
                        <li>A one-time payment, or</li>
                        <li>A multi-payment installment plan</li>
                      </ul>
                      <p style={{ marginTop: '8px' }}>By enrolling, the Client authorizes all charges according to the selected payment schedule.</p>
                      <p>All payments are made in exchange for access to digital training, not performance, results, or outcomes.</p>

                      <h2 style={{ fontWeight: 'bold', marginTop: '16px' }}>4. REFUND POLICY</h2>
                      <p>Due to the digital nature of the Training:</p>
                      <ul style={{ marginLeft: '20px', listStyleType: 'disc' }}>
                        <li>All sales are final once access to the Training is granted</li>
                        <li>No refunds will be issued after access is provided, regardless of usage, satisfaction, or results</li>
                        <li>A refund may only be considered if Training access was never provided.</li>
                      </ul>

                      <h2 style={{ fontWeight: 'bold', marginTop: '16px' }}>5. ACCESS RESTRICTIONS</h2>
                      <p>The Client agrees that:</p>
                      <ul style={{ marginLeft: '20px', listStyleType: 'disc' }}>
                        <li>Training access is personal and non-transferable</li>
                        <li>Sharing login credentials or Training materials is prohibited</li>
                        <li>Violation may result in immediate termination of access without refund.</li>
                      </ul>

                      <h2 style={{ fontWeight: 'bold', marginTop: '16px' }}>6. INTELLECTUAL PROPERTY</h2>
                      <p>All Training materials, videos, documents, and instructional methods are the exclusive intellectual property of the Service Provider.</p>
                      <p>Unauthorized reproduction, distribution, resale, or sharing is strictly prohibited.</p>

                      <h2 style={{ fontWeight: 'bold', marginTop: '16px' }}>7. CHARGEBACKS & PAYMENT DISPUTES</h2>
                      <p>The Client acknowledges that:</p>
                      <ul style={{ marginLeft: '20px', listStyleType: 'disc' }}>
                        <li>Initiating a chargeback or payment dispute after receiving Training access constitutes a breach of this Agreement</li>
                        <li>The Service Provider may submit this Agreement, access records, and delivery logs as evidence in any dispute</li>
                        <li>Chargeback fees incurred due to a dispute may be recoverable where legally permitted</li>
                      </ul>

                      <h2 style={{ fontWeight: 'bold', marginTop: '16px' }}>8. LIMITATION OF LIABILITY</h2>
                      <p>The Training is provided for educational purposes only.</p>
                      <p>The Service Provider makes no guarantees regarding income, skill mastery, business success, or results.</p>
                      <p>The Service Provider shall not be liable for indirect, incidental, or consequential damages.</p>

                      <h2 style={{ fontWeight: 'bold', marginTop: '16px' }}>9. ELECTRONIC ACCEPTANCE</h2>
                      <p>By accepting electronically, the Client confirms that they:</p>
                      <ul style={{ marginLeft: '20px', listStyleType: 'disc' }}>
                        <li>Have read and understood this Agreement</li>
                        <li>Agree to all terms</li>
                        <li>Consent to electronic signature under the E-SIGN Act (15 U.S.C. § 7001 et seq.)</li>
                      </ul>

                      <div className="signature-section" style={{ marginTop: '32px', borderTop: '1px solid #ccc', paddingTop: '20px' }}>
                        <h2 style={{ fontWeight: 'bold' }}>CLIENT ACCEPTANCE</h2>
                        {agreementData?.signedAt ? (
                          <div>
                            {agreementData.signatureData && agreementData.signatureData.startsWith('data:image') ? (
                              <img 
                                src={agreementData.signatureData} 
                                alt="Client Signature" 
                                className="signature-img"
                                style={{ maxWidth: '300px', border: '1px solid #ddd', padding: '10px', background: '#fafafa' }}
                              />
                            ) : (
                              <div style={{ marginTop: '8px' }}>
                                <p style={{ fontSize: '14px', marginBottom: '12px', fontStyle: 'italic' }}>
                                  By accepting electronically, the undersigned agrees to be bound by all terms and conditions set forth in this agreement.
                                </p>
                                <p style={{ fontSize: '16px', marginBottom: '4px' }}>
                                  <strong>Name:</strong> Rosario Gamez
                                </p>
                                <p style={{ fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                                  <span style={{ fontSize: '16px' }}>☑</span> <em>I have read, understand, and agree to the terms of this agreement.</em>
                                </p>
                                <p style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>
                                  Electronic acceptance pursuant to the Electronic Signatures in Global and National Commerce Act (E-SIGN Act), 15 U.S.C. § 7001 et seq.
                                </p>
                              </div>
                            )}
                            <p className="meta" style={{ marginTop: '8px', color: '#666' }}>
                              Date: January 20, 2026
                            </p>
                          </div>
                        ) : (
                          <p className="text-muted-foreground italic">No acceptance on file</p>
                        )}
                      </div>
                    </>
                  );
                }
                
                // Standard agreement for all other members
                const companyName = 'Sassouni Digital Media, also known as "Barber Launch"';
                
                return (
                  <>
                    <h1 style={{ textAlign: 'center', fontSize: '1.5rem', fontWeight: 'bold' }}>
                      SERVICE AGREEMENT
                    </h1>
                    <p className="text-muted-foreground italic">
                      This Agreement ("Agreement") is entered into as of {agreementData?.signedAt ? format(new Date(agreementData.signedAt), 'MMMM d, yyyy') : 'N/A'}, by and between {companyName} (the "Service Provider"), and {member.full_name || member.email || 'Client'} (the "Client").
                    </p>

                    <h2 style={{ fontWeight: 'bold', marginTop: '16px' }}>1. SERVICES</h2>
                    <p>The Service Provider agrees to provide the Client with access to educational and support services related to hair system installation and client management (the "Services").</p>

                    <h2 style={{ fontWeight: 'bold', marginTop: '16px' }}>2. PAYMENT TERMS</h2>
                    <p>The Client agrees to pay the agreed-upon fees for the Services as specified in the payment plan selected at the time of enrollment.</p>

                    <h2 style={{ fontWeight: 'bold', marginTop: '16px' }}>3. REFUND POLICY</h2>
                    <p><strong>No Refunds:</strong> All payments made for the Services are non-refundable. Once payment is made, the Client is not entitled to any refund, regardless of circumstances.</p>

                    <h2 style={{ fontWeight: 'bold', marginTop: '16px' }}>4. CLIENT RESPONSIBILITIES</h2>
                    <ul style={{ marginLeft: '20px', listStyleType: 'disc' }}>
                      <li>Complete all required training modules and coursework</li>
                      <li>Attend scheduled sessions and meetings</li>
                      <li>Maintain professional conduct at all times</li>
                      <li>Not share access credentials or course materials with third parties</li>
                    </ul>

                    <h2 style={{ fontWeight: 'bold', marginTop: '16px' }}>5. INTELLECTUAL PROPERTY</h2>
                    <p>All materials provided are the intellectual property of the Service Provider. Unauthorized reproduction, distribution, or sharing is prohibited.</p>

                    <h2 style={{ fontWeight: 'bold', marginTop: '16px' }}>6. LIMITATION OF LIABILITY</h2>
                    <p>The Service Provider shall not be liable for any indirect, incidental, or consequential damages arising from the use of Services.</p>

                    <div className="signature-section" style={{ marginTop: '32px', borderTop: '1px solid #ccc', paddingTop: '20px' }}>
                      <h2 style={{ fontWeight: 'bold' }}>CLIENT ACCEPTANCE</h2>
                      {agreementData?.signedAt ? (
                        <div>
                          {agreementData.signatureData && agreementData.signatureData.startsWith('data:image') ? (
                            <img 
                              src={agreementData.signatureData} 
                              alt="Client Signature" 
                              className="signature-img"
                              style={{ maxWidth: '300px', border: '1px solid #ddd', padding: '10px', background: '#fafafa' }}
                            />
                          ) : (
                            <div style={{ marginTop: '8px' }}>
                              <p style={{ fontSize: '14px', marginBottom: '12px', fontStyle: 'italic' }}>
                                By accepting electronically, the undersigned agrees to be bound by all terms and conditions set forth in this agreement.
                              </p>
                              <p style={{ fontSize: '16px', marginBottom: '4px' }}>
                                <strong>Name:</strong> {member.full_name || member.email}
                              </p>
                              <p style={{ fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                                <span style={{ fontSize: '16px' }}>☑</span> <em>I have read, understand, and agree to the terms of this agreement.</em>
                              </p>
                              <p style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>
                                Electronic acceptance pursuant to the Electronic Signatures in Global and National Commerce Act (E-SIGN Act), 15 U.S.C. § 7001 et seq.
                              </p>
                            </div>
                          )}
                          <p className="meta" style={{ marginTop: '8px', color: '#666' }}>
                            Date: {format(new Date(agreementData.signedAt), 'MMMM d, yyyy \'at\' h:mm a')}
                          </p>
                        </div>
                      ) : (
                        <p className="text-muted-foreground italic">No acceptance on file</p>
                      )}
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <div className="grid grid-cols-3 gap-3">
        <div className="p-4 rounded-lg bg-secondary/30">
          <p className="text-sm text-muted-foreground">Quiz Avg</p>
          <p className="text-2xl font-bold">{member.quizAverage}%</p>
        </div>
        <div className="p-4 rounded-lg bg-secondary/30">
          <p className="text-sm text-muted-foreground">Modules</p>
          <p className="text-2xl font-bold">{member.lessonsCompleted}/{member.totalLessons}</p>
        </div>
        <div className="p-4 rounded-lg bg-secondary/30">
          <p className="text-sm text-muted-foreground">Tasks</p>
          <p className="text-2xl font-bold">{member.dynamicTodosCompleted}/{member.dynamicTodosTotal}</p>
        </div>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground text-center py-4">Loading details...</p>
      ) : isError ? (
        <div className="space-y-3 text-center py-4" role="alert">
          <p className="text-destructive">Member details could not be loaded.</p>
          <Button variant="outline" onClick={() => retryDetails()}>Retry</Button>
        </div>
      ) : (
        <>
          {/* Dynamic Todo Status */}
          <div>
            <h4 className="font-semibold mb-3 flex items-center gap-2">
              <ListTodo className="w-4 h-4" /> Task List Progress
            </h4>
            {detail?.dynamicTodoStatus && detail.dynamicTodoStatus.length > 0 ? (
              <div className="space-y-2">
                {detail.dynamicTodoStatus.map((status, idx) => (
                  <div key={status.listId}>
                    <div 
                      className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors ${
                        status.isBehind ? 'bg-red-500/10 border border-red-500/30' : 'bg-secondary/20 hover:bg-secondary/40'
                      }`}
                      onClick={() => {
                        setExpandedLists(prev => {
                          const next = new Set(prev);
                          next.has(status.listId) ? next.delete(status.listId) : next.add(status.listId);
                          return next;
                        });
                      }}
                    >
                      <div className="flex items-center gap-3">
                        {status.isComplete ? (
                          <CheckCircle2 className="w-4 h-4 text-green-400" />
                        ) : status.isBehind ? (
                          <AlertTriangle className="w-4 h-4 text-red-400" />
                        ) : (
                          <Clock className="w-4 h-4 text-muted-foreground" />
                        )}
                        <div>
                          <p className="font-medium text-sm">List {idx + 1}: {status.listTitle}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Progress 
                              value={status.totalItems > 0 ? (status.completedItems / status.totalItems) * 100 : 0} 
                              className="w-20 h-1.5"
                            />
                            {status.dueDays && (
                              <span className="text-xs text-muted-foreground">
                                Due {status.dueDays}d
                                {status.isBehind && <span className="text-red-400 ml-1">({status.daysOverdue}d overdue)</span>}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={status.isComplete ? 'default' : 'secondary'}>
                          {status.completedItems}/{status.totalItems}
                        </Badge>
                        <ChevronRight className={`w-4 h-4 text-muted-foreground transition-transform ${expandedLists.has(status.listId) ? 'rotate-90' : ''}`} />
                      </div>
                    </div>
                    {expandedLists.has(status.listId) && status.items && (
                      <div className="ml-4 mt-1 space-y-0.5 border-l-2 border-border pl-3 py-1">
                        {status.items.map(item => (
                          <div key={item.itemId} className="flex items-center justify-between py-1.5">
                            <div className="flex items-center gap-2">
                              {item.completed ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-green-400 shrink-0" />
                              ) : (
                                <div className="w-3.5 h-3.5 rounded-full border border-muted-foreground/40 shrink-0" />
                              )}
                              <span className={`text-xs ${item.completed ? 'text-muted-foreground line-through' : 'text-foreground'}`}>
                                {item.itemTitle}
                              </span>
                            </div>
                            {item.completed && item.completedAt && (
                              <span className="text-[10px] text-muted-foreground shrink-0 ml-2">
                                {format(new Date(item.completedAt), 'MMM d')}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No task lists configured</p>
            )}
          </div>

          <section aria-label="Member quiz history" className="space-y-4">
            <div>
              <h4 className="font-semibold flex flex-wrap items-center gap-2">
                <GraduationCap className="w-4 h-4" /> All Quizzes
                <Badge variant="outline">
                  {detail?.quizStatus.filter(q => q.passed).length || 0}/{detail?.quizStatus.length || 0} passed
                </Badge>
              </h4>
              <p className="mt-2 text-sm font-medium break-words">{member.full_name || 'No Name'}</p>
              <p className="text-xs text-muted-foreground break-all">{member.email}</p>
              <p className="mt-1 text-xs text-muted-foreground">{detail?.quizAttempts.length || 0} total attempts · Dates in {Intl.DateTimeFormat().resolvedOptions().timeZone}</p>
            </div>
            {detail?.quizByCoure.length ? detail.quizByCoure.map(course => (
              <div key={course.course_id} className="space-y-2">
                <h5 className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2 text-sm font-semibold">
                  <span>{course.course_title}</span>
                  <span className="text-xs text-muted-foreground">{course.passedCount}/{course.totalCount} passed</span>
                </h5>
                {course.modules.map(quiz => (
                  <div key={quiz.module_id} className="rounded-lg border border-border p-3 space-y-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="text-sm font-medium min-w-0 flex-1 break-words">{quiz.module_title}</p>
                      <Badge variant={quiz.passed ? 'success' : quiz.attempted ? 'destructive' : 'secondary'} className="shrink-0">
                        {quiz.passed ? 'Passed' : quiz.attempted ? 'Not passed' : 'Not taken'}
                      </Badge>
                    </div>
                    {quiz.attempts.map((attempt, index) => (
                      <div key={attempt.id} className="border-t border-border pt-2 text-xs space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-muted-foreground">Attempt {quiz.attemptCount - index}{attempt.lesson_title ? ` · ${attempt.lesson_title}` : ''}</span>
                          <span className={isQuizPassed(attempt.score, attempt.total_questions) ? 'text-success' : 'text-destructive'}>
                            {attempt.score}/{attempt.total_questions} correct · {isQuizPassed(attempt.score, attempt.total_questions) ? 'Passed' : 'Not passed'}
                          </span>
                        </div>
                        <time dateTime={attempt.completed_at} className="block text-muted-foreground">
                          {format(new Date(attempt.completed_at), "MMM d, yyyy 'at' h:mm:ss a")}
                        </time>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )) : <p className="text-muted-foreground text-sm">No quizzes configured</p>}
          </section>

          <div>
            <h4 className="font-semibold mb-3 flex items-center gap-2">
              <BookOpen className="w-4 h-4" /> Completed Lessons
            </h4>
            {detail?.completedLessons && detail.completedLessons.length > 0 ? (
              <ScrollArea className="h-36">
                <div className="space-y-2">
                  {detail.completedLessons.map((lesson, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-secondary/20">
                      <p className="font-medium text-sm">{lesson.lesson_title}</p>
                      <p className="text-xs text-muted-foreground">
                        {lesson.completed_at ? format(new Date(lesson.completed_at), 'MMM d') : ''}
                      </p>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            ) : (
              <p className="text-muted-foreground text-sm">No lessons completed yet</p>
            )}
          </div>

          <div>
            <h4 className="font-semibold mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4" /> Video Watch Time
            </h4>
            {detail?.videoWatchProgress && detail.videoWatchProgress.length > 0 ? (
              <ScrollArea className="h-48">
                <div className="space-y-2">
                  {detail.videoWatchProgress.map((video) => (
                    <div
                      key={`${video.module_id}-${video.lesson_title || 'main'}`}
                      className="rounded-lg bg-secondary/20 p-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="truncate text-sm font-medium">
                          {video.lesson_title || video.module_title}
                        </p>
                        <Badge variant="secondary" className="shrink-0">
                          {Math.round(video.watched_percent)}%
                        </Badge>
                      </div>
                      <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                        <span>
                          {formatWatchTime(video.watched_seconds)} / {formatWatchTime(video.duration_seconds)} watched
                        </span>
                        <span>
                          last position {formatWatchTime(video.last_position_seconds)}
                        </span>
                      </div>
                      <Progress
                        value={Math.min(100, Math.max(0, video.watched_percent))}
                        className="mt-2 h-1.5"
                      />
                    </div>
                  ))}
                </div>
              </ScrollArea>
            ) : (
              <p className="text-muted-foreground text-sm">No video watch data yet</p>
            )}
          </div>

          {/* Template Submissions */}
          <div>
            <h4 className="font-semibold mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4" /> Template Submissions
            </h4>
            <TemplateSubmissionsSection userId={member.id} />
          </div>
        </>
      )}

      {/* Needs Tracking Number Button */}
      <Button
        variant="outline"
        className="w-full"
        disabled={creatingOrder}
        onClick={async () => {
          setCreatingOrder(true);
          try {
            const { error } = await supabase.from('orders').insert({
              user_id: member.id,
              customer_email: member.email || '',
              customer_name: member.full_name || null,
              status: 'pending',
              order_details: { full_name: member.full_name || '', note: 'Manually created — needs tracking number' },
            });
            if (error) throw error;
            toast.success('Order created — it will appear in supplier orders');
          } catch (err: any) {
            toast.error(err.message || 'Failed to create order');
          } finally {
            setCreatingOrder(false);
          }
        }}
      >
        <Package className="w-4 h-4 mr-2" />
        {creatingOrder ? 'Creating...' : 'Needs Tracking Number'}
      </Button>

      {member.id === 'c133a7dd-ab6f-4c0b-af79-68b81c1c20db' && (
        <Button
          variant="outline"
          className="w-full"
          disabled={publishingHollie}
          onClick={async () => {
            setPublishingHollie(true);
            try {
              const { data, error } = await supabase.functions.invoke('impersonate-user', {
                body: { target_user_id: member.id },
              });
              if (error || !data?.access_token) throw new Error(error?.message || 'Could not open Hollie’s website account');
              const endpoint = import.meta.env.VITE_SUPABASE_URL.replace(/\/$/, '');
              const headers = {
                apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
                Authorization: `Bearer ${data.access_token}`,
              };
              const query = new URL(`${endpoint}/rest/v1/member_websites`);
              query.searchParams.set('select', 'site_slug,editor_drafts,published_pages');
              query.searchParams.set('user_id', `eq.${member.id}`);
              const siteResponse = await fetch(query, { headers });
              if (!siteResponse.ok) throw new Error('Could not load Hollie’s published website');
              const [site] = await siteResponse.json() as Array<{
                site_slug: string;
                editor_drafts: { guided?: GuidedWebsiteAnswers } | null;
                published_pages: Record<string, string> | null;
              }>;
              const answers = site?.editor_drafts?.guided;
              const published = site?.published_pages;
              if (!answers || !published?.['/'] || !published?.['/hair-loss-solutions/']) {
                throw new Error('Hollie’s saved website is incomplete; nothing was published');
              }
              const oldHome = new DOMParser().parseFromString(published['/'], 'text/html');
              const serviceDetails = [...oldHome.querySelectorAll('.service-card')].map(card => ({
                name: card.querySelector('h3')?.textContent?.trim() || '',
                description: card.querySelector('p')?.textContent?.trim() || '',
              }));
              const home = personalizedHollieStylistHtml(
                hollieStylistSource,
                new URL('/website-previews/hollie-stylist/index.html', window.location.origin).href,
                answers,
                'home',
                './',
                serviceDetails,
              );
              const publishResponse = await fetch(`${endpoint}/functions/v1/website-publish`, {
                method: 'POST',
                headers: { ...headers, 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  siteSlug: site.site_slug,
                  pages: [
                    { path: '/', html: home },
                    { path: '/hair-loss-solutions/', html: published['/hair-loss-solutions/'] },
                  ],
                }),
              });
              const result = await publishResponse.json();
              if (!publishResponse.ok || !result?.success) throw new Error(result?.error || 'Could not publish Hollie’s website');
              toast.success('Hollie’s corrected website is published');
            } catch (err) {
              toast.error(err instanceof Error ? err.message : 'Could not publish Hollie’s website');
            } finally {
              setPublishingHollie(false);
            }
          }}
        >
          {publishingHollie ? 'Publishing Hollie’s website…' : 'Republish Hollie’s corrected website'}
        </Button>
      )}

      {/* View as User Button */}
      <Button 
        variant="outline" 
        className="w-full"
        onClick={async () => {
          try {
            const { data, error } = await supabase.functions.invoke('impersonate-user', {
              body: { target_user_id: member.id },
            });
            if (error) throw error;
            if (data?.url) {
              window.open(data.url, '_blank');
              toast.success(`Opening view as ${member.full_name || member.email}`);
            }
          } catch (err: any) {
            toast.error(err.message || 'Failed to impersonate user');
          }
        }}
      >
        <Eye className="w-4 h-4 mr-2" />
        View as This User
      </Button>

      <Button variant="outline" onClick={onClose} className="w-full">
        Close
      </Button>
    </div>
  );
}

function TemplateSubmissionsSection({ userId }: { userId: string }) {
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data: photos = [], isLoading } = useQuery({
    queryKey: ['member-template-photos', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('certification_photos')
        .select('id, file_name, file_url, uploaded_at, approved, approved_at')
        .eq('user_id', userId)
        .order('uploaded_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  const handleApprove = async (id: string) => {
    setApprovingId(id);
    try {
      const { error } = await supabase
        .from('certification_photos')
        .update({ approved: true, approved_at: new Date().toISOString() } as any)
        .eq('id', id);
      if (error) throw error;
      toast.success('Submission approved');
      queryClient.invalidateQueries({ queryKey: ['member-template-photos', userId] });
    } catch (err: any) {
      toast.error(err.message || 'Failed to approve');
    } finally {
      setApprovingId(null);
    }
  };

  const getSignedUrl = async (fileUrl: string) => {
    const path = fileUrl.includes('/certification-photos/')
      ? fileUrl.split('/certification-photos/').pop()
      : fileUrl;
    if (!path) return null;
    const { data } = await supabase.storage
      .from('certification-photos')
      .createSignedUrl(path, 3600);
    return data?.signedUrl || null;
  };

  if (isLoading) return <p className="text-muted-foreground text-sm">Loading...</p>;
  if (photos.length === 0) return <p className="text-muted-foreground text-sm">No template submissions yet</p>;

  return (
    <ScrollArea className="h-48">
      <div className="space-y-2">
        {photos.map((photo: any) => (
          <div key={photo.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/20">
            <div className="flex items-center gap-3">
              <button
                className="text-primary hover:underline text-sm font-medium"
                onClick={async () => {
                  const url = await getSignedUrl(photo.file_url);
                  if (url) window.open(url, '_blank');
                  else toast.error('Could not load image');
                }}
              >
                {photo.file_name}
              </button>
              <span className="text-xs text-muted-foreground">
                {format(new Date(photo.uploaded_at), 'MMM d, yyyy')}
              </span>
            </div>
            {photo.approved ? (
              <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                <CheckCircle2 className="w-3 h-3 mr-1" /> Approved
              </Badge>
            ) : (
              <Button
                size="sm"
                disabled={approvingId === photo.id}
                onClick={() => handleApprove(photo.id)}
              >
                {approvingId === photo.id ? 'Approving...' : 'Approve'}
              </Button>
            )}
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}

type SortField = 'joined' | 'quizAvg' | 'lessons' | 'tasks' | 'lastActive' | 'behind';
type SortDir = 'asc' | 'desc';

function SortableHeader({ label, field, sortField, sortDir, onSort }: { 
  label: string; field: SortField; sortField: SortField; sortDir: SortDir; onSort: (f: SortField) => void 
}) {
  return (
    <TableHead className="cursor-pointer select-none" onClick={() => onSort(field)}>
      <div className="flex items-center gap-1">
        {label}
        {sortField === field ? (
          sortDir === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />
        ) : (
          <ArrowUpDown className="w-3 h-3 opacity-40" />
        )}
      </div>
    </TableHead>
  );
}

export default function Members() {
  const [showAddMember, setShowAddMember] = useState(false);
  const [showAddCode, setShowAddCode] = useState(false);
  const [selectedMember, setSelectedMember] = useState<MemberStats | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('joined');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  const { data: members, isLoading: membersLoading, refetch: refetchMembers } = useAdminMembers();
  const { data: stats, isLoading: statsLoading } = useAdminStats();

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const filteredMembers = members?.filter(m => 
    m.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.email?.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const sortedMembers = useMemo(() => {
    const list = [...filteredMembers];
    const dir = sortDir === 'asc' ? 1 : -1;
    list.sort((a, b) => {
      switch (sortField) {
        case 'joined':
          return dir * (new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
        case 'quizAvg':
          return dir * (a.quizAverage - b.quizAverage);
        case 'lessons':
          return dir * (a.lessonsCompleted - b.lessonsCompleted);
        case 'tasks':
          return dir * (a.dynamicTodosCompleted - b.dynamicTodosCompleted);
        case 'lastActive': {
          const aTime = a.lastActive ? new Date(a.lastActive).getTime() : 0;
          const bTime = b.lastActive ? new Date(b.lastActive).getTime() : 0;
          return dir * (aTime - bTime);
        }
        case 'behind':
          return dir * (a.dynamicTodosBehind - b.dynamicTodosBehind);
        default:
          return 0;
      }
    });
    return list;
  }, [filteredMembers, sortField, sortDir]);

  return (
    <DashboardLayout isAdminView>
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex items-center justify-between animate-fade-up">
          <div>
            <h1 className="font-display text-4xl font-bold mb-2">Members</h1>
            <p className="text-muted-foreground text-lg">
              View member progress, quiz scores, and task completion.
            </p>
          </div>
          <div className="flex gap-2">
            <Dialog open={showAddCode} onOpenChange={setShowAddCode}>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Ticket className="w-4 h-4 mr-2" />
                  Generate Code
                </Button>
              </DialogTrigger>
              <DialogContent className="glass-card border-border/50">
                <DialogHeader>
                  <DialogTitle className="font-display text-2xl">Generate Invite Code</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label>Code Name (optional)</Label>
                    <Input placeholder="e.g., VIP-2024" className="bg-secondary/50" />
                  </div>
                  <div className="space-y-2">
                    <Label>Expiration (optional)</Label>
                    <Input type="date" className="bg-secondary/50" />
                  </div>
                  <Button className="w-full gold-gradient text-primary-foreground">
                    Generate Code
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <Dialog open={showAddMember} onOpenChange={setShowAddMember}>
              <DialogTrigger asChild>
                <Button className="gold-gradient text-primary-foreground">
                  <UserPlus className="w-4 h-4 mr-2" />
                  Add Member
                </Button>
              </DialogTrigger>
              <DialogContent className="glass-card border-border/50">
                <DialogHeader>
                  <DialogTitle className="font-display text-2xl">Add New Member</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label>Full Name</Label>
                    <Input placeholder="John Smith" className="bg-secondary/50" />
                  </div>
                  <div className="space-y-2">
                    <Label>Email Address</Label>
                    <Input type="email" placeholder="john@example.com" className="bg-secondary/50" />
                  </div>
                  <Button className="w-full gold-gradient text-primary-foreground">
                    <Mail className="w-4 h-4 mr-2" />
                    Send Invitation
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 animate-fade-up" style={{ animationDelay: '0.1s' }}>
          <StatCard 
            title="Total Members" 
            value={statsLoading ? '...' : stats?.totalMembers || 0} 
            icon={Users}
          />
          <StatCard 
            title="Avg Quiz Score" 
            value={statsLoading ? '...' : `${stats?.avgQuizScore || 0}%`}
            icon={GraduationCap}
          />
          <StatCard 
            title="Total Modules" 
            value={statsLoading ? '...' : stats?.totalLessons || 0} 
            icon={BookOpen}
          />
          <StatCard 
            title="Lesson Done" 
            value={statsLoading ? '...' : stats?.totalCompletions || 0} 
            icon={TrendingUp}
            subtitle="All members"
          />
          <StatCard 
            title="Tasks Done" 
            value={statsLoading ? '...' : stats?.totalDynamicCompletions || 0} 
            icon={ListTodo}
            subtitle="All members"
          />
        </div>

        {/* Search */}
        <div className="relative animate-fade-up" style={{ animationDelay: '0.15s' }}>
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search members by name or email..." 
            className="pl-10 bg-secondary/50"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Members Table */}
        <div className="glass-card rounded-xl overflow-hidden animate-fade-up" style={{ animationDelay: '0.2s' }}>
          {membersLoading ? (
            <div className="p-12 text-center">
              <p className="text-muted-foreground">Loading members...</p>
            </div>
          ) : sortedMembers.length === 0 ? (
            <div className="p-12 text-center">
              <Users className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="font-semibold text-xl mb-2">No Members Found</h3>
              <p className="text-muted-foreground">
                {searchQuery ? 'Try a different search term.' : 'Members will appear here once they sign up.'}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Member</TableHead>
                  <SortableHeader label="Joined" field="joined" sortField={sortField} sortDir={sortDir} onSort={handleSort} />
                  <SortableHeader label="Quiz Avg" field="quizAvg" sortField={sortField} sortDir={sortDir} onSort={handleSort} />
                  <SortableHeader label="Modules" field="lessons" sortField={sortField} sortDir={sortDir} onSort={handleSort} />
                  <SortableHeader label="Tasks" field="tasks" sortField={sortField} sortDir={sortDir} onSort={handleSort} />
                  <SortableHeader label="Status" field="behind" sortField={sortField} sortDir={sortDir} onSort={handleSort} />
                  <SortableHeader label="Last Active" field="lastActive" sortField={sortField} sortDir={sortDir} onSort={handleSort} />
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedMembers.map((member) => (
                  <TableRow 
                    key={member.id} 
                    className="cursor-pointer hover:bg-secondary/30"
                    onClick={() => setSelectedMember(member)}
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src={member.avatar_url || ''} />
                          <AvatarFallback>
                            {member.full_name?.charAt(0) || member.email?.charAt(0) || '?'}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{member.full_name || 'No Name'}</p>
                            {member.isAdmin && <Badge variant="outline" className="text-xs py-0">Admin</Badge>}
                          </div>
                          <p className="text-sm text-muted-foreground">{member.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {format(new Date(member.created_at), 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell>
                      <QuizBadge average={member.quizAverage} />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress 
                          value={member.totalLessons > 0 ? (member.lessonsCompleted / member.totalLessons) * 100 : 0} 
                          className="w-16 h-2"
                        />
                        <span className="text-sm text-muted-foreground">
                          {member.lessonsCompleted}/{member.totalLessons}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress 
                          value={member.dynamicTodosTotal > 0 ? (member.dynamicTodosCompleted / member.dynamicTodosTotal) * 100 : 0} 
                          className="w-16 h-2"
                        />
                        <span className="text-sm text-muted-foreground">
                          {member.dynamicTodosCompleted}/{member.dynamicTodosTotal}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <BehindBadge behind={member.dynamicTodosBehind} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {member.lastActive 
                        ? formatDistanceToNow(new Date(member.lastActive), { addSuffix: true })
                        : 'Never'
                      }
                    </TableCell>
                    <TableCell>
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>

        {/* Member Detail Dialog */}
        <Dialog open={!!selectedMember} onOpenChange={(open) => !open && setSelectedMember(null)}>
          <DialogContent className="glass-card border-border/50 max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-display text-2xl">Member Details</DialogTitle>
            </DialogHeader>
            {selectedMember && (
              <MemberDetailPanel 
                member={members?.find(m => m.id === selectedMember.id) || selectedMember} 
                onClose={() => setSelectedMember(null)} 
                refetch={refetchMembers} 
              />
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
