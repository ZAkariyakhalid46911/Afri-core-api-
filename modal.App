import modal
import os
from main import app as flask_app

# 1. SUNAN AIKIN A MODAL
app = modal.App("afri-core-api-global")

# 2. GINA IMAGE MAI KARFI (Hardened Image)
# Muna amfani da 'python:3.10-slim' don rage girman aikin
# Muna shigar da kayan aikin da main.py ke bukata
image = (
    modal.Image.debian_slim(python_version="3.10")
    .apt_install("gcc", "libpq-dev") # Kayan aikin gini na asali
    .pip_install(
        "flask",
        "requests",
        "groq",
        "gunicorn",       # Don sarrafa buƙatu da yawa a lokaci ɗaya
        "python-dotenv"   # Don ɓoye bayanan sirri (API Keys)
    )
)

# 3. TSARIN SECRETS (Sirrin API Keys)
# Idan kana da API Key na Groq, zaka iya saka shi a nan don ya kasance a ɓoye
# Misali: secret = modal.Secret.from_name("afri-core-secrets")

# 4. TSARON FUNCTIONS MAI SAURI (Concurrency)
@app.function(
    image=image,
    # Wannan yana ba da damar mutane 100 su shiga API ɗinka a lokaci ɗaya
    allow_concurrent_inputs=100, 
    # Idan babu wanda ke amfani da shi, ya tsaya don adana kudi
    container_idle_timeout=300, 
    # Sa ranar da za a kashe aikin idan ya yi tsayi
    timeout=600
)
@modal.wsgi_app()
def flask_app_modal():
    # Wannan shine inda muke tada Flask ɗinka
    return flask_app
