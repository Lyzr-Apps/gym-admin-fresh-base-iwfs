'use client'

import React, { useState } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { FiSend, FiBell, FiMail, FiCheck, FiX, FiAlertCircle } from 'react-icons/fi'
import { type Member, type NotificationHistory, MOCK_NOTIFICATION_HISTORY } from './mockData'

const EMAIL_CAMPAIGN_AGENT = '69a2c636f4fdb137b54567e1'
const EXPIRATION_ALERT_AGENT = '69a2c636235ba026f0ab6121'

interface CampaignResult {
  summary?: string;
  totalRecipients?: number;
  emailsSent?: number;
  emailsFailed?: number;
  details?: Array<{ recipientName?: string; recipientEmail?: string; status?: string; message?: string }>;
}

interface AlertResult {
  summary?: string;
  totalMembers?: number;
  remindersSent?: number;
  remindersFailed?: number;
  details?: Array<{ memberName?: string; memberEmail?: string; planName?: string; expiryDate?: string; status?: string; message?: string }>;
}

interface NotificationsCampaignsProps {
  showSample: boolean;
  members: Member[];
  activeAgentId: string | null;
  onAgentStart: (id: string) => void;
  onAgentEnd: () => void;
}

export default function NotificationsCampaigns({ showSample, members, activeAgentId, onAgentStart, onAgentEnd }: NotificationsCampaignsProps) {
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [recipientGroup, setRecipientGroup] = useState('all')
  const [campaignLoading, setCampaignLoading] = useState(false)
  const [campaignResult, setCampaignResult] = useState<CampaignResult | null>(null)
  const [campaignError, setCampaignError] = useState('')

  const [alertDays, setAlertDays] = useState('7')
  const [alertMessage, setAlertMessage] = useState('Your gym membership is expiring soon. Renew now to continue your fitness journey!')
  const [alertLoading, setAlertLoading] = useState(false)
  const [alertResult, setAlertResult] = useState<AlertResult | null>(null)
  const [alertError, setAlertError] = useState('')

  const getRecipients = () => {
    if (!showSample) return []
    if (recipientGroup === 'active') return members.filter(m => m.status === 'active')
    if (recipientGroup === 'expiring') return members.filter(m => m.status === 'expiring')
    return members
  }

  const getExpiringMembers = () => {
    if (!showSample) return []
    return members.filter(m => m.status === 'expiring' || m.status === 'expired')
  }

  const handleSendCampaign = async () => {
    if (!subject.trim() || !body.trim()) return
    setCampaignLoading(true)
    setCampaignResult(null)
    setCampaignError('')
    onAgentStart(EMAIL_CAMPAIGN_AGENT)
    try {
      const recipients = getRecipients().map(m => ({ name: m.name, email: m.email }))
      const message = JSON.stringify({ recipients, subject, body, gymName: 'FitZone Pro' })
      const result = await callAIAgent(message, EMAIL_CAMPAIGN_AGENT)
      if (result.success) {
        const data = result?.response?.result ?? {}
        setCampaignResult({
          summary: data?.summary ?? 'Campaign completed',
          totalRecipients: data?.totalRecipients ?? 0,
          emailsSent: data?.emailsSent ?? 0,
          emailsFailed: data?.emailsFailed ?? 0,
          details: Array.isArray(data?.details) ? data.details : [],
        })
      } else {
        setCampaignError(result?.error ?? 'Failed to send campaign')
      }
    } catch (err) {
      setCampaignError('An unexpected error occurred')
    } finally {
      setCampaignLoading(false)
      onAgentEnd()
    }
  }

  const handleSendAlerts = async () => {
    setAlertLoading(true)
    setAlertResult(null)
    setAlertError('')
    onAgentStart(EXPIRATION_ALERT_AGENT)
    try {
      const expiringMembers = getExpiringMembers().map(m => ({ name: m.name, email: m.email, planName: m.planName, expiryDate: m.expiryDate }))
      const message = JSON.stringify({ members: expiringMembers, gymName: 'FitZone Pro', renewalLink: 'https://gym.example.com/renew', customMessage: alertMessage })
      const result = await callAIAgent(message, EXPIRATION_ALERT_AGENT)
      if (result.success) {
        const data = result?.response?.result ?? {}
        setAlertResult({
          summary: data?.summary ?? 'Alerts sent',
          totalMembers: data?.totalMembers ?? 0,
          remindersSent: data?.remindersSent ?? 0,
          remindersFailed: data?.remindersFailed ?? 0,
          details: Array.isArray(data?.details) ? data.details : [],
        })
      } else {
        setAlertError(result?.error ?? 'Failed to send alerts')
      }
    } catch (err) {
      setAlertError('An unexpected error occurred')
    } finally {
      setAlertLoading(false)
      onAgentEnd()
    }
  }

  const history = showSample ? MOCK_NOTIFICATION_HISTORY : []

  if (!showSample) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-20">
        <FiBell className="h-16 w-16 mb-4 opacity-30" />
        <h3 className="text-lg font-semibold mb-2">Notifications & Campaigns</h3>
        <p className="text-sm text-center max-w-md">Enable Sample Data to compose email campaigns and send expiration alerts to your gym members using AI agents.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <Tabs defaultValue="campaign">
        <TabsList className="mb-4">
          <TabsTrigger value="campaign" className="gap-1"><FiMail className="h-3 w-3" /> Campaign</TabsTrigger>
          <TabsTrigger value="alerts" className="gap-1"><FiBell className="h-3 w-3" /> Expiration Alerts</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="campaign">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Composer */}
            <Card className="backdrop-blur-md bg-white/75 border-white/20">
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><FiMail className="h-4 w-4" /> Campaign Composer</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div><Label>Subject</Label><Input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Spring Fitness Challenge!" /></div>
                <div><Label>Message Body</Label><Textarea value={body} onChange={e => setBody(e.target.value)} placeholder="Write your campaign message..." rows={5} /></div>
                <div>
                  <Label>Recipient Group</Label>
                  <Select value={recipientGroup} onValueChange={setRecipientGroup}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Members ({members.length})</SelectItem>
                      <SelectItem value="active">Active Only ({members.filter(m => m.status === 'active').length})</SelectItem>
                      <SelectItem value="expiring">Expiring Soon ({members.filter(m => m.status === 'expiring').length})</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={handleSendCampaign} disabled={campaignLoading || !subject.trim() || !body.trim()} className="w-full gap-2">
                  {campaignLoading ? <><span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Sending...</> : <><FiSend className="h-4 w-4" /> Send Campaign</>}
                </Button>
              </CardContent>
            </Card>

            {/* Results */}
            <div className="space-y-4">
              {campaignLoading && (
                <Card className="backdrop-blur-md bg-white/75 border-white/20">
                  <CardContent className="p-6 space-y-3">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-20 w-full" />
                  </CardContent>
                </Card>
              )}
              {campaignError && (
                <Card className="border-destructive bg-destructive/5">
                  <CardContent className="p-4 flex items-center gap-3">
                    <FiAlertCircle className="h-5 w-5 text-destructive flex-shrink-0" />
                    <div><p className="text-sm font-medium text-destructive">Campaign Failed</p><p className="text-xs text-muted-foreground">{campaignError}</p></div>
                  </CardContent>
                </Card>
              )}
              {campaignResult && (
                <Card className="backdrop-blur-md bg-white/75 border-white/20 border-emerald-200">
                  <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><FiCheck className="h-4 w-4 text-emerald-600" /> Campaign Results</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm">{campaignResult.summary}</p>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="text-center p-2 bg-secondary rounded-lg"><p className="text-lg font-bold">{campaignResult.totalRecipients ?? 0}</p><p className="text-xs text-muted-foreground">Total</p></div>
                      <div className="text-center p-2 bg-emerald-50 rounded-lg"><p className="text-lg font-bold text-emerald-600">{campaignResult.emailsSent ?? 0}</p><p className="text-xs text-muted-foreground">Sent</p></div>
                      <div className="text-center p-2 bg-red-50 rounded-lg"><p className="text-lg font-bold text-red-500">{campaignResult.emailsFailed ?? 0}</p><p className="text-xs text-muted-foreground">Failed</p></div>
                    </div>
                    {Array.isArray(campaignResult.details) && campaignResult.details.length > 0 && (
                      <ScrollArea className="max-h-[200px]">
                        <div className="space-y-1">
                          {campaignResult.details.map((d, i) => (
                            <div key={i} className="flex items-center justify-between text-xs py-1.5 border-b border-border last:border-0">
                              <span>{d?.recipientName ?? 'Unknown'} ({d?.recipientEmail ?? ''})</span>
                              <Badge variant={d?.status === 'sent' ? 'default' : 'destructive'} className="text-xs">{d?.status ?? 'unknown'}</Badge>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="alerts">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="backdrop-blur-md bg-white/75 border-white/20">
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><FiBell className="h-4 w-4" /> Expiration Alert Settings</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Alert Window (days before expiry)</Label>
                  <Select value={alertDays} onValueChange={setAlertDays}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="3">3 Days</SelectItem>
                      <SelectItem value="7">7 Days</SelectItem>
                      <SelectItem value="14">14 Days</SelectItem>
                      <SelectItem value="30">30 Days</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div><Label>Message Template</Label><Textarea value={alertMessage} onChange={e => setAlertMessage(e.target.value)} rows={4} /></div>
                <div className="p-3 bg-secondary rounded-lg text-sm">
                  <p className="font-medium mb-1">Members to notify: {getExpiringMembers().length}</p>
                  {getExpiringMembers().slice(0, 3).map(m => (
                    <p key={m.id} className="text-xs text-muted-foreground">{m.name} - {m.planName} (expires {m.expiryDate})</p>
                  ))}
                </div>
                <Button onClick={handleSendAlerts} disabled={alertLoading || getExpiringMembers().length === 0} className="w-full gap-2">
                  {alertLoading ? <><span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Sending Alerts...</> : <><FiBell className="h-4 w-4" /> Auto-Notify Expiring</>}
                </Button>
              </CardContent>
            </Card>

            <div className="space-y-4">
              {alertLoading && (
                <Card className="backdrop-blur-md bg-white/75 border-white/20">
                  <CardContent className="p-6 space-y-3"><Skeleton className="h-4 w-3/4" /><Skeleton className="h-4 w-1/2" /><Skeleton className="h-20 w-full" /></CardContent>
                </Card>
              )}
              {alertError && (
                <Card className="border-destructive bg-destructive/5">
                  <CardContent className="p-4 flex items-center gap-3">
                    <FiAlertCircle className="h-5 w-5 text-destructive flex-shrink-0" />
                    <div><p className="text-sm font-medium text-destructive">Alert Failed</p><p className="text-xs text-muted-foreground">{alertError}</p></div>
                  </CardContent>
                </Card>
              )}
              {alertResult && (
                <Card className="backdrop-blur-md bg-white/75 border-white/20 border-emerald-200">
                  <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><FiCheck className="h-4 w-4 text-emerald-600" /> Alert Results</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm">{alertResult.summary}</p>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="text-center p-2 bg-secondary rounded-lg"><p className="text-lg font-bold">{alertResult.totalMembers ?? 0}</p><p className="text-xs text-muted-foreground">Total</p></div>
                      <div className="text-center p-2 bg-emerald-50 rounded-lg"><p className="text-lg font-bold text-emerald-600">{alertResult.remindersSent ?? 0}</p><p className="text-xs text-muted-foreground">Sent</p></div>
                      <div className="text-center p-2 bg-red-50 rounded-lg"><p className="text-lg font-bold text-red-500">{alertResult.remindersFailed ?? 0}</p><p className="text-xs text-muted-foreground">Failed</p></div>
                    </div>
                    {Array.isArray(alertResult.details) && alertResult.details.length > 0 && (
                      <ScrollArea className="max-h-[200px]">
                        <div className="space-y-1">
                          {alertResult.details.map((d, i) => (
                            <div key={i} className="flex items-center justify-between text-xs py-1.5 border-b border-border last:border-0">
                              <div><span className="font-medium">{d?.memberName ?? 'Unknown'}</span><span className="text-muted-foreground ml-1">({d?.planName ?? ''} - exp {d?.expiryDate ?? ''})</span></div>
                              <Badge variant={d?.status === 'sent' ? 'default' : 'destructive'} className="text-xs">{d?.status ?? 'unknown'}</Badge>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="history">
          <Card className="backdrop-blur-md bg-white/75 border-white/20">
            <CardHeader className="pb-2"><CardTitle className="text-sm">Notification History</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Recipients</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {history.map(n => (
                    <TableRow key={n.id}>
                      <TableCell className="text-sm">{n.date}</TableCell>
                      <TableCell><Badge variant="outline" className="text-xs capitalize">{n.type}</Badge></TableCell>
                      <TableCell className="text-sm">{n.subject}</TableCell>
                      <TableCell className="text-sm">{n.recipientsCount}</TableCell>
                      <TableCell><Badge variant={n.status === 'sent' ? 'default' : n.status === 'partial' ? 'secondary' : 'destructive'} className="text-xs">{n.status}</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
