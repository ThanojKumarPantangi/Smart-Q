import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";

import Visit from "../../models/visit.model.js";

const templatePath = path.join(
  process.cwd(),
  "src",
  "templates",
  "prescription-template.html"
);
const cachedTemplate = fs.readFileSync(templatePath, "utf8");

const escapeHtml = (value) => {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
};

const createHttpError = (statusCode, message) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

export const generatePrescriptionPdf = async ({ visitId, user }) => {
  if (!mongoose.Types.ObjectId.isValid(visitId)) {
    throw createHttpError(400, "Invalid visit ID");
  }

  const visit = await Visit.findById(visitId)
    .populate("patient", "name age gender phone")
    .populate("doctor", "name")
    .populate("department", "name")
    .populate("token", "tokenNumber")
    .lean();

  if (!visit) {
    throw createHttpError(404, "Visit not found");
  }

  // Authorization check (IDOR protection)
  if (user?.role === "PATIENT") {
    if (visit.patient?._id?.toString() !== user._id.toString()) {
      throw createHttpError(403, "Access denied");
    }
  } else if (user?.role === "DOCTOR") {
    if (visit.doctor?._id?.toString() !== user._id.toString()) {
      throw createHttpError(403, "Access denied");
    }
  } else if (user?.role !== "ADMIN") {
    throw createHttpError(403, "Access denied");
  }

  // Build escaped prescription rows
  const prescriptionRows = (visit.prescriptions || [])
    .map((p) => {
      const formStrength = [p.form, p.strength]
        .filter(Boolean)
        .map(escapeHtml)
        .join(" • ");

      return `
        <tr>
          <td>
            <div style="font-weight:bold">
              ${escapeHtml(p.medicineName) || "-"}
            </div>

            <div style="font-size:12px;color:#666">
              ${formStrength}
            </div>

            ${
              p.instructions
                ? `<div style="font-size:11px;margin-top:4px">
                    ${escapeHtml(p.instructions)}
                   </div>`
                : ""
            }
          </td>

          <td>${escapeHtml(p.dosage) || "-"}</td>
          <td>${escapeHtml(p.frequency) || "-"}</td>
          <td>${escapeHtml(p.duration) || "-"}</td>
        </tr>
      `;
    })
    .join("");

  const html = cachedTemplate
    .replaceAll("{{patientName}}", escapeHtml(visit.patient?.name) || "-")
    .replaceAll("{{patientAge}}", escapeHtml(visit.patient?.age) || "-")
    .replaceAll("{{patientGender}}", escapeHtml(visit.patient?.gender) || "-")
    .replaceAll("{{patientPhone}}", escapeHtml(visit.patient?.phone) || "-")
    .replaceAll("{{doctorName}}", escapeHtml(visit.doctor?.name) || "-")
    .replaceAll("{{departmentName}}", escapeHtml(visit.department?.name) || "-")
    .replaceAll("{{tokenNumber}}", escapeHtml(visit.token?.tokenNumber) || "-")
    .replaceAll("{{visitDate}}", escapeHtml(new Date(visit.createdAt).toLocaleDateString()))
    .replaceAll("{{temperature}}", escapeHtml(visit.vitals?.temperature) || "-")
    .replaceAll("{{bp}}", escapeHtml(visit.vitals?.bp) || "-")
    .replaceAll("{{pulse}}", escapeHtml(visit.vitals?.pulse) || "-")
    .replaceAll("{{weight}}", escapeHtml(visit.vitals?.weight) || "-")
    .replaceAll("{{symptoms}}", escapeHtml(visit.symptoms) || "-")
    .replaceAll("{{diagnosis}}", escapeHtml(visit.diagnosis) || "-")
    .replaceAll(
      "{{followUpDate}}",
      visit.followUpDate
        ? escapeHtml(new Date(visit.followUpDate).toLocaleDateString())
        : "-"
    )
    .replaceAll("{{prescriptionRows}}", prescriptionRows)
    .replaceAll("{{hospitalName}}", "Smart-Q Hospital")
    .replaceAll("{{hospitalAddress}}", "Hospital Address")
    .replaceAll("{{hospitalPhone}}", "+91 XXXXX XXXXX")
    .replaceAll("{{hospitalEmail}}", "info@smartq.com")
    .replaceAll(
      "{{hospitalLogo}}",
      "https://res.cloudinary.com/degc1ivlq/image/upload/v1778413633/SmartQ-512_twh0uk.png"
    );

  let browser;
  try {
    browser = await puppeteer.launch({
      executablePath: await chromium.executablePath(),
      args: [
        ...chromium.args,
        "--no-sandbox",
        "--disable-setuid-sandbox",
      ],
      headless: true,
    });

    const page = await browser.newPage();

    await page.setContent(html, {
      waitUntil: "networkidle0",
    });

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
    });

    return pdfBuffer;
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
  }
};