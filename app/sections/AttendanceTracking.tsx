'use client'

import React, { useState, useMemo, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { FiCalendar, FiCheck, FiX, FiUsers } from 'react-icons/fi'
import { type Member, type AttendanceRecord, MOCK_ATTENDANCE } from './mockData'

interface AttendanceTrackingProps {
  showSample: boolean;
  members: Member[];
}

export default function AttendanceTracking({ showSample, members }: AttendanceTrackingProps) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined)
  const [attendance, setAttendance] = useState<Record<string, boolean>>({})
  const [view, setView] = useState<'mark' | 'history'>('mark')
  const [dateStr, setDateStr] = useState('')

  useEffect(() => {
    const now = new Date()
    setSelectedDate(now)
    setDateStr(now.toISOString().slice(0, 10))
  }, [])

  useEffect(() => {
    if (!showSample || !dateStr) return
    const activeMembers = members.filter(m => m.status !== 'expired')
    const initial: Record<string, boolean> = {}
    activeMembers.forEach(m => {
      const existing = MOCK_ATTENDANCE.find(a => a.memberId === m.id && a.date === dateStr)
      initial[m.id] = existing ? existing.present : false
    })
    setAttendance(initial)
  }, [showSample, members, dateStr])

  const activeMembers = useMemo(() => members.filter(m => m.status !== 'expired'), [members])
  const displayed = showSample ? activeMembers : []

  const presentCount = Object.values(attendance).filter(Boolean).length
  const absentCount = displayed.length - presentCount
  const percentage = displayed.length > 0 ? Math.round((presentCount / displayed.length) * 100) : 0

  const toggleAttendance = (memberId: string) => {
    setAttendance(prev => ({ ...prev, [memberId]: !prev[memberId] }))
  }

  const handleDateSelect = (date: Date | undefined) => {
    if (date) {
      setSelectedDate(date)
      setDateStr(date.toISOString().slice(0, 10))
    }
  }

  const historyDates = ['2026-02-28', '2026-02-27', '2026-02-26', '2026-02-25', '2026-02-24']
  const historyData = historyDates.map(d => ({
    date: d,
    present: showSample ? Math.floor(Math.random() * 5) + 8 : 0,
    total: displayed.length || 13,
  }))

  if (!showSample) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-20">
        <FiCalendar className="h-16 w-16 mb-4 opacity-30" />
        <h3 className="text-lg font-semibold mb-2">Attendance Tracking</h3>
        <p className="text-sm text-center max-w-md">Enable Sample Data to mark and track daily attendance for your gym members.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="gap-2"><FiCalendar className="h-4 w-4" />{dateStr || 'Select date'}</Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar mode="single" selected={selectedDate} onSelect={handleDateSelect} />
          </PopoverContent>
        </Popover>
        <Tabs value={view} onValueChange={v => setView(v as 'mark' | 'history')}>
          <TabsList><TabsTrigger value="mark">Mark</TabsTrigger><TabsTrigger value="history">History</TabsTrigger></TabsList>
        </Tabs>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="backdrop-blur-md bg-white/75 border-white/20">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-emerald-600">{presentCount}</p>
            <p className="text-xs text-muted-foreground">Present</p>
          </CardContent>
        </Card>
        <Card className="backdrop-blur-md bg-white/75 border-white/20">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-red-500">{absentCount}</p>
            <p className="text-xs text-muted-foreground">Absent</p>
          </CardContent>
        </Card>
        <Card className="backdrop-blur-md bg-white/75 border-white/20">
          <CardContent className="p-4">
            <p className="text-sm font-medium mb-1">{percentage}%</p>
            <Progress value={percentage} className="h-2" />
            <p className="text-xs text-muted-foreground mt-1">Attendance Rate</p>
          </CardContent>
        </Card>
      </div>

      {view === 'mark' ? (
        <Card className="backdrop-blur-md bg-white/75 border-white/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2"><FiUsers className="h-4 w-4" /> Members - {dateStr}</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="max-h-[400px]">
              <div className="space-y-2">
                {displayed.map(m => (
                  <div key={m.id} className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-secondary/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary">{m.name.split(' ').map(n => n[0]).join('')}</div>
                      <div>
                        <p className="text-sm font-medium">{m.name}</p>
                        <p className="text-xs text-muted-foreground">{m.planName}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={attendance[m.id] ? 'default' : 'destructive'} className="text-xs w-16 justify-center">
                        {attendance[m.id] ? <><FiCheck className="h-3 w-3 mr-1" />Present</> : <><FiX className="h-3 w-3 mr-1" />Absent</>}
                      </Badge>
                      <Switch checked={!!attendance[m.id]} onCheckedChange={() => toggleAttendance(m.id)} />
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      ) : (
        <Card className="backdrop-blur-md bg-white/75 border-white/20">
          <CardHeader className="pb-2"><CardTitle className="text-sm">Attendance History</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Present</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Rate</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {historyData.map(h => (
                  <TableRow key={h.date}>
                    <TableCell>{h.date}</TableCell>
                    <TableCell>{h.present}</TableCell>
                    <TableCell>{h.total}</TableCell>
                    <TableCell><Badge variant="outline">{h.total > 0 ? Math.round((h.present / h.total) * 100) : 0}%</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
