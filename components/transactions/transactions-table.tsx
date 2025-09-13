"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog } from "@/components/ui/dialog"
import { TransactionForm, type TransactionFormData } from "./transaction-form"
import { createTransaction, type Transaction } from "@/lib/api"
import { Plus, Search, ArrowUpRight, ArrowDownRight, TrendingUp, TrendingDown } from "lucide-react"

interface TransactionsTableProps {
  transactions: Transaction[]
  onTransactionsChange: () => void
}

export function TransactionsTable({ transactions, onTransactionsChange }: TransactionsTableProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [typeFilter, setTypeFilter] = useState("all")
  const [showForm, setShowForm] = useState(false)

  const filteredTransactions = transactions.filter((transaction) => {
    const matchesSearch = transaction.product.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = typeFilter === "all" || transaction.type === typeFilter
    return matchesSearch && matchesType
  })

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(value)
  }

  const calculateTransactionValue = (transaction: Transaction) => {
    return transaction.quantity * transaction.product.price
  }

  const getTotalValue = () => {
    return filteredTransactions.reduce((total, transaction) => {
      const value = calculateTransactionValue(transaction)
      return transaction.type === "sale" ? total + value : total - value
    }, 0)
  }

  const getSalesTotal = () => {
    return filteredTransactions
      .filter((t) => t.type === "sale")
      .reduce((total, transaction) => total + calculateTransactionValue(transaction), 0)
  }

  const getPurchasesTotal = () => {
    return filteredTransactions
      .filter((t) => t.type === "purchase")
      .reduce((total, transaction) => total + calculateTransactionValue(transaction), 0)
  }

  const handleCreateTransaction = async (data: TransactionFormData) => {
    await createTransaction(data)
    setShowForm(false)
    onTransactionsChange()
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Sales</p>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(getSalesTotal())}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Purchases</p>
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(getPurchasesTotal())}</p>
              </div>
              <TrendingDown className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Net Value</p>
                <p className={`text-2xl font-bold ${getTotalValue() >= 0 ? "text-green-600" : "text-red-600"}`}>
                  {formatCurrency(getTotalValue())}
                </p>
              </div>
              <div className={`h-8 w-8 ${getTotalValue() >= 0 ? "text-green-600" : "text-red-600"}`}>
                {getTotalValue() >= 0 ? <TrendingUp className="h-8 w-8" /> : <TrendingDown className="h-8 w-8" />}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Transactions Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Transaction History</CardTitle>
            <Button onClick={() => setShowForm(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Record Transaction
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search transactions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="All types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                <SelectItem value="sale">Sales only</SelectItem>
                <SelectItem value="purchase">Purchases only</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Unit Price</TableHead>
                  <TableHead>Total Value</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTransactions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      {searchTerm || typeFilter !== "all"
                        ? "No transactions found matching your filters"
                        : "No transactions recorded yet"}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTransactions
                    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                    .map((transaction) => (
                      <TableRow key={transaction._id}>
                        <TableCell>{formatDate(transaction.createdAt)}</TableCell>
                        <TableCell className="font-medium">{transaction.product.name}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {transaction.type === "sale" ? (
                              <>
                                <ArrowUpRight className="h-4 w-4 text-green-600" />
                                <Badge variant="default" className="bg-green-100 text-green-800">
                                  Sale
                                </Badge>
                              </>
                            ) : (
                              <>
                                <ArrowDownRight className="h-4 w-4 text-blue-600" />
                                <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                                  Purchase
                                </Badge>
                              </>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>{transaction.quantity}</TableCell>
                        <TableCell>{formatCurrency(transaction.product.price)}</TableCell>
                        <TableCell className="font-medium">
                          <span className={transaction.type === "sale" ? "text-green-600" : "text-blue-600"}>
                            {formatCurrency(calculateTransactionValue(transaction))}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Add Transaction Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <TransactionForm onSubmit={handleCreateTransaction} onCancel={() => setShowForm(false)} />
      </Dialog>
    </div>
  )
}
