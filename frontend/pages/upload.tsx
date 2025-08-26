
'use client'
import { useState } from 'react';
import axios from 'axios';
import Link from 'next/link';
import { Card, CardHeader, CardContent, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';

export default function Upload(){
  const [file, setFile] = useState(null);
  const [batch, setBatch] = useState(null);
  const upload = async ()=>{
    if(!file) { alert('Select file'); return; }
    const token = localStorage.getItem('token');
    const fd = new FormData(); fd.append('file', file);
    const res = await axios.post('http://localhost:8000/questions/upload-csv', fd, { headers: { token: token||'', 'Content-Type':'multipart/form-data' } });
    setBatch(res.data.batchId);
  };
  return (<div className='p-8'>
    <Card className='max-w-2xl mx-auto'>
      <CardHeader><CardTitle>Upload CSV</CardTitle></CardHeader>
      <CardContent className='space-y-4'>
        <Input type='file' onChange={e=>setFile(e.target.files[0])} />
        <div className='flex gap-2'><Button onClick={upload}>Upload</Button>{batch && <Link href={'/review?batch='+batch}><Button variant='secondary'>Review</Button></Link>}</div>
      </CardContent>
    </Card>
  </div>);
}
