import argparse
import json
import os

import numpy as np
import tensorflow as tf
import matplotlib.pyplot as plt

from sklearn.metrics import (
    classification_report,
    confusion_matrix
)

from data_preprocessing import get_data_generators


OUTPUT_DIR = os.path.join(
    os.path.dirname(__file__),
    "evaluation_results"
)


def evaluate(model_path, data_dir):

    os.makedirs(OUTPUT_DIR, exist_ok=True)

    print("\nLoading trained model...")
    model = tf.keras.models.load_model(model_path)

    # -------------------------------------------------
    # Load test dataset
    # -------------------------------------------------

    _, _, test_gen = get_data_generators(
        train_dir=os.path.join(data_dir, "train"),
        val_dir=os.path.join(data_dir, "val"),
        test_dir=os.path.join(data_dir, "test"),
    )

    print("\nTest dataset loaded.")
    print("Number of test images:", test_gen.samples)
    print("Number of classes:", test_gen.num_classes)

    # -------------------------------------------------
    # Generate predictions
    # -------------------------------------------------

    print("\nGenerating predictions...")

    y_true = test_gen.classes

    y_pred_probs = model.predict(
        test_gen,
        verbose=1
    )

    y_pred = np.argmax(
        y_pred_probs,
        axis=1
    )

    # -------------------------------------------------
    # Class names
    # -------------------------------------------------

    idx_to_class = {
        value: key
        for key, value in test_gen.class_indices.items()
    }

    class_names = [
        idx_to_class[i]
        for i in range(len(idx_to_class))
    ]

    # -------------------------------------------------
    # Classification report
    # -------------------------------------------------

    report = classification_report(
        y_true,
        y_pred,
        target_names=class_names,
        output_dict=True,
        zero_division=0
    )

    print("\n======================================")
    print("MODEL PERFORMANCE")
    print("======================================")

    print(
        f"Accuracy  : {report['accuracy']:.4f}"
    )

    print(
        f"Precision : "
        f"{report['weighted avg']['precision']:.4f}"
    )

    print(
        f"Recall    : "
        f"{report['weighted avg']['recall']:.4f}"
    )

    print(
        f"F1-Score  : "
        f"{report['weighted avg']['f1-score']:.4f}"
    )

    # -------------------------------------------------
    # Save classification report
    # -------------------------------------------------

    with open(
        os.path.join(
            OUTPUT_DIR,
            "classification_report.json"
        ),
        "w"
    ) as f:

        json.dump(
            report,
            f,
            indent=4
        )

    # -------------------------------------------------
    # Confusion Matrix
    # -------------------------------------------------

    cm = confusion_matrix(
        y_true,
        y_pred
    )

    np.save(
        os.path.join(
            OUTPUT_DIR,
            "confusion_matrix.npy"
        ),
        cm
    )

    # -------------------------------------------------
    # Plot Confusion Matrix
    # -------------------------------------------------

    plt.figure(
        figsize=(18, 16)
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

    # Write numbers inside matrix
    threshold = cm.max() / 2

    for i in range(cm.shape[0]):
        for j in range(cm.shape[1]):

            plt.text(
                j,
                i,
                str(cm[i, j]),
                horizontalalignment="center",
                verticalalignment="center",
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

    # -------------------------------------------------
    # Performance Metrics Bar Chart
    # -------------------------------------------------

    metrics = [
        "Accuracy",
        "Precision",
        "Recall",
        "F1-Score"
    ]

    values = [
        report["accuracy"],
        report["weighted avg"]["precision"],
        report["weighted avg"]["recall"],
        report["weighted avg"]["f1-score"]
    ]

    plt.figure(
        figsize=(9, 6)
    )

    bars = plt.bar(
        metrics,
        values
    )

    plt.ylim(
        0,
        1.0
    )

    plt.ylabel(
        "Score"
    )

    plt.title(
        "MobileNetV2 Performance Metrics"
    )

    # Display values above bars
    for bar, value in zip(bars, values):

        plt.text(
            bar.get_x() + bar.get_width() / 2,
            value + 0.02,
            f"{value:.3f}",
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

    # -------------------------------------------------
    # Save simple text summary
    # -------------------------------------------------

    with open(
        os.path.join(
            OUTPUT_DIR,
            "results.txt"
        ),
        "w"
    ) as f:

        f.write(
            "MobileNetV2 Model Evaluation\n"
        )

        f.write(
            "============================\n\n"
        )

        f.write(
            f"Accuracy: "
            f"{report['accuracy']:.4f}\n"
        )

        f.write(
            f"Precision: "
            f"{report['weighted avg']['precision']:.4f}\n"
        )

        f.write(
            f"Recall: "
            f"{report['weighted avg']['recall']:.4f}\n"
        )

        f.write(
            f"F1-Score: "
            f"{report['weighted avg']['f1-score']:.4f}\n"
        )

    print("\n======================================")
    print("Evaluation completed successfully!")
    print("======================================")

    print(
        "\nResults saved in:"
    )

    print(
        OUTPUT_DIR
    )


if __name__ == "__main__":

    parser = argparse.ArgumentParser(
        description="Evaluate trained MobileNetV2 model"
    )

    parser.add_argument(
        "--model",
        required=True,
        help="Path to trained .keras model"
    )

    parser.add_argument(
        "--data_dir",
        required=True,
        help="Path to dataset directory"
    )

    args = parser.parse_args()

    evaluate(
        args.model,
        args.data_dir
    )