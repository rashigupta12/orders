// src/app/admin/dashboard/admin-dashboard-client.tsx
'use client'

import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { JWTPayload } from '@/lib/auth'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

interface AdminDashboardClientProps {
  user: JWTPayload
}

export default function AdminDashboardClient({ user }: AdminDashboardClientProps) {
  const [activeTab, setActiveTab] = useState('create-salesperson')
  const [createSalespersonForm, setCreateSalespersonForm] = useState({
    username: '',
    email: '',
    fullName: '',
    phoneNumber: ''
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', content: '' })
  const router = useRouter()

  const handleCreateSalesperson = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage({ type: '', content: '' })

    try {
      const response = await fetch('/api/auth/admin/create-saleperson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(createSalespersonForm)
      })

      const data = await response.json()

      if (response.ok) {
        setMessage({ type: 'success', content: `Salesperson created successfully! Temporary password: ${data.tempPassword}` })
        setCreateSalespersonForm({ username: '', email: '', fullName: '', phoneNumber: '' })
      } else {
        setMessage({ type: 'error', content: data.error || 'Failed to create salesperson' })
      }
    } catch (err) {
      setMessage({ type: 'error', content: 'Network error. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      router.push('/admin/login')
      router.refresh()
    } catch (err) {
      console.error('Logout error:', err)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <div className="flex items-center gap-4">
            <span>Welcome, {user.username}</span>
            <Button onClick={handleLogout} variant="outline">
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-4">
        <div className="flex gap-4 mb-6">
          <Button 
            variant={activeTab === 'create-salesperson' ? 'default' : 'outline'}
            onClick={() => setActiveTab('create-salesperson')}
          >
            Create Salesperson
          </Button>
          <Button 
            variant={activeTab === 'manage-orders' ? 'default' : 'outline'}
            onClick={() => setActiveTab('manage-orders')}
          >
            Manage Orders
          </Button>
          <Button 
            variant={activeTab === 'customers' ? 'default' : 'outline'}
            onClick={() => setActiveTab('customers')}
          >
            Customer Management
          </Button>
          <Button 
            variant={activeTab === 'products' ? 'default' : 'outline'}
            onClick={() => setActiveTab('products')}
          >
            Product Management
          </Button>
        </div>

        {activeTab === 'create-salesperson' && (
          <Card>
            <CardHeader>
              <CardTitle>Create New Salesperson</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateSalesperson} className="space-y-4 max-w-md">
                {message.content && (
                  <Alert variant={message.type === 'success' ? 'default' : 'destructive'}>
                    <AlertDescription>{message.content}</AlertDescription>
                  </Alert>
                )}
                
                <Input
                  placeholder="Username"
                  value={createSalespersonForm.username}
                  onChange={(e) => setCreateSalespersonForm(prev => ({ ...prev, username: e.target.value }))}
                  required
                  disabled={loading}
                />
                
                <Input
                  type="email"
                  placeholder="Email"
                  value={createSalespersonForm.email}
                  onChange={(e) => setCreateSalespersonForm(prev => ({ ...prev, email: e.target.value }))}
                  required
                  disabled={loading}
                />
                
                <Input
                  placeholder="Full Name"
                  value={createSalespersonForm.fullName}
                  onChange={(e) => setCreateSalespersonForm(prev => ({ ...prev, fullName: e.target.value }))}
                  required
                  disabled={loading}
                />
                
                <Input
                  placeholder="Phone Number"
                  value={createSalespersonForm.phoneNumber}
                  onChange={(e) => setCreateSalespersonForm(prev => ({ ...prev, phoneNumber: e.target.value }))}
                  required
                  disabled={loading}
                />
                
                <Button type="submit" disabled={loading}>
                  {loading ? 'Creating...' : 'Create Salesperson'}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {activeTab === 'manage-orders' && (
          <Card>
            <CardHeader>
              <CardTitle>Order Management</CardTitle>
            </CardHeader>
            <CardContent>
              <p>Order management functionality will be implemented here.</p>
            </CardContent>
          </Card>
        )}

        {activeTab === 'customers' && (
          <Card>
            <CardHeader>
              <CardTitle>Customer Management</CardTitle>
            </CardHeader>
            <CardContent>
              <p>Customer management functionality will be implemented here.</p>
            </CardContent>
          </Card>
        )}

        {activeTab === 'products' && (
          <Card>
            <CardHeader>
              <CardTitle>Product Management</CardTitle>
            </CardHeader>
            <CardContent>
              <p>Product management functionality will be implemented here.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}