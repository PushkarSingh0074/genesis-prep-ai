import jsPDF from "jspdf";
import { toJpeg } from "html-to-image";
import toast from "react-hot-toast";

export const generatePDF = async () => {
  const report = document.getElementById("interview-report");

  if (!report) {
    return toast.error(
      "Unable to locate reporting container to export."
    );
  }

  const toastId = toast.loading(
    "Rendering high-fidelity report..."
  );

  try {
    // Never leave the "Rendering..." toast spinning forever if the browser can't rasterise the page
    // Print layout: fixed desktop width, no inner scrollbars, no buttons
    // The PDF is always dark, whatever theme the page is in
    const root = document.documentElement;
    const prevTheme = root.dataset.theme;
    root.dataset.theme = "dark";
    report.classList.add("pdf-mode");
    await new Promise((r) => setTimeout(r, 1200)); // let entrance animations finish
    const dataUrl = await Promise.race([
      toJpeg(report, { width: 1440, style: { width: "1440px", maxWidth: "1440px", margin: "0" }, quality: 0.9, pixelRatio: 1.5, cacheBust: true, backgroundColor: "#020617" }),
      new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 45000)),
    ]);
    report.classList.remove("pdf-mode");
    root.dataset.theme = prevTheme;

    const image = new Image();

    image.src = dataUrl;

    image.onload = () => {
      const pdf = new jsPDF("p", "mm", "a4");

      pdf.setProperties({
        title: "AI Interview Report",
        author: "Genesis Prep AI",
        subject: "Interview Performance Report",
        creator: "Genesis Prep AI",
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      const marginX = 10;
      const marginY = 10;

      const printableWidth = pageWidth - marginX * 2;
      const printableHeight = pageHeight - marginY * 2;

      const imgWidth = printableWidth;

      const imgHeight =
        (image.height * printableWidth) / image.width;

      let position = marginY;
      let heightLeft = imgHeight;

      // First page
      pdf.addImage(
        dataUrl,
        "JPEG",
        marginX,
        position,
        imgWidth,
        imgHeight
      );

      heightLeft -= printableHeight;

      // Additional pages
      while (heightLeft > 0) {
        position -= printableHeight;

        pdf.addPage();

        pdf.setFillColor(2, 6, 23);

        pdf.rect(
          0,
          0,
          pageWidth,
          pageHeight,
          "F"
        );

        pdf.addImage(
          dataUrl,
          "JPEG",
          marginX,
          position,
          imgWidth,
          imgHeight
        );

        heightLeft -= printableHeight;
      }

      const rawCompany =
        report.dataset.company || "Session";

      const companyName = rawCompany.replace(
        /[^a-zA-Z0-9]/g,
        "_"
      );

      const dateStamp = new Date()
        .toISOString()
        .split("T")[0];

      pdf.save(
        `Interview_Report_${companyName}_${dateStamp}.pdf`
      );

      toast.success(
        "Interview report downloaded successfully!",
        {
          id: toastId,
        }
      );
    };
  } catch (error) {
    report.classList.remove("pdf-mode");
    document.documentElement.dataset.theme = localStorage.getItem("theme") || "dark";
    console.error(error);

    toast.error(
      "Failed to generate PDF snapshot report.",
      {
        id: toastId,
      }
    );
  }
};