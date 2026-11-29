import { useState } from 'react';
import { Eye, EyeOff, KeyRound, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function ChangePasswordCard() {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [code, setCode] = useState('');
  const [needsCode, setNeedsCode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (password.length < 8) {
      toast.error('Use at least 8 characters for your new password.');
      return;
    }
    if (password !== confirmation) {
      toast.error('The new passwords do not match.');
      return;
    }
    if (needsCode && !code.trim()) {
      toast.error('Enter the email code to finish changing your password.');
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password,
        ...(needsCode ? { nonce: code.trim() } : {}),
      });
      if (error) {
        if (!needsCode && /reauth|nonce/i.test(`${error.code ?? ''} ${error.message}`)) {
          const { error: emailError } = await supabase.auth.reauthenticate();
          if (emailError) throw emailError;
          setNeedsCode(true);
          toast.message('We sent a one-time code to your account email.');
          return;
        }
        throw error;
      }

      setPassword('');
      setConfirmation('');
      setCode('');
      setNeedsCode(false);
      setOpen(false);
      toast.success('Your password has been changed.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not change your password. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="glass-card rounded-xl p-5 md:p-7" aria-labelledby="change-password-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="change-password-title" className="flex items-center gap-2 text-lg font-semibold text-foreground">
            <KeyRound aria-hidden="true" className="h-5 w-5 text-primary" /> Password
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">Change your password while you're signed in.</p>
        </div>
        {!open && <Button type="button" variant="outline" onClick={() => setOpen(true)}>Change password</Button>}
      </div>

      {open && (
        <form onSubmit={submit} className="mt-5 max-w-md space-y-4">
          <div className="space-y-2">
            <Label htmlFor="new-account-password">New password</Label>
            <div className="relative">
              <Input id="new-account-password" type={showPassword ? 'text' : 'password'} autoComplete="new-password"
                value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} required
                className="pr-12" placeholder="At least 8 characters" />
              <button type="button" onClick={() => setShowPassword((value) => !value)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label={showPassword ? 'Hide new password' : 'Show new password'}>
                {showPassword ? <EyeOff aria-hidden="true" className="h-4 w-4" /> : <Eye aria-hidden="true" className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm-account-password">Confirm new password</Label>
            <Input id="confirm-account-password" type={showPassword ? 'text' : 'password'} autoComplete="new-password"
              value={confirmation} onChange={(event) => setConfirmation(event.target.value)} minLength={8} required />
          </div>
          {needsCode && (
            <div className="space-y-2">
              <Label htmlFor="password-email-code">Email code</Label>
              <Input id="password-email-code" inputMode="numeric" autoComplete="one-time-code" value={code}
                onChange={(event) => setCode(event.target.value)} required />
              <p className="text-xs text-muted-foreground">Enter the one-time code sent to your account email.</p>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 aria-hidden="true" className="mr-2 h-4 w-4 animate-spin" />}
              Save new password
            </Button>
            <Button type="button" variant="ghost" disabled={saving} onClick={() => {
              setOpen(false); setPassword(''); setConfirmation(''); setCode(''); setNeedsCode(false);
            }}>Cancel</Button>
          </div>
        </form>
      )}
    </section>
  );
}
