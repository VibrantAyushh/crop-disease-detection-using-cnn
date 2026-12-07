// import React, { useEffect, useState } from "react";
// import "./App.css";
// import Header from "./components/Header";
// import ImageUploader from "./components/ImageUploader";
// import ResultCard from "./components/ResultCard";
// import Footer from "./components/Footer";
// import { predictDisease } from "./api/predictApi";

// export default function App() {
//   const [file, setFile] = useState(null);
//   const [previewUrl, setPreviewUrl] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [result, setResult] = useState(null);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     return () => {
//       if (previewUrl) URL.revokeObjectURL(previewUrl);
//     };
//   }, [previewUrl]);

//   const handleFileSelected = (selectedFile) => {
//     setFile(selectedFile);
//     setResult(null);
//     setError("");
//     setPreviewUrl(URL.createObjectURL(selectedFile));
//   };

//   const handleClear = () => {
//     setFile(null);
//     setPreviewUrl(null);
//     setResult(null);
//     setError("");
//   };

//   // ✅ NORMALIZATION FUNCTION (USED → no warning)
//   const normalizeResult = (data) => {
//     const getString = (val, fallback = "") => {
//       if (typeof val === "string") return val;
//       if (typeof val?.image === "string") return val.image;
//       return fallback;
//     };

//     const getNumber = (val) =>
//       typeof val === "number" ? val : 0;

//     return {
//       display_name: getString(data.display_name, "Unknown"),
//       is_healthy: Boolean(data.is_healthy),
//       confidence: getNumber(data.confidence),
//       description: getString(data.description, ""),
//       recommendation: getString(data.recommendation, ""),
//       image: getString(data.image, null),
//       top_predictions: Array.isArray(data.top_predictions)
//         ? data.top_predictions
//         : [],
//     };
//   };

//   const handleSubmit = async () => {
//     if (!file) return;

//     setLoading(true);
//     setError("");

//     try {
//       const data = await predictDisease(file);

//       console.log("RAW BACKEND DATA:", data);

//       // ✅ IMPORTANT: use normalized data
//       const fixedResult = normalizeResult(data);

//       setResult(fixedResult);
//     } catch (err) {
//       const backendMessage = err?.response?.data?.details;

//       // backendMessage can be a plain string, or (for validation errors,
//       // e.g. {"image": ["This field is required."]}) an object of
//       // field -> [messages]. React can't render an object directly, so
//       // flatten it into a readable string first.
//       let messageText;
//       if (typeof backendMessage === "string") {
//         messageText = backendMessage;
//       } else if (backendMessage && typeof backendMessage === "object") {
//         messageText = Object.entries(backendMessage)
//           .map(([field, msgs]) => {
//             const text = Array.isArray(msgs) ? msgs.join(" ") : String(msgs);
//             return `${field}: ${text}`;
//           })
//           .join(" ");
//       }

//       setError(
//         messageText ||
//           err?.response?.data?.error ||
//           err.message ||
//           "Prediction failed."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="page">
//       <div className="page__inner">
//         <Header />

//         <main className="layout">
//           <ImageUploader
//             onFileSelected={handleFileSelected}
//             previewUrl={previewUrl}
//             loading={loading}
//             onSubmit={handleSubmit}
//             onClear={handleClear}
//           />

//           <div className="layout__result">
//             {error && (
//               <div className="notice notice--error">
//                 <p>Diagnosis unavailable</p>
//                 <p>{error}</p>
//               </div>
//             )}

//             {!result && !error && (
//               <div className="notice notice--idle">
//                 <p>Awaiting a sample</p>
//               </div>
//             )}

//             {result && <ResultCard result={result} />}
//           </div>
//         </main>

//         <Footer />
//       </div>
//     </div>
//   );
// }

import React, { useEffect, useState } from "react";
import "./App.css";
import Header from "./components/Header";
import ImageUploader from "./components/ImageUploader";
import ResultCard from "./components/ResultCard";
import Footer from "./components/Footer";
import { predictDisease } from "./api/predictApi";

export default function App() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileSelected = (selectedFile) => {
    setFile(selectedFile);
    setResult(null);
    setError("");
    setPreviewUrl(URL.createObjectURL(selectedFile));
  };

  const handleClear = () => {
    setFile(null);
    setPreviewUrl(null);
    setResult(null);
    setError("");
  };

  // ✅ NORMALIZATION FUNCTION (USED → no warning)
  const normalizeResult = (data) => {
    const getString = (val, fallback = "") => {
      if (typeof val === "string") return val;
      if (typeof val?.image === "string") return val.image;
      return fallback;
    };

    const getNumber = (val) =>
      typeof val === "number" ? val : 0;

    // 🆕 If backend returned an error (low-confidence/unrecognized image),
    // pass that through as-is instead of building the normal shape.
    if (data.error) {
      return {
        error: data.error,
        confidence: getNumber(data.confidence),
        top_predictions: Array.isArray(data.top_predictions)
          ? data.top_predictions
          : [],
      };
    }

    return {
      display_name: getString(data.display_name, "Unknown"),
      is_healthy: Boolean(data.is_healthy),
      confidence: getNumber(data.confidence),
      description: getString(data.description, ""),
      recommendation: getString(data.recommendation, ""),
      image: getString(data.image, null),
      top_predictions: Array.isArray(data.top_predictions)
        ? data.top_predictions
        : [],
    };
  };

  const handleSubmit = async () => {
    if (!file) return;

    setLoading(true);
    setError("");

    try {
      const data = await predictDisease(file);

      console.log("RAW BACKEND DATA:", data);

      // ✅ IMPORTANT: use normalized data
      const fixedResult = normalizeResult(data);

      setResult(fixedResult);
    } catch (err) {
      const backendMessage = err?.response?.data?.details;

      // backendMessage can be a plain string, or (for validation errors,
      // e.g. {"image": ["This field is required."]}) an object of
      // field -> [messages]. React can't render an object directly, so
      // flatten it into a readable string first.
      let messageText;
      if (typeof backendMessage === "string") {
        messageText = backendMessage;
      } else if (backendMessage && typeof backendMessage === "object") {
        messageText = Object.entries(backendMessage)
          .map(([field, msgs]) => {
            const text = Array.isArray(msgs) ? msgs.join(" ") : String(msgs);
            return `${field}: ${text}`;
          })
          .join(" ");
      }

      setError(
        messageText ||
          err?.response?.data?.error ||
          err.message ||
          "Prediction failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page__inner">
        <Header />

        <main className="layout">
          <ImageUploader
            onFileSelected={handleFileSelected}
            previewUrl={previewUrl}
            loading={loading}
            onSubmit={handleSubmit}
            onClear={handleClear}
          />

          <div className="layout__result">
            {error && (
              <div className="notice notice--error">
                <p>Diagnosis unavailable</p>
                <p>{error}</p>
              </div>
            )}

            {!result && !error && (
              <div className="notice notice--idle">
                <p>Awaiting a sample</p>
              </div>
            )}

            {result && <ResultCard result={result} />}
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}