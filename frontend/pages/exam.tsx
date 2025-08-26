
'use client'
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import axios from 'axios';
import { Card, CardHeader, CardContent, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';

export default function Exam(){
  const params = useSearchParams();
  const attemptId = params.get('attemptId') || '';
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [endsAt, setEndsAt] = useState(0);
  const [now, setNow] = useState(Math.floor(Date.now()/1000));
  const [autosaveStatus, setAutosaveStatus] = useState('Idle');

  useEffect(()=>{
    const token = localStorage.getItem('token');
    axios.get(`http://localhost:8000/attempts/${attemptId}/questions`, { headers: { token: token||'' } })
      .then(res=> { setQuestions(res.data.questions || []); setEndsAt(res.data.endsAt || 0); });
  }, [attemptId]);

  useEffect(()=>{ const t = setInterval(()=> setNow(Math.floor(Date.now()/1000)), 1000); return ()=> clearInterval(t); }, []);
  const timeLeft = useMemo(()=> Math.max(0, endsAt - now), [endsAt, now]);

  useEffect(()=>{ if(!attemptId) return; const token = localStorage.getItem('token'); const iv = setInterval(()=>{ axios.post(`http://localhost:8000/attempts/${attemptId}/autosave`, { answers }, { headers: { token: token||'' } }).then(()=> setAutosaveStatus('Saved')); }, 10000); return ()=> clearInterval(iv); }, [attemptId, answers]);

  useEffect(()=>{ if(timeLeft === 0 && questions.length){ submit(); } }, [timeLeft]);

  const setAns = (qid, val) => setAnswers(prev=> ({ ...prev, [qid]: val }));
  const submit = async ()=>{ const token = localStorage.getItem('token'); const res = await axios.post(`http://localhost:8000/attempts/${attemptId}/submit`, { answers }, { headers: { token: token||'' } }); alert(`Submitted. Score ${res.data.score}/${res.data.total}`); };

  return (<main className='p-8 space-y-4'><div className='flex items-center justify-between'><h1 className='text-xl font-bold'>Exam</h1><div className='font-mono'>Time left: {Math.floor(timeLeft/60)}:{String(timeLeft%60).padStart(2,'0')}</div></div>{questions.map((q, idx)=>(<Card key={q.id}><CardHeader><CardTitle>{idx+1}. {q.text}</CardTitle></CardHeader><CardContent>{q.options.map((opt,i)=>(<label key={i} className='flex items-center gap-2'><input type='radio' name={q.id} value={opt} checked={answers[q.id]===opt} onChange={e=> setAns(q.id, e.target.value)} /><span>{opt}</span></label>))}</CardContent></Card>))}<div className='flex items-center gap-4'><Button onClick={submit}>Submit</Button><div className='text-sm text-gray-600'>Autosave: {autosaveStatus}</div></div></main>);
}
