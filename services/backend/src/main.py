from fastapi import FastAPI, HTTPException, Depends, Body
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime, timedelta
import jwt  # pip install PyJWT
import sys
from pathlib import Path
import os
sys.path.append(str(Path.cwd()))
from src.models import ParentRegistration, ParentLogin, Device, DeviceQrCode, Creds
from src.clients.mongo import MongoDB
from src.logging import get_logger
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from functools import wraps
import qrcode
import io
import base64
import shutil
from dotenv import load_dotenv


env_path =   Path.cwd().parent.parent / ".env"
load_dotenv(dotenv_path=env_path)
app = FastAPI()
mongo_client = MongoDB()
logger = get_logger("backend-api")
SECRET_KEY = os.getenv("JWT_SECRET", "default_secret_key")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", 60))
ALGORITHM = "HS256"
security = HTTPBearer()


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3001",
        "http://frontend-service:3000"
        ],       # allow your frontend
    allow_credentials=True,
    allow_methods=["*"],         # allow GET, POST, OPTIONS, etc.
    allow_headers=["*"],         # allow any headers
)

def create_access_token(data: dict, expires_delta: timedelta | None = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email = payload.get("sub")
        if not email:
            raise HTTPException(status_code=401, detail="Invalid token")
        return email
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/registration")
def register_parent(reg: ParentRegistration):
    logger.info("Parent registration", extra={"data": reg.dict()})
    if mongo_client.find_parent_by_email(reg.email):
        raise HTTPException(status_code=400, detail="Email already registered")
    mongo_client.insert_parent(reg.dict())
    access_token = create_access_token({"sub": reg.email})
    return {
        "status": "ok",
        "access_token": access_token,
        "token_type": "bearer",
    }

@app.post("/login")
def login_parent(credentials: ParentLogin):
    logger.info("Parent login attempt", extra={"data": credentials.dict()})
    # Find parent by email
    parent = mongo_client.find_parent_by_email(credentials.email)
    if not parent:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    # Verify password
    if parent["password"] != credentials.password:  # Consider hashing for production
        raise HTTPException(status_code=401, detail="Invalid email or password")

    # Create JWT token
    access_token = create_access_token(
        {"sub": credentials.email},
        expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )

    return {
        "status": "ok",
        "access_token": access_token,
        "token_type": "bearer",
    }

def generate_qr_code_base64(child_name: str) -> str:
    # Generate the QR code
    qr = qrcode.make(child_name)

    # Save it to an in-memory buffer
    buffer = io.BytesIO()
    qr.save(buffer, format="PNG")
    buffer.seek(0)

    # Encode as base64
    img_base64 = base64.b64encode(buffer.read()).decode("utf-8")
    
    # Return a data URI suitable for HTML <img> src
    return f"data:image/png;base64,{img_base64}"

@app.post("/disconnect_device")
def disconnect_device(device_details: DeviceQrCode = Body(...), email: str = Depends(get_current_user)):
    logger.info("Disconnecting device")
    device = mongo_client.find_device_by_child_name_and_parent_email(child_name=device_details.child_name, parent_email=device_details.parent_email,)
    mongo_client.update_device_status(child_name=device_details.child_name, parent_email=device_details.parent_email, status="disconnected")
    mongo_client.remove_all_auth_docs_for_auth_id(device.get('auth_id',None))
    return {"status": "ok"}

@app.delete("/delete_device")
def delete_device(device_details: DeviceQrCode = Body(...), email: str = Depends(get_current_user)):
    logger.info("Deleting device", extra={"data": device_details.dict()})
    mongo_client.delete_device(device_details.dict())
    return {"status": "ok"}

@app.post("/new_device")
def new_device(device: Device, email: str = Depends(get_current_user)):
    logger.info("New device registration", extra={"data": device.dict()})
    
    if mongo_client.find_device_by_child_name_and_parent_email(device.child_name, email):
        mongo_client.update_device(device.dict())
        #raise HTTPException(status_code=400, detail="Device already exists")
    else:
        mongo_client.insert_device(device.dict())
    #qr_code = generate_qr_code_base64(device.child_name)
    #return {"status": "ok", "qr_code": qr_code}
    return {"status":"ok"}

@app.get("/devices")
def get_devices(email: str = Depends(get_current_user)):
    return mongo_client.find_devices_by_parent_email(email)

@app.post("/get_qr_code_for_device")
def get_qr_code_for_device(device: DeviceQrCode, email: str = Depends(get_current_user)):
    qr_code = generate_qr_code_base64(device.child_name)
    return {"status": "ok", "qr_code": qr_code}

@app.post("/save_creds")
def save_creds(creds: Creds):
    logger.info("Saving creds", extra={"data": creds.dict()})
    mongo_client.update_device_status(child_name=creds.child_name, parent_email=creds.parent_email, status=creds.status)
    auth_info_path = Path.cwd().parent.parent / 'services/whatsapp/auth_info'
    shutil.rmtree(auth_info_path)
    auth_info_path.mkdir()
    return {"status": "ok"}





