'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { FiUsers, FiCalendar, FiActivity, FiClock, FiUserPlus, FiSend, FiTrendingUp } from 'react-icons/fi'
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from 'recharts'
import { type Member, type GymPlan, CHART_COLORS, ATTENDANCE_TREND } from './mockData'

interface GymDashboardProps {
  showSample: boolean;
  members: Member[];
  plans: GymPlan[];
  onQuickAction: (action: string) => void;
}

export default function GymDashboard({ showSample, members, plans, onQuickAction }: GymDashboardProps) {
  const activeMembers = members.filter(m => m.status === 'active').length
  const expiringMembers = members.filter(m => m.status === 'expiring').length
  const activePlans = plans.length
  const todayAttendance = showSample ? 10 : 0

  const planDistribution = plans.map(p => ({
    name: p.name.split(' ')[0],
    value: members.filter(m => m.planId === p.id).length,
  })).filter(p => p.value > 0)

  const expirationTimeline = [
    { period: 'This Week', count: expiringMembers },
    { period: 'Next Week', count: showSample ? 2 : 0 },
    { period: '2 Weeks', count: showSample ? 1 : 0 },
    { period: '3 Weeks', count: showSample ? 3 : 0 },
    { period: 'Month+', count: showSample ? 4 : 0 },
  ]

  const stats = [
    { label: 'Total Members', value: members.length, icon: FiUsers, color: 'text-emerald-600' },
    { label: 'Active Plans', value: activePlans, icon: FiActivity, color: 'text-amber-500' },
    { label: 'Expiring This Week', value: expiringMembers, icon: FiClock, color: 'text-red-500' },
    { label: "Today's Attendance", value: todayAttendance, icon: FiCalendar, color: 'text-blue-500' },
  ]

  if (!showSample) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-20">
        <FiTrendingUp className="h-16 w-16 mb-4 opacity-30" />
        <h3 className="text-lg font-semibold mb-2">Dashboard Overview</h3>
        <p className="text-sm text-center max-w-md">Enable Sample Data to see your gym statistics, charts, and quick actions. Your dashboard will display member counts, attendance trends, and plan distribution.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <Card key={s.label} className="backdrop-blur-md bg-white/75 border-white/20 hover:shadow-lg transition-all duration-300">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
                  <p className="text-3xl font-bold">{s.value}</p>
                </div>
                <div className={`p-3 rounded-xl bg-secondary ${s.color}`}>
                  <s.icon className="h-5 w-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-1 backdrop-blur-md bg-white/75 border-white/20">
          <CardHeader className="pb-2"><CardTitle className="text-sm">Plan Expiration Timeline</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={expirationTimeline}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(160,28%,88%)" />
                <XAxis dataKey="period" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <RechartsTooltip />
                <Bar dataKey="count" fill={CHART_COLORS[0]} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-1 backdrop-blur-md bg-white/75 border-white/20">
          <CardHeader className="pb-2"><CardTitle className="text-sm">Weekly Attendance Trend</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={ATTENDANCE_TREND}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(160,28%,88%)" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <RechartsTooltip />
                <Line type="monotone" dataKey="count" stroke={CHART_COLORS[3]} strokeWidth={2} dot={{ fill: CHART_COLORS[3], r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-1 backdrop-blur-md bg-white/75 border-white/20">
          <CardHeader className="pb-2"><CardTitle className="text-sm">Plan Distribution</CardTitle></CardHeader>
          <CardContent className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={planDistribution} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={3}>
                  {planDistribution.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="backdrop-blur-md bg-white/75 border-white/20">
        <CardHeader className="pb-2"><CardTitle className="text-sm">Quick Actions</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button size="sm" onClick={() => onQuickAction('members')} className="gap-2"><FiUserPlus className="h-4 w-4" /> Add Member</Button>
            <Button size="sm" variant="outline" onClick={() => onQuickAction('attendance')} className="gap-2"><FiCalendar className="h-4 w-4" /> Mark Attendance</Button>
            <Button size="sm" variant="outline" onClick={() => onQuickAction('notifications')} className="gap-2"><FiSend className="h-4 w-4" /> Send Notification</Button>
          </div>
        </CardContent>
      </Card>

      {/* Recent Members */}
      <Card className="backdrop-blur-md bg-white/75 border-white/20">
        <CardHeader className="pb-2"><CardTitle className="text-sm">Recent Members</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {members.slice(0, 5).map(m => (
              <div key={m.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary">{m.name.split(' ').map(n => n[0]).join('')}</div>
                  <div>
                    <p className="text-sm font-medium">{m.name}</p>
                    <p className="text-xs text-muted-foreground">{m.planName}</p>
                  </div>
                </div>
                <Badge variant={m.status === 'active' ? 'default' : m.status === 'expiring' ? 'secondary' : 'destructive'} className="text-xs">{m.status}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
