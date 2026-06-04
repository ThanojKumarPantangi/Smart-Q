import * as pharmacyService from "../../services/users/pharmacy.service.js";

export const generateAccess = async (req, res, next) => {
  try {
    const { visitId } = req.params;

    const data =
      await pharmacyService.generatePharmacyAccess(
        visitId
      );

    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
};

export const scanQr = async (req, res, next) => {
  try {
    const { token } = req.body;

    const visit =
      await pharmacyService.getVisitByToken(token);

    res.status(200).json(visit);
  } catch (err) {
    next(err);
  }
};

export const scanCode = async (req, res, next) => {
  try {
    const { code } = req.body;

    const visit =
      await pharmacyService.getVisitByCode(code);

    res.status(200).json(visit);
  } catch (err) {
    next(err);
  }
};

export const completePurchase = async (
  req,
  res,
  next
) => {
  try {
    const { token } = req.body;

    const result =
      await pharmacyService.completePurchase(token);

    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};