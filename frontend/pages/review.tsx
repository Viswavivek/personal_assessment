
'use client'
import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import axios from 'axios';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '../components/ui/table';
import { Card, CardHeader, CardContent, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';

export default function Review(){
  const params = useSearchParams();
  const router = useRouter();
  const batch = params.get('batch');
  const [rows, setRows] = useState([]);

  useEffect(()=>{
    const token = localStorage.getItem('token');
    if(!batch) return;
    axios.get(`http://localhost:8000/questions/staging/${batch}`, { headers: { token: token || '' } })
      .then(res=> setRows(res.data.rows || []));
  }, [batch]);

  const updateCell = (idx, field, value)=> setRows(prev=> prev.map((r,i)=> i===idx? ({...r, [field]: value}) : r));
  const updateOption = (idx, oidx, value)=> setRows(prev=> prev.map((r,i)=> i===idx? ({...r, options: r.options.map((o,j)=> j===oidx? value: o)}) : r));

  const confirm = async ()=>{
    const token = localStorage.getItem('token');
    await axios.post(`http://localhost:8000/questions/staging/${batch}/confirm`, {}, { headers: { token: token||'' } });
    alert('Imported valid rows');
    router.push('/questions');
  };

  return (<div className='p-8'>
    <Card className='max-w-6xl mx-auto'>
      <CardHeader><CardTitle>Review CSV Batch</CardTitle></CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow><TableHead>Question</TableHead><TableHead>Options</TableHead><TableHead>Answer</TableHead><TableHead>Errors</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r, idx)=> (
              <TableRow key={r._id}>
                <TableCell><Input value={r.text} onChange={e=> updateCell(idx,'text', e.target.value)} /></TableCell>
                <TableCell>{r.options.map((o,j)=>(<Input key={j} className='mb-1' value={o} onChange={e=> updateOption(idx,j,e.target.value)} />))}</TableCell>
                <TableCell><Input value={r.answer} onChange={e=> updateCell(idx,'answer', e.target.value)} /></TableCell>
                <TableCell className='text-red-600'>{(r.errors||[]).join(', ')}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className='mt-4 flex justify-end'><Button onClick={confirm}>Confirm Valid Rows</Button></div>
      </CardContent>
    </Card>
  </div>);
}
