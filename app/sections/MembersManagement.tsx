'use client'

import React, { useState, useMemo } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ScrollArea } from '@/components/ui/scroll-area'
import { FiSearch, FiPlus, FiEdit, FiTrash, FiDownload, FiUsers, FiFilter } from 'react-icons/fi'
import { type Member, type GymPlan, exportToCSV } from './mockData'

interface MembersManagementProps {
  showSample: boolean;
  members: Member[];
  plans: GymPlan[];
  onMembersChange: (members: Member[]) => void;
}

export default function MembersManagement({ showSample, members, plans, onMembersChange }: MembersManagementProps) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [planFilter, setPlanFilter] = useState('all')
  const [sortField, setSortField] = useState<'name' | 'expiryDate'>('name')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [addOpen, setAddOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [detailId, setDetailId] = useState<string | null>(null)
  const [form, setForm] = useState({ name: '', email: '', phone: '', planId: 'p1' })

  const displayed = showSample ? members : []

  const filtered = useMemo(() => {
    let result = [...displayed]
    if (search) result = result.filter(m => m.name.toLowerCase().includes(search.toLowerCase()) || m.email.toLowerCase().includes(search.toLowerCase()))
    if (statusFilter !== 'all') result = result.filter(m => m.status === statusFilter)
    if (planFilter !== 'all') result = result.filter(m => m.planId === planFilter)
    result.sort((a, b) => {
      const cmp = sortField === 'name' ? a.name.localeCompare(b.name) : a.expiryDate.localeCompare(b.expiryDate)
      return sortDir === 'asc' ? cmp : -cmp
    })
    return result
  }, [displayed, search, statusFilter, planFilter, sortField, sortDir])

  const handleAdd = () => {
    const plan = plans.find(p => p.id === form.planId)
    const newMember: Member = {
      id: `m${Date.now()}`,
      name: form.name || 'New Member',
      email: form.email || 'member@email.com',
      phone: form.phone || '+91-0000000000',
      planId: form.planId,
      planName: plan?.name ?? 'Basic Monthly',
      status: 'active',
      startDate: new Date().toISOString().slice(0, 10),
      expiryDate: new Date(Date.now() + (plan?.durationMonths ?? 1) * 30 * 86400000).toISOString().slice(0, 10),
      joinedDate: new Date().toISOString().slice(0, 10),
    }
    onMembersChange([...members, newMember])
    setAddOpen(false)
    setForm({ name: '', email: '', phone: '', planId: 'p1' })
  }

  const handleEdit = () => {
    if (!editId) return
    const plan = plans.find(p => p.id === form.planId)
    onMembersChange(members.map(m => m.id === editId ? { ...m, name: form.name || m.name, email: form.email || m.email, phone: form.phone || m.phone, planId: form.planId, planName: plan?.name ?? m.planName } : m))
    setEditId(null)
    setForm({ name: '', email: '', phone: '', planId: 'p1' })
  }

  const handleDelete = (id: string) => {
    onMembersChange(members.filter(m => m.id !== id))
  }

  const startEdit = (m: Member) => {
    setForm({ name: m.name, email: m.email, phone: m.phone, planId: m.planId })
    setEditId(m.id)
  }

  const detailMember = members.find(m => m.id === detailId)

  const toggleSort = (field: 'name' | 'expiryDate') => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortField(field); setSortDir('asc') }
  }

  const memberFormFields = (
    <div className="space-y-4 py-4">
      <div><Label>Full Name</Label><Input value={form.name} onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))} placeholder="Arun Sharma" /></div>
      <div><Label>Email</Label><Input type="email" value={form.email} onChange={e => setForm(prev => ({ ...prev, email: e.target.value }))} placeholder="arun@email.com" /></div>
      <div><Label>Phone</Label><Input value={form.phone} onChange={e => setForm(prev => ({ ...prev, phone: e.target.value }))} placeholder="+91-9876543210" /></div>
      <div>
        <Label>Plan</Label>
        <Select value={form.planId} onValueChange={v => setForm(prev => ({ ...prev, planId: v }))}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>{plans.map(p => <SelectItem key={p.id} value={p.id}>{p.name} - ${p.price}/mo</SelectItem>)}</SelectContent>
        </Select>
      </div>
    </div>
  )

  if (!showSample) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-20">
        <FiUsers className="h-16 w-16 mb-4 opacity-30" />
        <h3 className="text-lg font-semibold mb-2">Members Management</h3>
        <p className="text-sm text-center max-w-md">Enable Sample Data to view and manage gym members. You can add, edit, search, filter, and export member data.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input placeholder="Search members..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[130px]"><FiFilter className="h-3 w-3 mr-1" /><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="expiring">Expiring</SelectItem>
            <SelectItem value="expired">Expired</SelectItem>
          </SelectContent>
        </Select>
        <Select value={planFilter} onValueChange={setPlanFilter}>
          <SelectTrigger className="w-[160px]"><SelectValue placeholder="Plan" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Plans</SelectItem>
            {plans.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button size="sm" onClick={() => { setForm({ name: '', email: '', phone: '', planId: 'p1' }); setAddOpen(true) }} className="gap-1"><FiPlus className="h-4 w-4" /> Add Member</Button>
        <Button size="sm" variant="outline" onClick={() => exportToCSV(filtered.map(m => ({ Name: m.name, Email: m.email, Phone: m.phone, Plan: m.planName, Status: m.status, Start: m.startDate, Expiry: m.expiryDate })), 'members-export')} className="gap-1"><FiDownload className="h-4 w-4" /> Export</Button>
      </div>

      {/* Table */}
      <Card className="backdrop-blur-md bg-white/75 border-white/20">
        <ScrollArea className="w-full">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="cursor-pointer" onClick={() => toggleSort('name')}>Name {sortField === 'name' ? (sortDir === 'asc' ? '↑' : '↓') : ''}</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="cursor-pointer" onClick={() => toggleSort('expiryDate')}>Expiry {sortField === 'expiryDate' ? (sortDir === 'asc' ? '↑' : '↓') : ''}</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(m => (
                <TableRow key={m.id} className="cursor-pointer hover:bg-secondary/50" onClick={() => setDetailId(m.id)}>
                  <TableCell className="font-medium">{m.name}</TableCell>
                  <TableCell className="text-sm">{m.email}</TableCell>
                  <TableCell className="text-sm">{m.phone}</TableCell>
                  <TableCell><Badge variant="outline" className="text-xs">{m.planName.split(' ')[0]}</Badge></TableCell>
                  <TableCell><Badge variant={m.status === 'active' ? 'default' : m.status === 'expiring' ? 'secondary' : 'destructive'} className="text-xs">{m.status}</Badge></TableCell>
                  <TableCell className="text-sm">{m.expiryDate}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button size="sm" variant="ghost" onClick={e => { e.stopPropagation(); startEdit(m) }}><FiEdit className="h-3.5 w-3.5" /></Button>
                      <Button size="sm" variant="ghost" onClick={e => { e.stopPropagation(); handleDelete(m.id) }}><FiTrash className="h-3.5 w-3.5 text-destructive" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
        <div className="px-4 py-3 border-t text-xs text-muted-foreground">Showing {filtered.length} of {displayed.length} members</div>
      </Card>

      {/* Add Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add New Member</DialogTitle></DialogHeader>
          {memberFormFields}
          <DialogFooter><Button onClick={handleAdd}>Add Member</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editId} onOpenChange={v => { if (!v) setEditId(null) }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Member</DialogTitle></DialogHeader>
          {memberFormFields}
          <DialogFooter><Button onClick={handleEdit}>Save Changes</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={!!detailId} onOpenChange={v => { if (!v) setDetailId(null) }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Member Details</DialogTitle></DialogHeader>
          {detailMember && (
            <div className="space-y-3 py-4">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center text-lg font-bold text-primary">{detailMember.name.split(' ').map(n => n[0]).join('')}</div>
                <div>
                  <h3 className="font-semibold text-lg">{detailMember.name}</h3>
                  <p className="text-sm text-muted-foreground">{detailMember.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><Label className="text-muted-foreground text-xs">Phone</Label><p>{detailMember.phone}</p></div>
                <div><Label className="text-muted-foreground text-xs">Plan</Label><p>{detailMember.planName}</p></div>
                <div><Label className="text-muted-foreground text-xs">Status</Label><Badge variant={detailMember.status === 'active' ? 'default' : detailMember.status === 'expiring' ? 'secondary' : 'destructive'}>{detailMember.status}</Badge></div>
                <div><Label className="text-muted-foreground text-xs">Joined</Label><p>{detailMember.joinedDate}</p></div>
                <div><Label className="text-muted-foreground text-xs">Start Date</Label><p>{detailMember.startDate}</p></div>
                <div><Label className="text-muted-foreground text-xs">Expiry Date</Label><p>{detailMember.expiryDate}</p></div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
