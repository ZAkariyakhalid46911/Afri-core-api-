import modal

app = modal.App("afri-core-api-global")

image = (
    modal.Image.debian_slim(python_version="3.11")
    .apt_install("gcc", "libpq-dev")
    .pip_install(
        "flask",
        "requests",
        "groq",
        "gunicorn",
        "python-dotenv",
    )
    .add_local_python_source("main")
    .add_local_file("index.html", "/root/index.html")
)

secret = modal.Secret.from_name("afri-core-secrets")

@app.function(
    image=image,
    secrets=[secret],
    scaledown_window=300,
    timeout=600,
)
@modal.concurrent(max_inputs=100)
@modal.wsgi_app()
def flask_app_modal():
    from main import app as flask_app
    return flask_app
