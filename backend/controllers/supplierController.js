import Supplier from "../models/Supplier.js";

// Create supplier
export const createSupplier = async (req, res) => {
  try {
    const { name, contactName, email, phone, address } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Supplier name is required" });
    }
    const supplier = await Supplier.create({
      name,
      contactName,
      email,
      phone,
      address,
    });
    res.status(201).json(supplier);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// List all suppliers
export const getSuppliers = async (req, res) => {
  try {
    const suppliers = await Supplier.find();
    res.status(200).json(suppliers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single supplier
export const getSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id);
    if (!supplier)
      return res.status(404).json({ message: "Supplier not found" });
    res.status(200).json(supplier);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update supplier
export const updateSupplier = async (req, res) => {
  try {
    const { name, contactName, email, phone, address } = req.body;
    const update = {};
    if (name !== undefined) update.name = name;
    if (contactName !== undefined) update.contactName = contactName;
    if (email !== undefined) update.email = email;
    if (phone !== undefined) update.phone = phone;
    if (address !== undefined) update.address = address;
    const supplier = await Supplier.findByIdAndUpdate(req.params.id, update, {
      new: true,
    });
    if (!supplier)
      return res.status(404).json({ message: "Supplier not found" });
    res.status(200).json(supplier);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete supplier
export const deleteSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findByIdAndDelete(req.params.id);
    if (!supplier)
      return res.status(404).json({ message: "Supplier not found" });
    res.status(200).json({ message: "Supplier deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
