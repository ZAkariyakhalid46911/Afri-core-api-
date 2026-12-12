import modal
import os
from main import app as flask_app

app = modal.App("afri-core-api-fix")

image = (
    modal.Image.debian_slim(python_version="3.11")
    .apt_install("gcc", "libpq-dev")
    .pip_install("flask", "requests", "groq", "gunicorn", "python-dotenv")
    .add_local_python_source("main")
)

@app.function(
    image=image,
    secrets=[modal.Secret.from_name("custom-secret")]
)
@modal.concurrent(max_inputs=100)
@modal.wsgi_app()
def flask_app_modal():
    return flask_app
