
'use client'
import { useState } from 'react';
import axios from 'axios';
import { Card, CardHeader, CardContent, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

const schema = z.object({ contact: z.string().min(5) });
export default function Auth(){
  const { register, handleSubmit, formState:{ errors } } = useForm({ resolver: zodResolver(schema) });
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('request');
  const [contactVal, setContactVal] = useState('');

  const onRequest = async (data) => {
    const res = await axios.post('http://localhost:8000/auth/request-otp', { contact: data.contact });
    alert('OTP (demo): ' + res.data.otp);
    setContactVal(data.contact);
    setStep('verify');
  };
  const onVerify = async () => {
    const res = await axios.post('http://localhost:8000/auth/verify-otp', { contact: contactVal, otp });
    localStorage.setItem('token', res.data.token);
    alert('Verified');
  };

  return (<div className='min-h-screen flex items-center justify-center bg-gray-50 p-6'>
    <Card className='w-full max-w-md'>
      <CardHeader><CardTitle>OTP Login</CardTitle></CardHeader>
      <CardContent>
        {step === 'request' ? (
          <form onSubmit={handleSubmit(onRequest)} className='space-y-3'>
            <Input {...register('contact')} placeholder='Email or phone' />
            {errors.contact && <p className='text-red-600 text-sm'>{errors.contact.message}</p>}
            <Button type='submit'>Request OTP</Button>
          </form>
        ) : (
          <div className='space-y-3'>
            <div className='text-sm'>OTP sent to <strong>{contactVal}</strong></div>
            <Input value={otp} onChange={e=>setOtp(e.target.value)} placeholder='Enter OTP' />
            <Button onClick={onVerify}>Verify OTP</Button>
          </div>
        )}
      </CardContent>
    </Card>
  </div>);
}
