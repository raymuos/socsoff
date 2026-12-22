import Link from "next/link";
import { papers } from "@/app/lib/data";


export default function Home() {
  const subjects = [...new Map(papers.map(p => [p.subjectCode, p.subject]))];
  return (
    <main className=" flex flex-col gap-2 ">
      <h1 className=" text-2xl font-semibold ">PYQ Archive</h1>
      <ul>
        {subjects.map(([code, name]) => (
          <li key={code}><Link href={`/subject/${code}`}>{code}: {name}</Link></li>
        ))}
      </ul>
    </main>
  );
}

