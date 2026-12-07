// import React from "react";

// export default function ResultCard({ result }) {
//   if (!result) return null;

//   console.log("RESULT IN CARD:", result); // 🔍 debug

//   // 🔒 SAFE EXTRACTOR (handles string OR {image: "..."} OR anything)
//   const getSafeString = (val, fallback = "") => {
//     if (typeof val === "string") return val;
//     if (typeof val?.image === "string") return val.image;
//     return fallback;
//   };

//   const getSafeNumber = (val) => {
//     return typeof val === "number" ? val : 0;
//   };

//   const {
//     display_name,
//     is_healthy,
//     confidence,
//     description,
//     recommendation,
//     top_predictions,
//     image,
//   } = result;

//   const safeName = getSafeString(display_name, "Unknown");
//   const safeDesc = getSafeString(description, "");
//   const safeReco = getSafeString(recommendation, "");
//   const safeConfidence = getSafeNumber(confidence);
//   const safeImage = getSafeString(image, null);
//   const safePredictions = Array.isArray(top_predictions)
//     ? top_predictions
//     : [];

//   return (
//     <section className="result-card" aria-live="polite">
//       <div
//         className={
//           "stamp " +
//           (is_healthy ? "stamp--healthy" : "stamp--diseased")
//         }
//       >
//         {is_healthy ? "Healthy" : "Disease detected"}
//       </div>

//       <div className="result-card__body">
//         <p className="result-card__eyebrow">Diagnosis</p>

//         {/* ✅ ALWAYS SAFE STRING */}
//         <h2 className="result-card__title">{safeName}</h2>

//         <div className="result-card__confidence">
//           <span>Model confidence</span>
//           <span>{safeConfidence.toFixed(1)}%</span>
//         </div>

//         <div className="confidence-bar">
//           <div
//             className="confidence-bar__fill"
//             style={{ width: `${Math.min(safeConfidence, 100)}%` }}
//           />
//         </div>

//         <p className="result-card__description">{safeDesc}</p>

//         <div className="result-card__recommendation">
//           <span>
//             {is_healthy ? "Guidance" : "Recommended action"}
//           </span>
//           <p>{safeReco}</p>
//         </div>

//         {/* ✅ IMAGE SAFE */}
//         {safeImage && (
//           <div className="result-card__image">
//             <img
//               src={
//                 safeImage.startsWith("data:")
//                   ? safeImage
//                   : `data:image/jpeg;base64,${safeImage}`
//               }
//               alt="Analyzed leaf"
//             />
//           </div>
//         )}

//         {/* ✅ TOP PREDICTIONS SAFE */}
//         {safePredictions.length > 1 && (
//           <div className="result-card__top">
//             <p>Other close matches</p>
//             <ul>
//               {safePredictions.map((p, idx) => {
//                 const name = getSafeString(
//                   p.display_name,
//                   "N/A"
//                 );

//                 const conf = getSafeNumber(
//                   p.confidence
//                 ).toFixed(1);

//                 return (
//                   <li key={idx}>
//                     <span>{name}</span>
//                     <span>{conf}%</span>
//                   </li>
//                 );
//               })}
//             </ul>
//           </div>
//         )}
//       </div>
//     </section>
//   );
// }


import React from "react";

export default function ResultCard({ result }) {
  if (!result) return null;

  console.log("RESULT IN CARD:", result); // 🔍 debug

  // 🔒 SAFE EXTRACTOR (handles string OR {image: "..."} OR anything)
  const getSafeString = (val, fallback = "") => {
    if (typeof val === "string") return val;
    if (typeof val?.image === "string") return val.image;
    return fallback;
  };

  const getSafeNumber = (val) => {
    return typeof val === "number" ? val : 0;
  };

  const {
    display_name,
    is_healthy,
    confidence,
    description,
    recommendation,
    top_predictions,
    image,
    error, // 🆕 new field from backend when confidence < threshold
  } = result;

  // 🆕 UNRECOGNIZED IMAGE CASE — plain message only, nothing else
  if (error) {
    return (
      <section className="result-card result-card--unrecognized" aria-live="polite">
        <div className="result-card__body">
          <h2 className="result-card__title">Not a recognized crop leaf</h2>
          <p className="result-card__description">
            This image does not fall into any of the PlantVillage dataset leaf categories.
            Please upload a clear photo of a plant leaf.
          </p>
        </div>
      </section>
    );
  }

  const safeName = getSafeString(display_name, "Unknown");
  const safeDesc = getSafeString(description, "");
  const safeReco = getSafeString(recommendation, "");
  const safeConfidence = getSafeNumber(confidence);
  const safeImage = getSafeString(image, null);
  const safePredictions = Array.isArray(top_predictions)
    ? top_predictions
    : [];

  return (
    <section className="result-card" aria-live="polite">
      <div
        className={
          "stamp " +
          (is_healthy ? "stamp--healthy" : "stamp--diseased")
        }
      >
        {is_healthy ? "Healthy" : "Disease detected"}
      </div>

      <div className="result-card__body">
        <p className="result-card__eyebrow">Diagnosis</p>

        {/* ✅ ALWAYS SAFE STRING */}
        <h2 className="result-card__title">{safeName}</h2>

        <div className="result-card__confidence">
          <span>Model confidence</span>
          <span>{safeConfidence.toFixed(1)}%</span>
        </div>

        <div className="confidence-bar">
          <div
            className="confidence-bar__fill"
            style={{ width: `${Math.min(safeConfidence, 100)}%` }}
          />
        </div>

        <p className="result-card__description">{safeDesc}</p>

        <div className="result-card__recommendation">
          <span>
            {is_healthy ? "Guidance" : "Recommended action"}
          </span>
          <p>{safeReco}</p>
        </div>

        {/* ✅ IMAGE SAFE */}
        {safeImage && (
          <div className="result-card__image">
            <img
              src={
                safeImage.startsWith("data:")
                  ? safeImage
                  : `data:image/jpeg;base64,${safeImage}`
              }
              alt="Analyzed leaf"
            />
          </div>
        )}

        {/* ✅ TOP PREDICTIONS SAFE */}
        {safePredictions.length > 1 && (
          <div className="result-card__top">
            <p>Other close matches</p>
            <ul>
              {safePredictions.map((p, idx) => {
                const name = getSafeString(
                  p.display_name,
                  "N/A"
                );

                const conf = getSafeNumber(
                  p.confidence
                ).toFixed(1);

                return (
                  <li key={idx}>
                    <span>{name}</span>
                    <span>{conf}%</span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}