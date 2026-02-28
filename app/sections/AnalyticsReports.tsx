'use client'

import React, { useState } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { FiBarChart2, FiMessageSquare, FiSend, FiX, FiDownload, FiTrendingUp, FiAlertCircle } from 'react-icons/fi'
import { HiOutlineSparkles } from 'react-icons/hi'
import { BarChart, Bar, LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts'
import { type Member, type GymPlan, CHART_COLORS, MONTHLY_REVENUE, MEMBER_GROWTH, exportToCSV } from './mockData'

const ANALYTICS_AGENT = '69a2c61821bc5fff54108a8a'

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  statistics?: Array<{ label?: string; value?: string }>;
  insights?: string[];
  recommendations?: string[];
}

interface AnalyticsReportsProps {
  showSample: boolean;
  members: Member[];
  plans: GymPlan[];
  activeAgentId: string | null;
  onAgentStart: (id: string) => void;
  onAgentEnd: () => void;
}

export default function AnalyticsReports({ showSample, members, plans, activeAgentId, onAgentStart, onAgentEnd }: AnalyticsReportsProps) {
  const [chatOpen, setChatOpen] = useState(false)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const [chatError, setChatError] = useState('')
  const [dateRange, setDateRange] = useState('6m')
  const [planFilterVal, setPlanFilterVal] = useState('all')

  const expirationForecast = [
    { month: 'Mar', expiring: showSample ? 4 : 0 },
    { month: 'Apr', expiring: showSample ? 6 : 0 },
    { month: 'May', expiring: showSample ? 3 : 0 },
    { month: 'Jun', expiring: showSample ? 5 : 0 },
  ]

  const attendanceHeatmap = [
    { hour: '6AM', mon: 8, tue: 6, wed: 9, thu: 7, fri: 10 },
    { hour: '8AM', mon: 15, tue: 18, wed: 14, thu: 16, fri: 20 },
    { hour: '10AM', mon: 10, tue: 12, wed: 11, thu: 9, fri: 13 },
    { hour: '5PM', mon: 22, tue: 20, wed: 25, thu: 23, fri: 18 },
    { hour: '7PM', mon: 18, tue: 15, wed: 19, thu: 17, fri: 14 },
  ]

  const handleChatSend = async () => {
    if (!chatInput.trim()) return
    const userMsg = chatInput.trim()
    setChatInput('')
    setChatMessages(prev => [...prev, { role: 'user', content: userMsg }])
    setChatLoading(true)
    setChatError('')
    onAgentStart(ANALYTICS_AGENT)
    try {
      const context = {
        members: members.map(m => ({ name: m.name, plan: m.planName, status: m.status, expiryDate: m.expiryDate })),
        plans: plans.map(p => ({ name: p.name, price: p.price, duration: p.duration })),
        totalMembers: members.length,
        activeMembers: members.filter(m => m.status === 'active').length,
      }
      const message = JSON.stringify({ question: userMsg, context })
      const result = await callAIAgent(message, ANALYTICS_AGENT)
      if (result.success) {
        const data = result?.response?.result ?? {}
        const newMsg: ChatMessage = {
          role: 'assistant',
          content: data?.answer ?? 'No answer available.',
          statistics: Array.isArray(data?.statistics) ? data.statistics : [],
          insights: Array.isArray(data?.insights) ? data.insights : [],
          recommendations: Array.isArray(data?.recommendations) ? data.recommendations : [],
        }
        setChatMessages(prev => [...prev, newMsg])
      } else {
        setChatError(result?.error ?? 'Failed to get analytics response')
        setChatMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I could not process your request. Please try again.' }])
      }
    } catch (err) {
      setChatError('An unexpected error occurred')
    } finally {
      setChatLoading(false)
      onAgentEnd()
    }
  }

  function renderMarkdown(text: string) {
    if (!text) return null
    return (
      <div className="space-y-1.5">
        {text.split('\n').map((line, i) => {
          if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-2 mb-1">{line.slice(4)}</h4>
          if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-2 mb-1">{line.slice(3)}</h3>
          if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-3 mb-1">{line.slice(2)}</h2>
          if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
          if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
          if (!line.trim()) return <div key={i} className="h-1" />
          return <p key={i} className="text-sm">{formatInline(line)}</p>
        })}
      </div>
    )
  }

  function formatInline(text: string) {
    const parts = text.split(/\*\*(.*?)\*\*/g)
    if (parts.length === 1) return text
    return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
  }

  const handleExport = () => {
    const data = members.map(m => ({
      Name: m.name, Email: m.email, Plan: m.planName, Status: m.status,
      StartDate: m.startDate, ExpiryDate: m.expiryDate,
    }))
    exportToCSV(data, 'analytics-export')
  }

  if (!showSample) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-20">
        <FiBarChart2 className="h-16 w-16 mb-4 opacity-30" />
        <h3 className="text-lg font-semibold mb-2">Analytics & Reports</h3>
        <p className="text-sm text-center max-w-md">Enable Sample Data to view analytics charts and use the AI assistant to ask questions about your gym data.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4 relative">
      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <Select value={dateRange} onValueChange={setDateRange}>
          <SelectTrigger className="w-[140px]"><SelectValue placeholder="Date Range" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="1m">Last Month</SelectItem>
            <SelectItem value="3m">Last 3 Months</SelectItem>
            <SelectItem value="6m">Last 6 Months</SelectItem>
            <SelectItem value="1y">Last Year</SelectItem>
          </SelectContent>
        </Select>
        <Select value={planFilterVal} onValueChange={setPlanFilterVal}>
          <SelectTrigger className="w-[160px]"><SelectValue placeholder="Plan" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Plans</SelectItem>
            {plans.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button size="sm" variant="outline" onClick={handleExport} className="gap-1 ml-auto"><FiDownload className="h-4 w-4" /> Export CSV</Button>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="backdrop-blur-md bg-white/75 border-white/20">
          <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><FiTrendingUp className="h-4 w-4" /> Revenue Trend</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={MONTHLY_REVENUE}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(160,28%,88%)" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <RechartsTooltip />
                <Area type="monotone" dataKey="revenue" fill={CHART_COLORS[0]} fillOpacity={0.2} stroke={CHART_COLORS[0]} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="backdrop-blur-md bg-white/75 border-white/20">
          <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><FiBarChart2 className="h-4 w-4" /> Member Growth</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={MEMBER_GROWTH}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(160,28%,88%)" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <RechartsTooltip />
                <Line type="monotone" dataKey="members" stroke={CHART_COLORS[2]} strokeWidth={2} dot={{ fill: CHART_COLORS[2], r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="backdrop-blur-md bg-white/75 border-white/20">
          <CardHeader className="pb-2"><CardTitle className="text-sm">Expiration Forecast</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={expirationForecast}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(160,28%,88%)" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <RechartsTooltip />
                <Bar dataKey="expiring" fill={CHART_COLORS[4]} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="backdrop-blur-md bg-white/75 border-white/20">
          <CardHeader className="pb-2"><CardTitle className="text-sm">Peak Attendance Hours</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={attendanceHeatmap} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(160,28%,88%)" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="hour" type="category" tick={{ fontSize: 11 }} width={40} />
                <RechartsTooltip />
                <Bar dataKey="mon" fill={CHART_COLORS[0]} stackId="a" />
                <Bar dataKey="tue" fill={CHART_COLORS[1]} stackId="a" />
                <Bar dataKey="wed" fill={CHART_COLORS[2]} stackId="a" />
                <Bar dataKey="thu" fill={CHART_COLORS[3]} stackId="a" />
                <Bar dataKey="fri" fill={CHART_COLORS[4]} stackId="a" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Chat Widget Toggle */}
      <Button onClick={() => setChatOpen(!chatOpen)} className="fixed bottom-6 right-6 h-12 w-12 rounded-full shadow-xl z-50 p-0" size="sm">
        {chatOpen ? <FiX className="h-5 w-5" /> : <FiMessageSquare className="h-5 w-5" />}
      </Button>

      {/* Chat Panel */}
      {chatOpen && (
        <Card className="fixed bottom-20 right-6 w-96 max-h-[500px] z-50 shadow-2xl backdrop-blur-md bg-white/95 border-white/20 flex flex-col">
          <CardHeader className="pb-2 border-b">
            <CardTitle className="text-sm flex items-center gap-2"><HiOutlineSparkles className="h-4 w-4 text-primary" /> Analytics Assistant</CardTitle>
          </CardHeader>
          <ScrollArea className="flex-1 max-h-[340px] p-4">
            <div className="space-y-4">
              {chatMessages.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <HiOutlineSparkles className="h-8 w-8 mx-auto mb-2 opacity-40" />
                  <p className="text-sm">Ask me anything about your gym data!</p>
                  <div className="mt-3 space-y-1">
                    {['How many members are expiring this month?', 'What is our most popular plan?', 'Show attendance trends'].map(q => (
                      <Button key={q} variant="ghost" size="sm" className="text-xs w-full justify-start" onClick={() => { setChatInput(q) }}>{q}</Button>
                    ))}
                  </div>
                </div>
              )}
              {chatMessages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-secondary'}`}>
                    {msg.role === 'assistant' ? renderMarkdown(msg.content) : msg.content}
                    {msg.role === 'assistant' && Array.isArray(msg.statistics) && msg.statistics.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {msg.statistics.map((s, si) => (
                          <div key={si} className="flex items-center justify-between text-xs bg-white/50 rounded px-2 py-1">
                            <span className="text-muted-foreground">{s?.label ?? ''}</span>
                            <span className="font-semibold">{s?.value ?? ''}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {msg.role === 'assistant' && Array.isArray(msg.insights) && msg.insights.length > 0 && (
                      <div className="mt-2"><p className="text-xs font-semibold mb-1">Insights:</p>{msg.insights.map((ins, ii) => <p key={ii} className="text-xs text-muted-foreground">- {ins}</p>)}</div>
                    )}
                    {msg.role === 'assistant' && Array.isArray(msg.recommendations) && msg.recommendations.length > 0 && (
                      <div className="mt-2"><p className="text-xs font-semibold mb-1">Recommendations:</p>{msg.recommendations.map((rec, ri) => <p key={ri} className="text-xs text-muted-foreground">- {rec}</p>)}</div>
                    )}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex justify-start"><div className="bg-secondary rounded-xl px-3 py-2 space-y-1.5"><Skeleton className="h-3 w-40" /><Skeleton className="h-3 w-32" /><Skeleton className="h-3 w-24" /></div></div>
              )}
              {chatError && !chatLoading && (
                <div className="flex items-center gap-2 text-xs text-destructive"><FiAlertCircle className="h-3 w-3" />{chatError}</div>
              )}
            </div>
          </ScrollArea>
          <div className="p-3 border-t flex gap-2">
            <Input value={chatInput} onChange={e => setChatInput(e.target.value)} placeholder="Ask about your gym data..." className="text-sm" onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleChatSend() } }} />
            <Button size="sm" onClick={handleChatSend} disabled={chatLoading || !chatInput.trim()} className="px-3"><FiSend className="h-4 w-4" /></Button>
          </div>
        </Card>
      )}
    </div>
  )
}
