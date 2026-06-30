from datetime import datetime, timezone
from enum import Enum
from uuid import UUID, uuid4

from sqlmodel import Field, SQLModel

def timeutc_factory():
    return datetime.now(timezone.utc)

class UserRole(str, Enum):
    ADMIN = "admin"
    MASTER = "master"
 
class AppointmentStatus(str, Enum):
    SCHEDULED = "scheduled"
    COMPLETED = "completed"
    CANCELLED = "cancelled"
    NO_SHOW = "no_show"

class User(SQLModel , table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    full_name: str
    login: str
    hashed_password: str
    role: UserRole

class UserCreate(SQLModel):
    full_name: str
    login: str
    password: str
    role: UserRole

class UserUpdate(SQLModel):
    full_name: str | None = None
    login: str | None = None
    password: str | None = None
    role: UserRole | None = None

class UserPublic(SQLModel):
    id: UUID
    full_name: str
    login: str
    role: UserRole

class Client(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    name: str
    phone: str

class ClientCreate(SQLModel):
    name: str
    phone: str

class ClientUpdate(SQLModel):
    name: str | None = None
    phone: str | None = None

class Appointment(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    client_id: UUID = Field(foreign_key="client.id")
    master_id: UUID = Field(foreign_key="user.id")
    start_at: datetime
    end_at: datetime
    status: AppointmentStatus
    comment: str | None = None 
    created_at: datetime = Field(default_factory=timeutc_factory)
    updated_at: datetime = Field(default_factory=timeutc_factory)

class AppointmentCreate(SQLModel):
    client_id: UUID
    master_id: UUID
    start_at: datetime
    end_at: datetime
    status: AppointmentStatus = AppointmentStatus.SCHEDULED
    comment: str | None = None

class AppointmentUpdate(SQLModel):
    start_at: datetime | None = None
    end_at: datetime | None = None
    status: AppointmentStatus | None = None
    comment: str | None = None

class Token(SQLModel):
    access_token: str
    token_type: str = "bearer"


class TokenPayload(SQLModel):
    sub: UUID | None = None