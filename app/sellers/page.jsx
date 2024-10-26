'use client'

import '@/app/globals.css'
import { Table } from '@radix-ui/themes'
import axios from 'axios'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

export default function Sellers() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [sellerList, setSellerList] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchSellerList = async () => {
    if (session) {
      try {
        const res = await axios.get('/api/sellers')
        if (res) setSellerList(res.data)
      } catch (error) {
        toast.error('Error fetching seller list')
        console.log(error)
      } finally {
        setIsLoading(false)
      }
    }
  }

  useEffect(() => {
    if (session) {
      fetchSellerList()
    }
  }, [session])

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-t-4 border-b-4 border-blue-500"></div>
      </div>
    )
  }

  return (
    <div className="w-full h-[80vh] flex flex-col justify-start gap-10 py-10 bg-[#101012] px-40">
        <div className=' w-full h-fit flex justify-center items-center'> <p className=' text-slate-200 text-2xl'>Seller List</p> </div>
      <Table.Root
        variant="surface"
        size={3}
        className="w-full h-fit"
      >
        <Table.Header className=' bg-stone-950'>
          <Table.Row>
            <Table.ColumnHeaderCell className=' text-slate-200'>Name</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell className=' text-slate-200'>Store Name</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell className=' text-slate-200'>Products Count</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell className=' text-slate-200'>IBAN Number</Table.ColumnHeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {sellerList && sellerList.length > 0 ? (
            sellerList.map((seller, index) => (
              <Table.Row key={index} className=' bg-indigo-900'>
                <Table.RowHeaderCell className=' text-slate-200'>{seller.name}</Table.RowHeaderCell>
                <Table.Cell className=' text-slate-200'>{seller.storeName}</Table.Cell>
                <Table.Cell className=' text-slate-200'>{seller.products.length}</Table.Cell>
                <Table.Cell className=' text-slate-200'>{seller.ibanNumber}</Table.Cell>
              </Table.Row>
            ))
          ) : (
            <Table.Row>
              <Table.Cell
                colSpan={4}
                className="text-center"
              >
                Product details not available
              </Table.Cell>
            </Table.Row>
          )}
        </Table.Body>
      </Table.Root>
    </div>
  )
}
