import { generatePrescriptionPdf } from "../../services/visit/report.service.js";

export const downloadPrescriptionPdf = async (req, res) => {
  try {
    const { visitId } = req.params;

    const pdfBuffer = await generatePrescriptionPdf({
      visitId,
      user: req.user,
    });

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename=prescription-${visitId}.pdf`,
      "Content-Length": pdfBuffer.length,
    });

    return res.send(pdfBuffer);
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    console.error("downloadPrescriptionPdf error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate prescription PDF",
    });
  }
};