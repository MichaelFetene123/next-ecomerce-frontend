"use client";

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useRegister } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { getApiErrorMessage, getSafeRedirectPath } from '@/lib/utils';
import { validateInternationalPhone } from '@/lib/phone';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const register = useRegister();
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password || !passwordConfirmation) {
      toast.error('Please fill in all required fields.');
      return;
    }

    const phoneValidation = validateInternationalPhone(phone);
    if (!phoneValidation.valid) {
      setPhoneError(phoneValidation.error ?? 'Invalid phone number.');
      toast.error(phoneValidation.error ?? 'Invalid phone number.');
      return;
    }
    setPhoneError(null);

    if (password !== passwordConfirmation) {
      toast.error('Passwords do not match');
      return;
    }

    setIsLoading(true);
    try {
      await register.mutateAsync({ 
        name: name.trim(), 
        email: email.trim(), 
        phone: phoneValidation.normalized,
        password, 
        password_confirmation: passwordConfirmation 
      });
      toast.success('Account created successfully!');
      
      const redirectUrl = getSafeRedirectPath(searchParams.get('redirect'), '/');
      router.push(redirectUrl);
      router.refresh();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'Registration failed'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="shadow-sm">
      <CardContent className="pt-8 px-8 pb-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name" className="font-semibold">Full Name</Label>
            <Input 
              id="name" 
              required 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-12" 
              placeholder="John Doe"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="font-semibold">Email address</Label>
            <Input 
              id="email" 
              type="email" 
              required 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-12" 
              placeholder="you@company.com"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone" className="font-semibold">
              Phone Number <span className="text-destructive">*</span>
            </Label>
            <Input
              id="phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (phoneError) setPhoneError(null);
              }}
              className={`h-12 ${phoneError ? 'border-destructive' : ''}`}
              placeholder="0911121314 or +251 911 121 314"
            />
            {phoneError ? (
              <p className="text-xs text-destructive">{phoneError}</p>
            ) : (
              <p className="text-xs text-muted-foreground">
                Ethiopian format (09... / 07...) or international with country code (+251...).
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="font-semibold">Password</Label>
            <Input 
              id="password" 
              type="password" 
              required 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-12" 
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="password_confirmation" className="font-semibold">Confirm Password</Label>
            <Input 
              id="password_confirmation" 
              type="password" 
              required 
              value={passwordConfirmation}
              onChange={(e) => setPasswordConfirmation(e.target.value)}
              className="h-12" 
            />
          </div>

          <Button 
            type="submit" 
            className="w-full font-bold h-12"
            disabled={isLoading}
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Create Account'}
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link href="/login" className="font-medium text-primary dark:text-secondary hover:underline">
            Sign in
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="flex justify-center p-8"><Loader2 className="w-8 h-8 animate-spin text-primary dark:text-secondary" /></div>}>
      <RegisterForm />
    </Suspense>
  );
}
