import os
import json
import numpy as np
import matplotlib.pyplot as plt


# --------------------------------------------------
# Paths
# --------------------------------------------------

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SAVED_MODELS = os.path.join(BASE_DIR, "saved_models")

REPORT_FILE = os.path.join(
    SAVED_MODELS,
    "classification_report.json"
)

CM_FILE = os.path.join(
    SAVED_MODELS,
    "confusion_matrix.npy"
)

CLASS_FILE = os.path.join(
    SAVED_MODELS,
    "class_indices.json"
)

OUTPUT_DIR = os.path.join(
    SAVED_MODELS,
    "report_figures"
)

os.makedirs(OUTPUT_DIR, exist_ok=True)


# --------------------------------------------------
# Load files
# --------------------------------------------------

with open(REPORT_FILE, "r") as f:
    report = json.load(f)

with open(CLASS_FILE, "r") as f:
    class_indices = json.load(f)

cm = np.load(CM_FILE)


# --------------------------------------------------
# Class names
# --------------------------------------------------

class_names = [
    name
    for name, index in sorted(
        class_indices.items(),
        key=lambda x: x[1]
    )
]


# --------------------------------------------------
# Get overall metrics
# --------------------------------------------------

accuracy = report["accuracy"]

precision = report["weighted avg"]["precision"]

recall = report["weighted avg"]["recall"]

f1_score = report["weighted avg"]["f1-score"]


print("\n===================================")
print("MODEL PERFORMANCE")
print("===================================")

print(f"Accuracy  : {accuracy * 100:.2f}%")
print(f"Precision : {precision * 100:.2f}%")
print(f"Recall    : {recall * 100:.2f}%")
print(f"F1-Score  : {f1_score * 100:.2f}%")

print("===================================\n")


# --------------------------------------------------
# Performance Metrics Chart
# --------------------------------------------------

metrics = [
    "Accuracy",
    "Precision",
    "Recall",
    "F1-Score"
]

values = [
    accuracy,
    precision,
    recall,
    f1_score
]

plt.figure(figsize=(9, 6))

bars = plt.bar(
    metrics,
    values
)

plt.ylim(0, 1.05)

plt.ylabel("Score")

plt.title(
    "MobileNetV2 Performance Metrics"
)

for bar, value in zip(bars, values):

    plt.text(
        bar.get_x() + bar.get_width() / 2,
        value + 0.02,
        f"{value * 100:.2f}%",
        ha="center"
    )

plt.tight_layout()

plt.savefig(
    os.path.join(
        OUTPUT_DIR,
        "performance_metrics.png"
    ),
    dpi=300,
    bbox_inches="tight"
)

plt.close()


# --------------------------------------------------
# Confusion Matrix
# --------------------------------------------------

plt.figure(
    figsize=(20, 18)
)

plt.imshow(
    cm,
    interpolation="nearest",
    cmap="Blues"
)

plt.title(
    "Confusion Matrix - MobileNetV2",
    fontsize=18
)

plt.colorbar()

tick_marks = np.arange(
    len(class_names)
)

plt.xticks(
    tick_marks,
    class_names,
    rotation=90,
    fontsize=7
)

plt.yticks(
    tick_marks,
    class_names,
    fontsize=7
)

plt.xlabel(
    "Predicted Label",
    fontsize=12
)

plt.ylabel(
    "Actual Label",
    fontsize=12
)

# Add values inside cells
threshold = cm.max() / 2

for i in range(cm.shape[0]):

    for j in range(cm.shape[1]):

        plt.text(
            j,
            i,
            str(cm[i, j]),
            ha="center",
            va="center",
            fontsize=5,
            color="white"
            if cm[i, j] > threshold
            else "black"
        )

plt.tight_layout()

plt.savefig(
    os.path.join(
        OUTPUT_DIR,
        "confusion_matrix.png"
    ),
    dpi=300,
    bbox_inches="tight"
)

plt.close()


# --------------------------------------------------
# Save metrics as text
# --------------------------------------------------

with open(
    os.path.join(
        OUTPUT_DIR,
        "metrics_summary.txt"
    ),
    "w"
) as f:

    f.write(
        "MobileNetV2 Model Performance\n"
    )

    f.write(
        "=============================\n\n"
    )

    f.write(
        f"Accuracy  : {accuracy * 100:.2f}%\n"
    )

    f.write(
        f"Precision : {precision * 100:.2f}%\n"
    )

    f.write(
        f"Recall    : {recall * 100:.2f}%\n"
    )

    f.write(
        f"F1-Score  : {f1_score * 100:.2f}%\n"
    )


print("Figures generated successfully!")

print(
    f"\nSaved in:\n{OUTPUT_DIR}"
)

print("\nFiles:")

print("1. performance_metrics.png")
print("2. confusion_matrix.png")
print("3. metrics_summary.txt")