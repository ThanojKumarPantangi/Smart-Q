import * as pharmacyService from "../../services/medicines/pharmacy.service.js";

export const generateAccess = async (req, res) => {
  try {
    const { visitId } = req.params;

    const data =
      await pharmacyService.generatePharmacyAccess(
        visitId
      );

    res.status(200).json(data);
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

export const getVisitPrescriptionController = async (
  req,
  res
) => {
  try {
    const { identifier } = req.params;

    if (!identifier?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Identifier is required",
      });
    }

    const visit = await pharmacyService.getVisitPrescription(
      identifier
    );

    return res.status(200).json({
      success: true,
      data: visit,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const createPharmacyOrderController = async (req, res) => {
  try {
    const {
      patient,
      visit,
      items,
      token
    } = req.body;

    const order =
      await pharmacyService.createPharmacyOrder({
        patient,
        visit,
        pharmacist: req.user.id,
        items,
        token
      });

    return res.status(201).json({
      success: true,
      message:
        "Order created successfully",
      data: order,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};