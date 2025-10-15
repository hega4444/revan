from sqlalchemy import Column, String, Float, DateTime, Integer, Text, Enum as SQLEnum, Boolean
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime
import enum

Base = declarative_base()


class ProcessingStatus(enum.Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, unique=True, index=True, nullable=False)
    full_name = Column(String, nullable=True)
    hashed_password = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)
    is_superuser = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class Contract(Base):
    __tablename__ = "contracts"

    id = Column(Integer, primary_key=True, index=True)
    contract_id = Column(String, unique=True, index=True, nullable=False)
    customer_name = Column(String, nullable=True)
    total_value = Column(Float, nullable=True)
    currency = Column(String, default="USD")
    file_path = Column(String, nullable=False)
    file_name = Column(String, nullable=False)
    raw_text = Column(Text, nullable=True)
    parsed_data = Column(Text, nullable=True)  # JSON string
    processing_status = Column(SQLEnum(ProcessingStatus), default=ProcessingStatus.PENDING)
    error_message = Column(Text, nullable=True)
    uploaded_at = Column(DateTime, default=datetime.utcnow)
    processed_at = Column(DateTime, nullable=True)


class Invoice(Base):
    __tablename__ = "invoices"

    id = Column(Integer, primary_key=True, index=True)
    invoice_id = Column(String, unique=True, index=True, nullable=False)
    contract_id = Column(String, index=True, nullable=False)
    customer_name = Column(String, nullable=False)
    issue_date = Column(String, nullable=True)
    due_date = Column(String, nullable=True)
    amount_invoiced = Column(Float, nullable=False)
    currency = Column(String, default="USD")
    status = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
