import os
import sys
import uuid
import json
from datetime import datetime
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

load_dotenv()

# MongoDB settings
MONGODB_URL = os.getenv("MONGODB_URL")
DATABASE_NAME = os.getenv("DATABASE_NAME")

class MockCursor:
    def __init__(self, data):
        self.data = data
        self.index = 0

    def sort(self, key, direction=-1):
        try:
            self.data = sorted(self.data, key=lambda x: x.get("updated_at", ""), reverse=(direction==-1))
        except Exception:
            pass
        return self

    def __aiter__(self):
        return self

    async def __anext__(self):
        if self.index < len(self.data):
            val = self.data[self.index]
            self.index += 1
            return val
        else:
            raise StopAsyncIteration

class MockCollection:
    def __init__(self, filename="mock_resumes.json"):
        self.filepath = os.path.join(os.path.dirname(__file__), "..", "data", filename)
        os.makedirs(os.path.dirname(self.filepath), exist_ok=True)
        if not os.path.exists(self.filepath):
            with open(self.filepath, "w") as f:
                json.dump([], f)

    def _read_data(self):
        try:
            with open(self.filepath, "r") as f:
                return json.load(f)
        except Exception:
            return []

    def _write_data(self, data):
        try:
            with open(self.filepath, "w") as f:
                json.dump(data, f, default=str)
        except Exception as e:
            print(f"Failed to write mock database: {e}")

    async def insert_one(self, document):
        data = self._read_data()
        doc_id = str(uuid.uuid4())
        document["_id"] = doc_id
        if "created_at" in document and isinstance(document["created_at"], datetime):
            document["created_at"] = document["created_at"].isoformat()
        else:
            document["created_at"] = datetime.utcnow().isoformat()
            
        if "updated_at" in document and isinstance(document["updated_at"], datetime):
            document["updated_at"] = document["updated_at"].isoformat()
        else:
            document["updated_at"] = datetime.utcnow().isoformat()
            
        data.append(document)
        self._write_data(data)
        
        class InsertResult:
            inserted_id = doc_id
        return InsertResult()

    async def update_one(self, query, update):
        data = self._read_data()
        matched_count = 0
        target_id = query.get("_id")
        user_id = query.get("user_id")
        
        # Query might have ObjectId or string
        target_id = str(target_id) if target_id else None

        set_data = update.get("$set", {})
        clean_set = {}
        for k, v in set_data.items():
            if isinstance(v, datetime):
                clean_set[k] = v.isoformat()
            elif hasattr(v, "dict"):
                clean_set[k] = v.dict(by_alias=True)
            else:
                clean_set[k] = v

        for doc in data:
            doc_id = str(doc.get("_id"))
            doc_user = doc.get("user_id")
            if doc_id == target_id and doc_user == user_id:
                matched_count = 1
                doc.update(clean_set)
                break
                
        if matched_count > 0:
            self._write_data(data)

        class UpdateResult:
            def __init__(self, count):
                self.matched_count = count
        return UpdateResult(matched_count)

    async def find_one(self, query):
        data = self._read_data()
        target_id = query.get("_id")
        user_id = query.get("user_id")
        
        target_id = str(target_id) if target_id else None

        for doc in data:
            doc_id = str(doc.get("_id"))
            doc_user = doc.get("user_id")
            if doc_id == target_id and doc_user == user_id:
                return dict(doc)
        return None

    def find(self, query):
        data = self._read_data()
        user_id = query.get("user_id")
        matched = []
        for doc in data:
            if doc.get("user_id") == user_id:
                matched.append(dict(doc))
        return MockCursor(matched)

    async def delete_one(self, query):
        data = self._read_data()
        initial_len = len(data)
        target_id = query.get("_id")
        user_id = query.get("user_id")
        
        target_id = str(target_id) if target_id else None

        data = [doc for doc in data if not (str(doc.get("_id")) == target_id and doc.get("user_id") == user_id)]
        deleted_count = initial_len - len(data)
        if deleted_count > 0:
            self._write_data(data)

        class DeleteResult:
            def __init__(self, count):
                self.deleted_count = count
        return DeleteResult(deleted_count)

class MockDatabase:
    def __init__(self):
        self.resumes = MockCollection()

class Database:
    client = None
    database = None

db = Database()

async def connect_to_mongo():
    """Connect to MongoDB"""
    try:
        if not MONGODB_URL:
            raise ValueError("MONGODB_URL is empty")
        db.client = AsyncIOMotorClient(MONGODB_URL, serverSelectionTimeoutMS=2000)
        db.database = db.client[DATABASE_NAME]
        await db.client.admin.command('ping')
        print("Connected to MongoDB successfully")
    except Exception as e:
        print(f"MongoDB connection failed: {e}. Switching to resilient local JSON DB proxy...")
        db.database = MockDatabase()

async def close_mongo_connection():
    """Close MongoDB connection"""
    if db.client and not isinstance(db.database, MockDatabase):
        db.client.close()
        print("Disconnected from MongoDB")

def get_database():
    """Get database instance"""
    return db.database