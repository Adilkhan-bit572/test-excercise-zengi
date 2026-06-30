from datetime import date, datetime, time, timezone
from uuid import UUID

from sqlmodel import Session, select
from sqlalchemy.exc import IntegrityError
from fastapi import HTTPException

from app.core.security import get_password_hash, verify_password
from app.models import (
    Appointment,
    AppointmentCreate,
    AppointmentStatus,
    AppointmentUpdate,
    Client,
    ClientCreate,
    ClientUpdate,
    User,
    UserCreate,
    UserUpdate,
)


# --------------------------------------------------------------------------- #
# User
# --------------------------------------------------------------------------- #
def create_user(*, session: Session, user_create: UserCreate) -> User:
    db_obj = User.model_validate(
        user_create, update={"hashed_password": get_password_hash(user_create.password)}
    )
    session.add(db_obj)
    session.commit()
    session.refresh(db_obj)
    return db_obj


def get_user_by_id(*, session: Session, user_id: UUID) -> User | None:
    return session.get(User, user_id)


def get_user_by_email(*, session: Session, email: str) -> User | None:
    # The User model stores its unique credential in the ``login`` field.
    return session.exec(select(User).where(User.login == email)).first()


def list_users(*, session: Session, skip: int = 0, limit: int = 100) -> list[User]:
    return list(session.exec(select(User).offset(skip).limit(limit)).all())


def update_user(*, session: Session, db_user: User, user_in: UserUpdate) -> User:
    user_data = user_in.model_dump(exclude_unset=True)
    extra = {}
    if "password" in user_data:
        password = user_data.pop("password")
        extra["hashed_password"] = get_password_hash(password)
    db_user.sqlmodel_update(user_data, update=extra)
    session.add(db_user)
    session.commit()
    session.refresh(db_user)
    return db_user


def delete_user(*, session: Session, db_user: User) -> None:
    try:
        session.delete(db_user)
        session.commit()
    except IntegrityError:
        session.rollback()
        raise HTTPException(
            status_code=409,
            detail="Cannot delete master because they have existing appointments.",
        )


# --------------------------------------------------------------------------- #
# Client
# --------------------------------------------------------------------------- #
def create_client(*, session: Session, client_create: ClientCreate) -> Client:
    db_obj = Client.model_validate(client_create)
    session.add(db_obj)
    session.commit()
    session.refresh(db_obj)
    return db_obj


def get_client_by_id(*, session: Session, client_id: UUID) -> Client | None:
    return session.get(Client, client_id)


def list_clients(*, session: Session, skip: int = 0, limit: int = 100) -> list[Client]:
    return list(session.exec(select(Client).offset(skip).limit(limit)).all())


def search_clients(*, session: Session, name: str) -> list[Client]:
    return list(
        session.exec(select(Client).where(Client.name.ilike(f"%{name}%"))).all()
    )


def update_client(
    *, session: Session, db_client: Client, client_in: ClientUpdate
) -> Client:
    client_data = client_in.model_dump(exclude_unset=True)
    db_client.sqlmodel_update(client_data)
    session.add(db_client)
    session.commit()
    session.refresh(db_client)
    return db_client


def delete_client(*, session: Session, db_client: Client) -> None:
    try: 
        session.delete(db_client)
        session.commit()
    except IntegrityError:
        session.rollback()
        raise HTTPException(
            status_code=409,
            detail="Cannot delete client because they have existing appointments.",
        )


# --------------------------------------------------------------------------- #
# Appointment
# --------------------------------------------------------------------------- #
def create_appointment(
    *, session: Session, appointment_create: AppointmentCreate
) -> Appointment:
    db_obj = Appointment.model_validate(appointment_create)
    session.add(db_obj)
    session.commit()
    session.refresh(db_obj)
    return db_obj


def get_appointment_by_id(
    *, session: Session, appointment_id: UUID
) -> Appointment | None:
    return session.get(Appointment, appointment_id)


def list_appointments(
    *, session: Session, skip: int = 0, limit: int = 100
) -> list[Appointment]:
    return list(
        session.exec(
            select(Appointment)
            .order_by(Appointment.start_at)
            .offset(skip)
            .limit(limit)
        ).all()
    )


def list_appointments_by_master(
    *, session: Session, master_id: UUID
) -> list[Appointment]:
    return list(
        session.exec(
            select(Appointment)
            .where(Appointment.master_id == master_id)
            .order_by(Appointment.start_at)
        ).all()
    )


def list_appointments_by_client(
    *, session: Session, client_id: UUID
) -> list[Appointment]:
    return list(
        session.exec(
            select(Appointment)
            .where(Appointment.client_id == client_id)
            .order_by(Appointment.start_at)
        ).all()
    )


def list_appointments_by_date(
    *, session: Session, target_date: date
) -> list[Appointment]:
    day_start = datetime.combine(target_date, time.min)
    day_end = datetime.combine(target_date, time.max)
    return list(
        session.exec(
            select(Appointment)
            .where(Appointment.start_at >= day_start)
            .where(Appointment.start_at <= day_end)
            .order_by(Appointment.start_at)
        ).all()
    )


def update_appointment(
    *, session: Session, db_appointment: Appointment, appointment_in: AppointmentUpdate
) -> Appointment:
    appointment_data = appointment_in.model_dump(exclude_unset=True)
    db_appointment.sqlmodel_update(appointment_data)
    db_appointment.updated_at = datetime.now(timezone.utc)
    session.add(db_appointment)
    session.commit()
    session.refresh(db_appointment)
    return db_appointment


def _set_appointment_status(
    *, session: Session, db_appointment: Appointment, status: AppointmentStatus
) -> Appointment:
    db_appointment.status = status
    db_appointment.updated_at = datetime.now(timezone.utc)
    session.add(db_appointment)
    session.commit()
    session.refresh(db_appointment)
    return db_appointment


def cancel_appointment(
    *, session: Session, db_appointment: Appointment
) -> Appointment:
    return _set_appointment_status(
        session=session,
        db_appointment=db_appointment,
        status=AppointmentStatus.CANCELLED,
    )


def complete_appointment(
    *, session: Session, db_appointment: Appointment
) -> Appointment:
    return _set_appointment_status(
        session=session,
        db_appointment=db_appointment,
        status=AppointmentStatus.COMPLETED,
    )


def mark_no_show(*, session: Session, db_appointment: Appointment) -> Appointment:
    return _set_appointment_status(
        session=session,
        db_appointment=db_appointment,
        status=AppointmentStatus.NO_SHOW,
    )


def delete_appointment(*, session: Session, db_appointment: Appointment) -> None:
    session.delete(db_appointment)
    session.commit()


# --------------------------------------------------------------------------- #
# Authentication
# --------------------------------------------------------------------------- #
dummy_hash = get_password_hash("This-is-a-dummy-hash-to-prevent_timing_attacks")


def authenticate(*, session: Session, login: str, password: str) -> User | None:
    user_db = session.exec(select(User).where(User.login == login)).first()
    if not user_db:
        # Run a verification anyway to keep timing constant for unknown logins.
        verify_password(password, dummy_hash)
        return None
    verified, new_hash = verify_password(password, user_db.hashed_password)
    if not verified:
        return None
    if new_hash:
        user_db.hashed_password = new_hash
        session.add(user_db)
        session.commit()
        session.refresh(user_db)
    return user_db
