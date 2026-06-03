import fs from "fs";
import path from "path";
import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";

import Visit from "../../models/visit.model.js";

export const generatePrescriptionPdf = async (visitId) => {
  const visit = await Visit.findById(visitId)
    .populate("patient")
    .populate("doctor")
    .populate("department")
    .populate("token")
    .lean();

  if (!visit) {
    throw new Error("Visit not found");
  }

  const templatePath = path.join(
    process.cwd(),
    "src",
    "templates",
    "prescription-template.html"
  );

  let html = fs.readFileSync(templatePath, "utf8");

  // Build prescription rows
  const prescriptionRows = visit.prescriptions
    .map((p) => {
      return `
        <tr>
          <td>
            <div style="font-weight:bold">
              ${p.medicineName || "-"}
            </div>

            <div style="font-size:12px;color:#666">
              ${[p.form, p.strength]
                .filter(Boolean)
                .join(" • ")}
            </div>

            ${
              p.instructions
                ? `<div style="font-size:11px;margin-top:4px">
                    ${p.instructions}
                   </div>`
                : ""
            }
          </td>

          <td>${p.dosage || "-"}</td>
          <td>${p.frequency || "-"}</td>
          <td>${p.duration || "-"}</td>
        </tr>
      `;
    })
    .join("");

  html = html
  .replaceAll("{{patientName}}", visit.patient?.name || "-")
  .replaceAll("{{patientAge}}", visit.patient?.age || "-")
  .replaceAll("{{patientGender}}", visit.patient?.gender || "-")
  .replaceAll("{{patientPhone}}", visit.patient?.phone || "-")
  .replaceAll("{{doctorName}}", visit.doctor?.name || "-")
  .replaceAll("{{departmentName}}", visit.department?.name || "-")
  .replaceAll("{{tokenNumber}}", visit.token?.tokenNumber || "-")
  .replaceAll("{{visitDate}}", new Date(visit.createdAt).toLocaleDateString())
  .replaceAll("{{temperature}}", visit.vitals?.temperature || "-")
  .replaceAll("{{bp}}", visit.vitals?.bp || "-")
  .replaceAll("{{pulse}}", visit.vitals?.pulse || "-")
  .replaceAll("{{weight}}", visit.vitals?.weight || "-")
  .replaceAll("{{symptoms}}", visit.symptoms || "-")
  .replaceAll("{{diagnosis}}", visit.diagnosis || "-")
  .replaceAll(
    "{{followUpDate}}",
    visit.followUpDate
      ? new Date(visit.followUpDate).toLocaleDateString()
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

  const browser = await puppeteer.launch({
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

  await browser.close();

  return pdfBuffer;
};