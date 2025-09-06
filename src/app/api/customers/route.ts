// src/app/api/customers/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { customers } from '@/db/schema'
import { requireAuth } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    // Check if user is authenticated
    await requireAuth()

    const { name, address, phoneNumber, email, notes } = await request.json()

    if (!name) {
      return NextResponse.json(
        { error: 'Customer name is required' },
        { status: 400 }
      )
    }

    // Create customer
    const newCustomer = await db
      .insert(customers)
      .values({
        name,
        address: address || null,
        phoneNumber: phoneNumber || null,
        email: email || null,
        notes: notes || null,
      })
      .returning()

    return NextResponse.json({
      success: true,
      customer: {
        id: newCustomer[0].id.toString(),
        name: newCustomer[0].name,
        address: newCustomer[0].address,
        phoneNumber: newCustomer[0].phoneNumber,
        email: newCustomer[0].email,
        notes: newCustomer[0].notes
      }
    })
  } catch (error) {
    console.error('Create customer error:', error)
    
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    // Check if user is authenticated
    await requireAuth()

    // Get all customers
    const allCustomers = await db.select().from(customers)

    return NextResponse.json({
      success: true,
      customers: allCustomers.map(customer => ({
        id: customer.id.toString(),
        name: customer.name,
        address: customer.address,
        phoneNumber: customer.phoneNumber,
        email: customer.email,
        notes: customer.notes,
        createdAt: customer.createdAt,
        updatedAt: customer.updatedAt
      }))
    })
  } catch (error) {
    console.error('Get customers error:', error)
    
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}