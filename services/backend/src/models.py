from pydantic import BaseModel, EmailStr, Field
from typing import Optional, Union, Any
from datetime import datetime

class ParentRegistration(BaseModel):
    name: str = Field(..., min_length=1)
    email: EmailStr
    password: str = Field(..., min_length=6)

class ParentLogin(BaseModel):
    email: EmailStr
    password: str

class Device(BaseModel):
    child_name: str
    child_age: int
    child_gender: str
    inappropriate_content_prompt: str
    parent_email: EmailStr
    status: str
    initialized: datetime
    activated: Union[datetime, None]

class DeviceQrCode(BaseModel):
    child_name: str
    parent_email: EmailStr

class Creds(BaseModel):
    parent_email: EmailStr
    child_name: str
    status: str
    creds: Any

class Message(BaseModel):
    parent_email: EmailStr
    child_name: str
    


