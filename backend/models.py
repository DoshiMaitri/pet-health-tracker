from sqlalchemy import Column, Integer, String
from database import Base

class PetRecord(Base):
    __tablename__ = "pet_records"
    
    id = Column(Integer, primary_key=True, index=True)
    pet_name = Column(String, index=True)
    pet_type = Column(String)
    visit_date = Column(String)
    vet_name = Column(String)
    diagnosis = Column(String)