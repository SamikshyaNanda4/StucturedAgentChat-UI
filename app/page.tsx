"use client"

import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PRERENDER_REVALIDATE_ONLY_GENERATED_HEADER } from "next/dist/lib/constants";
import { FormEvent, useRef, useState } from "react";

type AnswerType = {
  summary: string, 
  confidence: number
}

export default function Home() {
  
  const [query, setQuery] =useState("");
  const [answers, setAnswers] = useState<AnswerType[]>([]);
  const [loading, setLoading] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const inputRef=useRef<HTMLInputElement>(null)
  
  async function handleQuerySubmit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const question= query.trim();
    if(!question || loading) return;
    try {
      setLoading(true)
      const response = await fetch('/api/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body:JSON.stringify({query})
      })
      const data = await response.json();
      if (!response.ok) {
        throw new Error('Request failed');
      }
      console.log(data,"data")
      const {summary,confidence} = data as AnswerType
      setAnswers((prev) => [ ...prev,{ summary, confidence }])
      setQuery('')
      inputRef.current?.focus()
    } catch (err) {
      console.log(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-dvh w-full bg-amber-200">
      <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col px-4 pb-24 pt-8">
        <header className="mb-4">
          <h1 className="text-xl font-semibold tracking-tight">
            Hello Agent here- Ask Anything to me.
          </h1>
        </header>
        <Card className="flex-1">
          <CardHeader>
            <CardTitle>Answers</CardTitle>
          </CardHeader>
          <CardContent>
            {
              !answers || answers.length === 0 ?
                <p>No answers yet. Ask a question below</p> : (
                  answers.map(ans => {
                    return (
                      <>
                        <div className="rounded-xl border border-zinc-200 p-3 mt-2.5">
                          <div className="text-sm leading-6">
                            {ans.summary}
                          </div>
                          <div className="mt-1 text-xs text-zinc-500">
                            Confidence: { ans.confidence.toFixed(2)}
                          </div>
                        </div>
                      </>
                    )
                  })
                )
            }
          </CardContent>
        </Card>
        <form onSubmit={handleQuerySubmit} ref={formRef} className="fixed gap-12 inset-x-0 bottom-0 mx-auto w-full max-w-2xl px-4 py-4 backdrop-blur bg-blue-200 rounded-3xl">
          <div className="flex gap-2">
            <Input ref={inputRef} value={query}
              onChange={(e) => setQuery((val) => e.target.value)}
              placeholder="Type your questions here and press the ask button"
              disabled={loading}
              className="h-11"
            >
      
            </Input>
                    <Button variant="destructive" className="cursor-pointer h-11" disabled={loading}>{
                loading ? "Thinking..." : (
                  <>
                   Send
                  </>
                )
              }
              </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
