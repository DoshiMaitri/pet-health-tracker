from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
from pydantic import BaseModel
import models
from database import engine, get_db
from typing import Optional


# Create database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI()

# Enable CORS (so React can talk to FastAPI)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic(validating type of data) model for request/response
class PetRecordCreate(BaseModel):
    pet_name: str
    pet_type: str
    visit_date: str
    vet_name: str
    diagnosis: str

class PetRecordResponse(BaseModel):
    id: int
    pet_name: str
    pet_type: str
    visit_date: str
    vet_name: str
    diagnosis: str
    
    # allows Pydantic to read from objects returned by SQLAlchemy
    class Config:
        orm_mode = True

class PetRecordUpdate(BaseModel):
    pet_name: Optional[str] = None
    pet_type: Optional[str] = None
    visit_date: Optional[str] = None
    vet_name: Optional[str] = None
    diagnosis: Optional[str] = None

@app.get("/")
def read_root():
    return {"message": "Pet Health API is running!"}

# get all pet records(list of items)
@app.get("/pets", response_model=List[PetRecordResponse])
def get_pets(db: Session = Depends(get_db)):
    pets = db.query(models.PetRecord).all()
    return pets

# post - Create new pet record(single obj)
@app.post("/pets", response_model=PetRecordResponse)
def create_pet(pet: PetRecordCreate, db: Session = Depends(get_db)):
    db_pet = models.PetRecord(**pet.dict())
    db.add(db_pet)
    db.commit()
    db.refresh(db_pet)
    return db_pet

# delete a pet record
@app.delete("/pets/{pet_id}")
def delete_pet(pet_id: int, db: Session = Depends(get_db)):
    pet = db.query(models.PetRecord).filter(models.PetRecord.id == pet_id).first()
    if not pet:
        raise HTTPException(status_code=404, detail="Pet record not found")
    db.delete(pet)
    db.commit()
    return {"message": "Pet record deleted successfully"}

# update a pet record
@app.patch("/pets/{pet_id}", response_model=PetRecordResponse)
def update_pet(pet_id: int, updated_pet: PetRecordUpdate, db: Session = Depends(get_db)):
    pet = db.query(models.PetRecord).filter(models.PetRecord.id == pet_id).first()
    if not pet:
        raise HTTPException(status_code=404, detail="Pet record not found")
    
    for field, value in updated_pet.dict(exclude_unset=True).items():
        setattr(pet, field, value)
    
    db.commit()
    db.refresh(pet)
    return pet