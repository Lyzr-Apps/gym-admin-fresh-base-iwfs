'use client'

import React, { useState } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { FiUsers, FiCalendar, FiBell, FiBarChart2, FiGrid, FiActivity, FiCreditCard } from 'react-icons/fi'
import { HiOutlineSparkles } from 'react-icons/hi'
import SuperAdminDashboard from './sections/SuperAdminDashboard'
import GymDashboard from './sections/GymDashboard'
import MembersManagement from './sections/MembersManagement'
import AttendanceTracking from './sections/AttendanceTracking'
import PlanManagement from './sections/PlanManagement'
import NotificationsCampaigns from './sections/NotificationsCampaigns'
import AnalyticsReports from './sections/AnalyticsReports'
import { MOCK_MEMBERS, MOCK_PLANS, type Member, type GymPlan } from './sections/mockData'

const AGENTS = [
  { id: '69a2c636f4fdb137b54567e1', name: 'Email Campaign Agent', purpose: 'Sends personalized bulk email campaigns to gym members' },
  { id: '69a2c636235ba026f0ab6121', name: 'Expiration Alert Agent', purpose: 'Sends renewal reminders to members with expiring plans' },
  { id: '69a2c61821bc5fff54108a8a', name: 'Analytics Assistant', purpose: 'Answers natural language questions about gym analytics' },
]

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default function Page() {
  const [panel, setPanel] = useState<'admin' | 'owner'>('owner')
  const [activeTab, setActiveTab] = useState('dashboard')
  const [showSample, setShowSample] = useState(false)
  const [members, setMembers] = useState<Member[]>(MOCK_MEMBERS)
  const [plans, setPlans] = useState<GymPlan[]>(MOCK_PLANS)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  const handleQuickAction = (action: string) => {
    setActiveTab(action)
  }

  const onAgentStart = (id: string) => setActiveAgentId(id)
  const onAgentEnd = () => setActiveAgentId(null)

  const ownerTabs = [
    { value: 'dashboard', label: 'Dashboard', icon: FiGrid },
    { value: 'members', label: 'Members', icon: FiUsers },
    { value: 'attendance', label: 'Attendance', icon: FiCalendar },
    { value: 'plans', label: 'Plans', icon: FiCreditCard },
    { value: 'analytics', label: 'Analytics', icon: FiBarChart2 },
    { value: 'notifications', label: 'Notifications', icon: FiBell },
  ]

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground font-sans">
        {/* Top Header */}
        <header className="border-b bg-white/60 backdrop-blur-md sticky top-0 z-40">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <FiActivity className="h-4 w-4 text-primary-foreground" />
              </div>
              <h1 className="text-lg font-bold tracking-tight">GymSaaS</h1>
              <Badge variant="outline" className="text-xs hidden sm:inline-flex">{panel === 'admin' ? 'Super Admin' : 'Gym Owner'}</Badge>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
                <Switch id="sample-toggle" checked={showSample} onCheckedChange={setShowSample} />
              </div>
              <Separator orientation="vertical" className="h-6" />
              <div className="flex items-center gap-2 bg-secondary rounded-lg p-0.5">
                <Button size="sm" variant={panel === 'owner' ? 'default' : 'ghost'} className="text-xs h-7 px-3" onClick={() => setPanel('owner')}>Gym Owner</Button>
                <Button size="sm" variant={panel === 'admin' ? 'default' : 'ghost'} className="text-xs h-7 px-3" onClick={() => setPanel('admin')}>Super Admin</Button>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6">
          {panel === 'admin' ? (
            <div className="min-h-[calc(100vh-8rem)]">
              <div className="mb-4">
                <h2 className="text-xl font-bold">Super Admin Dashboard</h2>
                <p className="text-sm text-muted-foreground">Manage gym instances, features, and billing tiers</p>
              </div>
              <SuperAdminDashboard showSample={showSample} />
            </div>
          ) : (
            <div>
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="mb-6 flex-wrap h-auto gap-1 bg-white/60 backdrop-blur-md p-1">
                  {ownerTabs.map(t => (
                    <TabsTrigger key={t.value} value={t.value} className="gap-1.5 text-xs sm:text-sm">
                      <t.icon className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">{t.label}</span>
                    </TabsTrigger>
                  ))}
                </TabsList>

                <TabsContent value="dashboard">
                  <GymDashboard showSample={showSample} members={members} plans={plans} onQuickAction={handleQuickAction} />
                </TabsContent>
                <TabsContent value="members">
                  <MembersManagement showSample={showSample} members={members} plans={plans} onMembersChange={setMembers} />
                </TabsContent>
                <TabsContent value="attendance">
                  <AttendanceTracking showSample={showSample} members={members} />
                </TabsContent>
                <TabsContent value="plans">
                  <PlanManagement showSample={showSample} plans={plans} members={members} onPlansChange={setPlans} />
                </TabsContent>
                <TabsContent value="analytics">
                  <AnalyticsReports showSample={showSample} members={members} plans={plans} activeAgentId={activeAgentId} onAgentStart={onAgentStart} onAgentEnd={onAgentEnd} />
                </TabsContent>
                <TabsContent value="notifications">
                  <NotificationsCampaigns showSample={showSample} members={members} activeAgentId={activeAgentId} onAgentStart={onAgentStart} onAgentEnd={onAgentEnd} />
                </TabsContent>
              </Tabs>
            </div>
          )}

          {/* Agent Status */}
          <Card className="mt-8 backdrop-blur-md bg-white/75 border-white/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <HiOutlineSparkles className="h-4 w-4 text-primary" /> AI Agents
                {activeAgentId && <Badge className="text-xs animate-pulse ml-2">Processing</Badge>}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {AGENTS.map(a => (
                  <div key={a.id} className={cn('flex items-center gap-3 p-3 rounded-lg border transition-all duration-300', activeAgentId === a.id ? 'border-primary bg-primary/5 shadow-sm' : 'border-border')}>
                    <div className={cn('h-2.5 w-2.5 rounded-full flex-shrink-0', activeAgentId === a.id ? 'bg-primary animate-pulse' : 'bg-muted-foreground/30')} />
                    <div className="min-w-0">
                      <p className="text-xs font-medium truncate">{a.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{a.purpose}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </ErrorBoundary>
  )
}
