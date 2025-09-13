import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Search, Edit, Trash2, Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { AddSupplierModal } from "@/components/modals/AddSupplierModal";
import { EditSupplierModal } from "@/components/modals/EditSupplierModal";
import { DeleteSupplierModal } from "@/components/modals/DeleteSupplierModal";
import { mockSuppliers, mockProducts } from "@/data/mockData";
import { Supplier } from "@/types";

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editSupplier, setEditSupplier] = useState<Supplier | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [deleteSupplier, setDeleteSupplier] = useState<Supplier | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const itemsPerPage = 10;

  useEffect(() => {
    fetch("https://erp-s1rm.onrender.com/api/suppliers", {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((data) => setSuppliers(data));
  }, []);

  const refreshSuppliers = () => {
    fetch("https://erp-s1rm.onrender.com/api/suppliers", {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((data) => setSuppliers(data));
  };

  const filteredSuppliers = suppliers.filter(
    (supplier) =>
      supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (supplier.contactName?.toLowerCase().includes(searchTerm.toLowerCase()) ??
        false)
  );

  const paginatedSuppliers = filteredSuppliers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredSuppliers.length / itemsPerPage);

  const handleEdit = (supplier: Supplier) => {
    setEditSupplier(supplier);
    setIsEditModalOpen(true);
  };

  const handleDeleteModal = (supplier: Supplier) => {
    setDeleteSupplier(supplier);
    setIsDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteSupplier?._id) return;
    try {
      const res = await fetch(
        `https://erp-s1rm.onrender.com/api/suppliers/${deleteSupplier._id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );
      if (res.ok) {
        refreshSuppliers();
        setIsDeleteModalOpen(false);
        setDeleteSupplier(null);
      } else {
        const data = await res.json();
        alert(data.message || "Failed to delete supplier");
      }
    } catch (err) {
      alert("Network error");
    }
  };

  const getSupplierProducts = (supplier: Supplier) => {
    return mockProducts.filter((product) =>
      supplier.productIds.includes(product.id)
    );
  };

  const isEmail = (contact: string) => contact.includes("@");
  const isPhone = (contact: string) =>
    contact.startsWith("+") || /^\d/.test(contact);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Suppliers</h1>
          <p className="text-muted-foreground mt-2">
            Manage your supplier relationships
          </p>
        </div>
        <Button
          className="erp-gradient"
          onClick={() => setIsAddModalOpen(true)}
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Supplier
        </Button>
      </div>

      {/* Search */}
      <Card className="erp-card">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search suppliers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Suppliers Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card className="erp-card">
          <CardHeader>
            <CardTitle>Suppliers ({filteredSuppliers.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Products Supplied</TableHead>
                    <TableHead>Total Products</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedSuppliers.map((supplier) => (
                    <TableRow key={supplier._id || supplier.id}>
                      <TableCell className="font-medium">
                        {supplier.name}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          {supplier.contactName && (
                            <span>{supplier.contactName}</span>
                          )}
                          {supplier.email && (
                            <span>
                              <Mail className="inline h-3 w-3 text-muted-foreground mr-1" />
                              {supplier.email}
                            </span>
                          )}
                          {supplier.phone && (
                            <span>
                              <Phone className="inline h-3 w-3 text-muted-foreground mr-1" />
                              {supplier.phone}
                            </span>
                          )}
                          {supplier.address && <span>{supplier.address}</span>}
                        </div>
                      </TableCell>
                      <TableCell>-</TableCell>
                      <TableCell>-</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(supplier)}
                          >
                            <Edit className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteModal(supplier)}
                          >
                            <Trash2 className="h-3 w-3 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-4 pt-4 border-t">
                <p className="text-sm text-muted-foreground">
                  Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
                  {Math.min(
                    currentPage * itemsPerPage,
                    filteredSuppliers.length
                  )}{" "}
                  of {filteredSuppliers.length} results
                </p>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Add Supplier Modal */}
      <AddSupplierModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdded={refreshSuppliers}
      />
      <EditSupplierModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        supplier={editSupplier}
        onSave={refreshSuppliers}
      />
      <DeleteSupplierModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onDelete={handleDelete}
        supplierName={deleteSupplier?.name || ""}
      />
    </div>
  );
}
