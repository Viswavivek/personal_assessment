
'use client'
import { useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardContent, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';

export default function Start(){
  const [duration, setDuration] = useState(1800);
  const router = useRouter();
  const start = async ()=>{
    const token = localStorage.getItem('token');
    const res = await axios.post('http://localhost:8000/attempts/start', { examId: 'default', durationSeconds: duration }, { headers: { token: token||'' } });
    router.push('/exam?attemptId=' + res.data.attemptId);
  };
  return (<div className='p-8'><Card className='max-w-2xl mx-auto'><CardHeader><CardTitle>Start Exam</CardTitle></CardHeader><CardContent><div className='flex gap-2 items-center'><Input type='number' value={duration} onChange={e=> setDuration(parseInt(e.target.value||'0'))} /><Button onClick={start}>Start</Button></div></CardContent></Card></div>);
}
