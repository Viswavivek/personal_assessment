
'use client'
import { useEffect, useState } from 'react';
import axios from 'axios';
import { Card, CardHeader, CardContent, CardTitle } from '../components/ui/card';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '../components/ui/table';

export default function Questions(){
  const [qs, setQs] = useState([]);
  useEffect(()=>{ const token = localStorage.getItem('token'); axios.get('http://localhost:8000/questions', { headers: { token: token||'' } }).then(res=> setQs(res.data.questions || [])); }, []);
  return (<div className='p-8'><Card className='max-w-6xl mx-auto'><CardHeader><CardTitle>Questions</CardTitle></CardHeader><CardContent><Table><TableHeader><TableRow><TableHead>Text</TableHead><TableHead>Options</TableHead><TableHead>Answer</TableHead></TableRow></TableHeader><TableBody>{qs.map(q=> (<TableRow key={q._id}><TableCell>{q.text}</TableCell><TableCell>{q.options.join(', ')}</TableCell><TableCell>{q.answer}</TableCell></TableRow>))}</TableBody></Table></CardContent></Card></div>);
}
