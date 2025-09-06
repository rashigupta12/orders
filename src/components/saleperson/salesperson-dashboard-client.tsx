// src/app/dashboard/salesperson-dashboard-client.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { JWTPayload } from '@/lib/auth'

interface SalespersonDashboardClientProps {
  user: JWTPayload
}

export default function SalespersonDashboardClient({ user }: SalespersonDashboardClientProps) {
  const [activeTab, setActiveTab] = useState('orders')
  const [createCustomerForm, setCreateCustomerForm] = useState({
    name: '',
    address: '',
    phoneNumber: '',
    email: '',
    notes: ''
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', content: '' })
  const router = useRouter()

  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage({ type: '', content: '' })

    try {
      const response = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(createCustomerForm)
      })

      const data = await response.json()

      if (response.ok) {
        setMessage({ type: 'success', content: 'Customer created successfully!' })
        setCreateCustomerForm({
          name: '',
          address: '',
          phoneNumber: '',
          email: '',
          notes: ''
        })
      } else {
        setMessage({ type: 'error', content: data.error || 'Failed to create customer' })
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
      router.push('/login')
      router.refresh()
    } catch (err) {
      console.error('Logout error:', err)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold">Salesperson Dashboard</h1>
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
            variant={activeTab === 'orders' ? 'default' : 'outline'}
            onClick={() => setActiveTab('orders')}
          >
            My Orders
          </Button>
          <Button 
            variant={activeTab === 'create-order' ? 'default' : 'outline'}
            onClick={() => setActiveTab('create-order')}
          >
            Create Order
          </Button>
          <Button 
            variant={activeTab === 'customers' ? 'default' : 'outline'}
            onClick={() => setActiveTab('customers')}
          >
            Manage Customers
          </Button>
          <Button 
            variant={activeTab === 'create-customer' ? 'default' : 'outline'}
            onClick={() => setActiveTab('create-customer')}
          >
            Create Customer
          </Button>
        </div>

        {activeTab === 'orders' && (
          <Card>
            <CardHeader>
              <CardTitle>My Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <p>Your orders will be displayed here. Order management functionality will be implemented.</p>
            </CardContent>
          </Card>
        )}

        {activeTab === 'create-order' && (
          <Card>
            <CardHeader>
              <CardTitle>Create New Order</CardTitle>
            </CardHeader>
            <CardContent>
              <p>Order creation form will be implemented here.</p>
            </CardContent>
          </Card>
        )}

        {activeTab === 'customers' && (
          <Card>
            <CardHeader>
              <CardTitle>Customer Management</CardTitle>
            </CardHeader>
            <CardContent>
              <p>Customer list and management functionality will be implemented here.</p>
            </CardContent>
          </Card>
        )}

        {activeTab === 'create-customer' && (
          <Card>
            <CardHeader>
              <CardTitle>Create New Customer</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateCustomer} className="space-y-4 max-w-md">
                {message.content && (
                  <Alert variant={message.type === 'success' ? 'default' : 'destructive'}>
                    <AlertDescription>{message.content}</AlertDescription>
                  </Alert>
                )}
                
                <Input
                  placeholder="Customer Name"
                  value={createCustomerForm.name}
                  onChange={(e) => setCreateCustomerForm(prev => ({ ...prev, name: e.target.value }))}
                  required
                  disabled={loading}
                />
                
                <Textarea
                  placeholder="Address"
                  value={createCustomerForm.address}
                  onChange={(e) => setCreateCustomerForm(prev => ({ ...prev, address: e.target.value }))}
                  disabled={loading}
                />
                
                <Input
                  placeholder="Phone Number"
                  value={createCustomerForm.phoneNumber}
                  onChange={(e) => setCreateCustomerForm(prev => ({ ...prev, phoneNumber: e.target.value }))}
                  disabled={loading}
                />
                
                <Input
                  type="email"
                  placeholder="Email (optional)"
                  value={createCustomerForm.email}
                  onChange={(e) => setCreateCustomerForm(prev => ({ ...prev, email: e.target.value }))}
                  disabled={loading}
                />
                
                <Textarea
                  placeholder="Notes (optional)"
                  value={createCustomerForm.notes}
                  onChange={(e) => setCreateCustomerForm(prev => ({ ...prev, notes: e.target.value }))}
                  disabled={loading}
                />
                
                <Button type="submit" disabled={loading}>
                  {loading ? 'Creating...' : 'Create Customer'}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}