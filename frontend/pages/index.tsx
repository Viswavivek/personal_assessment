import Link from "next/link";
export default function Home(){
  return (<main className="p-8 space-y-4">
    <h1 className="text-2xl font-bold">Assessment Tool</h1>
    <ul className="list-disc pl-6">
      <li><Link href="/auth" className="text-blue-600 underline">Authenticate (OTP)</Link></li>
      <li><Link href="/questions" className="text-blue-600 underline">List Questions</Link></li>
      <li><Link href="/upload" className="text-blue-600 underline">Upload CSV</Link></li>
      <li><Link href="/start" className="text-blue-600 underline">Start Exam</Link></li>
    </ul>
  </main>);
}