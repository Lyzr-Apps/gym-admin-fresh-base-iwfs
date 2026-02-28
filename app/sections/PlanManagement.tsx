'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { FiPlus, FiEdit, FiTrash, FiDollarSign, FiUsers, FiClock, FiCreditCard } from 'react-icons/fi'
import { type GymPlan, type Member } from './mockData'

interface PlanManagementProps {
  showSample: boolean;
  plans: GymPlan[];
  members: Member[];
  onPlansChange: (plans: GymPlan[]) => void;
}

export default function PlanManagement({ showSample, plans, members, onPlansChange }: PlanManagementProps) {
  const [createOpen, setCreateOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState({ name: '', duration: '1', price: '', description: '' })

  const displayed = showSample ? plans : []

  const getMemberCount = (planId: string) => members.filter(m => m.planId === planId).length

  const handleCreate = () => {
    const newPlan: GymPlan = {
      id: `p${Date.now()}`,
      name: form.name || 'New Plan',
      duration: `${form.duration} Month${parseInt(form.duration) > 1 ? 's' : ''}`,
      durationMonths: parseInt(form.duration),
      price: parseFloat(form.price) || 0,
      description: form.description || 'Plan description',
      activeMembers: 0,
    }
    onPlansChange([...plans, newPlan])
    setCreateOpen(false)
    setForm({ name: '', duration: '1', price: '', description: '' })
  }

  const handleEdit = () => {
    if (!editId) return
    onPlansChange(plans.map(p => p.id === editId ? {
      ...p,
      name: form.name || p.name,
      duration: `${form.duration} Month${parseInt(form.duration) > 1 ? 's' : ''}`,
      durationMonths: parseInt(form.duration),
      price: parseFloat(form.price) || p.price,
      description: form.description || p.description,
    } : p))
    setEditId(null)
    setForm({ name: '', duration: '1', price: '', description: '' })
  }

  const handleDelete = (id: string) => {
    onPlansChange(plans.filter(p => p.id !== id))
  }

  const startEdit = (p: GymPlan) => {
    setForm({ name: p.name, duration: String(p.durationMonths), price: String(p.price), description: p.description })
    setEditId(p.id)
  }

  const planForm = (
    <div className="space-y-4 py-4">
      <div><Label>Plan Name</Label><Input value={form.name} onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))} placeholder="Premium Monthly" /></div>
      <div>
        <Label>Duration</Label>
        <Select value={form.duration} onValueChange={v => setForm(prev => ({ ...prev, duration: v }))}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="1">1 Month</SelectItem>
            <SelectItem value="3">3 Months</SelectItem>
            <SelectItem value="6">6 Months</SelectItem>
            <SelectItem value="12">12 Months</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div><Label>Price ($)</Label><Input type="number" value={form.price} onChange={e => setForm(prev => ({ ...prev, price: e.target.value }))} placeholder="49" /></div>
      <div><Label>Description</Label><Textarea value={form.description} onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))} placeholder="Describe what is included..." rows={3} /></div>
    </div>
  )

  if (!showSample) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-20">
        <FiCreditCard className="h-16 w-16 mb-4 opacity-30" />
        <h3 className="text-lg font-semibold mb-2">Plan Management</h3>
        <p className="text-sm text-center max-w-md">Enable Sample Data to create and manage gym membership plans. Configure pricing, duration, and features for each plan.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Membership Plans</h3>
        <Button size="sm" onClick={() => { setForm({ name: '', duration: '1', price: '', description: '' }); setCreateOpen(true) }} className="gap-1"><FiPlus className="h-4 w-4" /> Create Plan</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {displayed.map(plan => {
          const count = getMemberCount(plan.id)
          return (
            <Card key={plan.id} className="backdrop-blur-md bg-white/75 border-white/20 hover:shadow-lg transition-all duration-300">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{plan.name}</CardTitle>
                  <div className="flex gap-1">
                    <Button size="sm" variant="ghost" onClick={() => startEdit(plan)}><FiEdit className="h-3.5 w-3.5" /></Button>
                    <Button size="sm" variant="ghost" onClick={() => handleDelete(plan.id)}><FiTrash className="h-3.5 w-3.5 text-destructive" /></Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pb-3">
                <div className="flex items-baseline gap-1 mb-3">
                  <span className="text-3xl font-bold">${plan.price}</span>
                  <span className="text-sm text-muted-foreground">/ {plan.duration.toLowerCase()}</span>
                </div>
                <p className="text-sm text-muted-foreground mb-3">{plan.description}</p>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><FiClock className="h-3 w-3" />{plan.duration}</span>
                  <span className="flex items-center gap-1"><FiUsers className="h-3 w-3" />{count} active</span>
                </div>
              </CardContent>
              <CardFooter className="pt-0">
                <Badge variant="outline" className="text-xs">{count} member{count !== 1 ? 's' : ''} enrolled</Badge>
              </CardFooter>
            </Card>
          )
        })}
      </div>

      {/* Create Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Create New Plan</DialogTitle></DialogHeader>
          {planForm}
          <DialogFooter><Button onClick={handleCreate}>Create Plan</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editId} onOpenChange={v => { if (!v) setEditId(null) }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Plan</DialogTitle></DialogHeader>
          {planForm}
          <DialogFooter><Button onClick={handleEdit}>Save Changes</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
