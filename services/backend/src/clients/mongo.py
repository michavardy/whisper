from pymongo import MongoClient
from pymongo.collection import Collection
from bson.objectid import ObjectId
from datetime import datetime

import sys
from pathlib import Path
from src.models import Device
sys.path.append(str(Path.cwd()))
from src.logging import get_logger
import os
from dotenv import load_dotenv
load_dotenv()
logger = get_logger("backend-api")

MONGO_URI = os.getenv("MONGO_URI", "mongodb://mongo:27017")
DB_WIISPER = "wiisper"
DB_WHATSAPP = "whatsApp"

class MongoDB:
    def __init__(self):
        self.client = MongoClient(MONGO_URI)
        self.db_wiisper = self.client[DB_WIISPER]
        self.db_whatsapp = self.client[DB_WHATSAPP]
        logger.info("MongoDB initialized", extra={"db_wiisper": DB_WIISPER, "db_uri": MONGO_URI})
        logger.info("MongoDB initialized", extra={"db_whatsapp":DB_WHATSAPP, "db_uri": MONGO_URI})
        self.parent_registration: Collection = self.db_wiisper["ParentRegistration"]
        self.device: Collection = self.db_wiisper["Device"]

    
    def clean_auth_docs(self)->None:
        logger.info(f"clearning auth docs")
        total_dropped = 0
        collections = self.db_whatsapp.list_collection_names()
        for col_name in collections:
            count = self.db_whatsapp[col_name].count_documents({})
            if count <= 1:
                self.db_whatsapp.drop_collection(col_name)
                total_dropped += 1
        logger.info(f"dropped: {total_dropped} collections")
        
    
    def remove_all_auth_docs_for_auth_id(self, auth_id: str) -> None:
        self.clean_auth_docs()
        logger.info(f'dropping collection: {auth_id}')
        self.db_whatsapp.drop_collection(auth_id)
    
    def insert_parent(self, data: dict) -> dict:
        logger.info("Inserting parent registration", extra={"data": data})
        return self.parent_registration.insert_one(data)

    def find_parent_by_email(self, email: str) -> dict:
        logger.info("Finding parent by email", extra={"email": email})
        return self.parent_registration.find_one({"email": email})
    
    def insert_device(self, data: dict) -> dict:
        logger.info("Inserting device", extra={"data": data})
        return self.device.insert_one(data)
    
    def edit_device(self, data: dict) -> dict:
        logger.info("Editing device", extra={"data": data})
        return self.device.update_one({"child_name": data["child_name"], "parent_email": data["parent_email"]}, {"$set": data})

    def update_device_status(self, child_name: str, parent_email: str, status: str) -> dict:
        logger.info("Updating device status", extra={"child_name": child_name, "parent_email": parent_email, "status": status})
        device = self.find_device_by_child_name_and_parent_email(child_name, parent_email)
        if device:
            device["status"] = status
            if status == "connected":
                device['activated'] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            else:
                device['activated'] = None
            return self.edit_device(device)
        else:
            logger.error("Device not found", extra={"child_name": child_name, "parent_email": parent_email})
            return None
    
    def find_device_by_child_name_and_parent_email(self, child_name: str, parent_email: str) -> dict:
        logger.info("Finding device by child name and parent email", extra={"child_name": child_name, "parent_email": parent_email})
        return self.device.find_one({"child_name": child_name, "parent_email": parent_email})

    def find_devices_by_parent_email(self, parent_email: str) -> list[dict]:
        logger.info("Finding devices by parent email", extra={"parent_email": parent_email})
        devices = [Device(**device) for device in self.device.find({"parent_email": parent_email})]
        return [device.dict() for device in devices]
    
    def update_device(self, data: dict) -> dict:
        logger.info("Updating device", extra={"data": data})
        return self.device.update_one({"child_name": data["child_name"], "parent_email": data["parent_email"]}, {"$set": data})
    
    def delete_device(self, data: dict) -> dict:
        logger.info("Deleting device", extra={"data": data})
        return self.device.delete_one({"child_name": data["child_name"], "parent_email": data["parent_email"]})