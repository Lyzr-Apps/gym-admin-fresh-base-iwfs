'use client'

import React, { useState } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { FiSearch, FiPlus, FiSettings, FiUsers, FiGrid } from 'react-icons/fi'
import { type GymInstance, MOCK_INSTANCES } from './mockData'

interface SuperAdminDashboardProps {
  showSample: boolean;
}

export default function SuperAdminDashboard({ showSample }: SuperAdminDashboardProps) {
  const [instances, setInstances] = useState<GymInstance[]>(MOCK_INSTANCES)
  const [selectedId, setSelectedId] = useState<string | null>(showSample ? 'g1' : null)
  const [searchTerm, setSearchTerm] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [newGym, setNewGym] = useState({ gymName: '', ownerName: '', ownerEmail: '', planTier: 'starter' as GymInstance['planTier'] })

  const displayed = showSample ? instances : []
  const filtered = displayed.filter(g => g.gymName.toLowerCase().includes(searchTerm.toLowerCase()) || g.ownerName.toLowerCase().includes(searchTerm.toLowerCase()))
  const selected = filtered.find(g => g.id === selectedId) ?? null

  const handleCreate = () => {
    const inst: GymInstance = {
      id: `g${Date.now()}`,
      gymName: newGym.gymName || 'New Gym',
      ownerName: newGym.ownerName || 'Owner',
      ownerEmail: newGym.ownerEmail || 'owner@gym.com',
      status: 'active',
      planTier: newGym.planTier,
      memberCount: 0,
      createdDate: new Date().toISOString().slice(0, 10),
      features: { attendance: true, notifications: newGym.planTier !== 'starter', analytics: newGym.planTier !== 'starter', excelExport: newGym.planTier === 'enterprise' },
      usageLimits: { members: newGym.planTier === 'starter' ? 100 : newGym.planTier === 'pro' ? 500 : 2000, emails: newGym.planTier === 'starter' ? 500 : newGym.planTier === 'pro' ? 5000 : 20000 },
    }
    setInstances(prev => [...prev, inst])
    setCreateOpen(false)
    setNewGym({ gymName: '', ownerName: '', ownerEmail: '', planTier: 'starter' })
  }

  const toggleFeature = (feature: keyof GymInstance['features']) => {
    if (!selected) return
    setInstances(prev => prev.map(g => g.id === selected.id ? { ...g, features: { ...g.features, [feature]: !g.features[feature] } } : g))
  }

  const toggleStatus = () => {
    if (!selected) return
    setInstances(prev => prev.map(g => g.id === selected.id ? { ...g, status: g.status === 'active' ? 'suspended' : 'active' } : g))
  }

  return (
    <div className="flex h-full gap-6">
      {/* Sidebar */}
      <div className="w-80 flex-shrink-0 flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input placeholder="Search gyms..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-9" />
          </div>
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-1"><FiPlus className="h-4 w-4" /> New</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Create Gym Instance</DialogTitle></DialogHeader>
              <div className="space-y-4 py-4">
                <div><Label>Gym Name</Label><Input value={newGym.gymName} onChange={e => setNewGym(prev => ({ ...prev, gymName: e.target.value }))} placeholder="FitZone Pro" /></div>
                <div><Label>Owner Name</Label><Input value={newGym.ownerName} onChange={e => setNewGym(prev => ({ ...prev, ownerName: e.target.value }))} placeholder="John Doe" /></div>
                <div><Label>Owner Email</Label><Input type="email" value={newGym.ownerEmail} onChange={e => setNewGym(prev => ({ ...prev, ownerEmail: e.target.value }))} placeholder="owner@gym.com" /></div>
                <div>
                  <Label>Plan Tier</Label>
                  <Select value={newGym.planTier} onValueChange={v => setNewGym(prev => ({ ...prev, planTier: v as GymInstance['planTier'] }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="starter">Starter</SelectItem>
                      <SelectItem value="pro">Pro</SelectItem>
                      <SelectItem value="enterprise">Enterprise</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter><Button onClick={handleCreate}>Create Instance</Button></DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <ScrollArea className="flex-1">
          <div className="space-y-2 pr-2">
            {!showSample && (
              <div className="text-center py-12 text-muted-foreground">
                <FiGrid className="h-10 w-10 mx-auto mb-3 opacity-40" />
                <p className="text-sm">Enable Sample Data to view gym instances</p>
              </div>
            )}
            {filtered.map(g => (
              <Card key={g.id} className={cn('cursor-pointer transition-all duration-200 hover:shadow-md backdrop-blur-md bg-white/75 border-white/20', selectedId === g.id && 'ring-2 ring-primary shadow-md')} onClick={() => setSelectedId(g.id)}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-semibold text-sm">{g.gymName}</h4>
                    <Badge variant={g.status === 'active' ? 'default' : 'destructive'} className="text-xs">{g.status}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{g.ownerName}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><FiUsers className="h-3 w-3" />{g.memberCount}</span>
                    <Badge variant="outline" className="text-xs capitalize">{g.planTier}</Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Detail Panel */}
      <div className="flex-1">
        {!selected ? (
          <div className="h-full flex items-center justify-center text-muted-foreground">
            <div className="text-center">
              <FiSettings className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">{showSample ? 'Select a gym instance to manage' : 'Enable Sample Data and select an instance'}</p>
            </div>
          </div>
        ) : (
          <ScrollArea className="h-full">
            <div className="space-y-6 pr-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">{selected.gymName}</h2>
                  <p className="text-sm text-muted-foreground">{selected.ownerName} - {selected.ownerEmail}</p>
                </div>
                <Button variant={selected.status === 'active' ? 'destructive' : 'default'} size="sm" onClick={toggleStatus}>
                  {selected.status === 'active' ? 'Suspend' : 'Activate'}
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <Card className="backdrop-blur-md bg-white/75 border-white/20"><CardContent className="p-4 text-center"><p className="text-2xl font-bold">{selected.memberCount}</p><p className="text-xs text-muted-foreground">Members</p></CardContent></Card>
                <Card className="backdrop-blur-md bg-white/75 border-white/20"><CardContent className="p-4 text-center"><p className="text-2xl font-bold capitalize">{selected.planTier}</p><p className="text-xs text-muted-foreground">Plan Tier</p></CardContent></Card>
                <Card className="backdrop-blur-md bg-white/75 border-white/20"><CardContent className="p-4 text-center"><p className="text-2xl font-bold">{selected.createdDate}</p><p className="text-xs text-muted-foreground">Created</p></CardContent></Card>
              </div>

              <Card className="backdrop-blur-md bg-white/75 border-white/20">
                <CardHeader><CardTitle className="text-base">Feature Toggles</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  {(['attendance', 'notifications', 'analytics', 'excelExport'] as const).map(f => (
                    <div key={f} className="flex items-center justify-between">
                      <Label className="capitalize">{f === 'excelExport' ? 'Excel Export' : f}</Label>
                      <Switch checked={selected.features[f]} onCheckedChange={() => toggleFeature(f)} />
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="backdrop-blur-md bg-white/75 border-white/20">
                <CardHeader><CardTitle className="text-base">Usage Limits</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span>Max Members</span><Badge variant="outline">{selected.usageLimits.members}</Badge>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between text-sm">
                    <span>Monthly Emails</span><Badge variant="outline">{selected.usageLimits.emails}</Badge>
                  </div>
                </CardContent>
              </Card>

              <Card className="backdrop-blur-md bg-white/75 border-white/20">
                <CardHeader><CardTitle className="text-base">Change Plan Tier</CardTitle></CardHeader>
                <CardContent>
                  <Select value={selected.planTier} onValueChange={v => setInstances(prev => prev.map(g => g.id === selected.id ? { ...g, planTier: v as GymInstance['planTier'] } : g))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="starter">Starter</SelectItem>
                      <SelectItem value="pro">Pro</SelectItem>
                      <SelectItem value="enterprise">Enterprise</SelectItem>
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>
            </div>
          </ScrollArea>
        )}
      </div>
    </div>
  )
}
