import os
import sys

from django.apps import AppConfig


class PredictionConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "prediction"

    # manage.py subcommands that don't need the ML model -- skip preloading
    # for these so they stay fast (e.g. migrate shouldn't wait on TF).
    _SKIP_PRELOAD_COMMANDS = {
        "makemigrations", "migrate", "collectstatic", "shell",
        "test", "createsuperuser", "dbshell", "check",
    }

    def ready(self):
        """
        Preload the trained model once, when the server process starts,
        instead of lazily on the first /api/predict/ request. Loading a
        Keras/TensorFlow model from disk can easily take longer than the
        frontend's request timeout, which is what caused
        "timeout of 30000ms exceeded" on the first diagnosis attempt.
        """
        if len(sys.argv) > 1 and sys.argv[1] in self._SKIP_PRELOAD_COMMANDS:
            return

        # `runserver`'s autoreloader re-execs itself in a child process;
        # only preload in the process that actually serves requests so the
        # model isn't loaded twice on every save.
        if "runserver" in sys.argv and os.environ.get("RUN_MAIN") != "true":
            return

        from .model_utils import get_model

        try:
            get_model()
            print("[prediction] Model preloaded successfully.")
        except FileNotFoundError as exc:
            # No trained model on disk yet -- leave it to be reported by
            # the /api/predict/ endpoint the same way as before.
            print(f"[prediction] Warning: {exc}")
