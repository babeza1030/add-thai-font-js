// Adds a helper to register TH Sarabun font with jsPDF at runtime
// Exposes: window.addThaiFont(doc)
(function () {
  async function addThaiFont(doc) {
    try {
      let base64 =
        window.thSarabunBase64 ||
        window.thSarabunBase64String ||
        window.thSarabunBase64Data;

      // If base64 not present, try to load THSarabunNew-font.js which may register via jsPDF.API
      if (!base64) {
        // If the THSarabunNew-font.js file exists it should call jsPDF.API.addFileToVFS/addFont
        const fontScriptCandidates = [
          "THSarabunNew-font.js",
          "font/THSarabunNew-font.js",
          "font/th-sarabun-base64.js",
        ];
        for (const scr of fontScriptCandidates) {
          try {
            await new Promise((resolve, reject) => {
              const s = document.createElement("script");
              s.src = scr;
              s.onload = () => resolve();
              s.onerror = () => reject(new Error("not found"));
              document.head.appendChild(s);
            });
            console.info("Loaded font registration script:", scr);
            break;
          } catch (e) {
            // try next
          }
        }
      }

      // After attempting to load scripts, try to detect registration via jsPDF API
      const globalApi =
        (window.jspdf && window.jspdf.jsPDF && window.jspdf.jsPDF.API) ||
        (window.jsPDF && window.jsPDF.API);
      if (!base64 && globalApi && typeof globalApi.getFontList === "function") {
        // If the font has been registered by THSarabunNew-font.js, getFontList should include it
        try {
          const fonts = globalApi.getFontList();
          if (fonts && fonts["THSarabunNew"]) {
            console.info("Found THSarabunNew in jsPDF API font list");
            return true;
          }
        } catch (e) {
          // ignore
        }
      }

      if (!base64 && !globalApi) {
        console.warn(
          "Thai font base64 and jsPDF API not available to register font."
        );
        return false;
      }

      // Prefer registering on the provided doc instance
      if (
        doc &&
        typeof doc.addFileToVFS === "function" &&
        typeof doc.addFont === "function"
      ) {
        doc.addFileToVFS("THSarabunNew.ttf", base64);
        doc.addFont("THSarabunNew.ttf", "THSarabunNew", "normal");
        doc.addFont("THSarabunNew.ttf", "THSarabunNew", "bold");
        console.info("Thai font registered on jsPDF instance (THSarabunNew)");
        return true;
      }

      // Try to register globally via jsPDF.API (used by many font generator scripts)
      if (globalApi && typeof globalApi.addFileToVFS === "function") {
        globalApi.addFileToVFS("THSarabunNew.ttf", base64);
        if (typeof globalApi.addFont === "function") {
          globalApi.addFont("THSarabunNew.ttf", "THSarabunNew", "normal");
          globalApi.addFont("THSarabunNew.ttf", "THSarabunNew", "bold");
        }
        console.info("Thai font registered on jsPDF.API (THSarabunNew)");
        return true;
      }

      console.warn("jsPDF API not available to register Thai font.");
      return false;
    } catch (e) {
      console.error("Failed to add Thai font to jsPDF:", e);
      return false;
    }
  }

  window.addThaiFont = addThaiFont;
})();
