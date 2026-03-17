var express = require('express');
var mongoose = require('mongoose');
var router = express.Router();
let inventoryModel = require('../schemas/inventories');

function parseQuantity(value) {
  let quantity = Number(value);
  if (!Number.isInteger(quantity) || quantity <= 0) {
    return null;
  }
  return quantity;
}

router.get('/', async function (req, res, next) {
  let result = await inventoryModel.find({}).populate('product');
  res.send(result);
});

router.get('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await inventoryModel.findById(id).populate('product');

    if (!result) {
      return res.status(404).send({ message: "ID NOT FOUND" });
    }

    res.send(result);
  } catch (error) {
    res.status(404).send({ message: error.message });
  }
});

router.post('/add_stock', async function (req, res, next) {
  try {
    let { product, quantity } = req.body;
    quantity = parseQuantity(quantity);

    if (!mongoose.Types.ObjectId.isValid(product)) {
      return res.status(400).send({ message: "product khong hop le" });
    }

    if (!quantity) {
      return res.status(400).send({ message: "quantity phai la so nguyen > 0" });
    }

    let updatedItem = await inventoryModel.findOneAndUpdate(
      { product: product },
      { $inc: { stock: quantity } },
      { new: true }
    ).populate('product');

    if (!updatedItem) {
      return res.status(404).send({ message: "inventory khong ton tai" });
    }

    res.send(updatedItem);
  } catch (error) {
    res.status(400).send({ message: error.message });
  }
});

router.post('/remove_stock', async function (req, res, next) {
  try {
    let { product, quantity } = req.body;
    quantity = parseQuantity(quantity);

    if (!mongoose.Types.ObjectId.isValid(product)) {
      return res.status(400).send({ message: "product khong hop le" });
    }

    if (!quantity) {
      return res.status(400).send({ message: "quantity phai la so nguyen > 0" });
    }

    let updatedItem = await inventoryModel.findOneAndUpdate(
      {
        product: product,
        stock: { $gte: quantity }
      },
      { $inc: { stock: -quantity } },
      { new: true }
    ).populate('product');

    if (updatedItem) {
      return res.send(updatedItem);
    }

    let inventory = await inventoryModel.findOne({ product: product });
    if (!inventory) {
      return res.status(404).send({ message: "inventory khong ton tai" });
    }

    res.status(400).send({ message: "stock khong du" });
  } catch (error) {
    res.status(400).send({ message: error.message });
  }
});

router.post('/reservation', async function (req, res, next) {
  try {
    let { product, quantity } = req.body;
    quantity = parseQuantity(quantity);

    if (!mongoose.Types.ObjectId.isValid(product)) {
      return res.status(400).send({ message: "product khong hop le" });
    }

    if (!quantity) {
      return res.status(400).send({ message: "quantity phai la so nguyen > 0" });
    }

    let updatedItem = await inventoryModel.findOneAndUpdate(
      {
        product: product,
        stock: { $gte: quantity }
      },
      { $inc: { stock: -quantity, reserved: quantity } },
      { new: true }
    ).populate('product');

    if (updatedItem) {
      return res.send(updatedItem);
    }

    let inventory = await inventoryModel.findOne({ product: product });
    if (!inventory) {
      return res.status(404).send({ message: "inventory khong ton tai" });
    }

    res.status(400).send({ message: "stock khong du de reservation" });
  } catch (error) {
    res.status(400).send({ message: error.message });
  }
});

router.post('/sold', async function (req, res, next) {
  try {
    let { product, quantity } = req.body;
    quantity = parseQuantity(quantity);

    if (!mongoose.Types.ObjectId.isValid(product)) {
      return res.status(400).send({ message: "product khong hop le" });
    }

    if (!quantity) {
      return res.status(400).send({ message: "quantity phai la so nguyen > 0" });
    }

    let updatedItem = await inventoryModel.findOneAndUpdate(
      {
        product: product,
        reserved: { $gte: quantity }
      },
      { $inc: { reserved: -quantity, soldCount: quantity } },
      { new: true }
    ).populate('product');

    if (updatedItem) {
      return res.send(updatedItem);
    }

    let inventory = await inventoryModel.findOne({ product: product });
    if (!inventory) {
      return res.status(404).send({ message: "inventory khong ton tai" });
    }

    res.status(400).send({ message: "reserved khong du de sold" });
  } catch (error) {
    res.status(400).send({ message: error.message });
  }
});

module.exports = router;
