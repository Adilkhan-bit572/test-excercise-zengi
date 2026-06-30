from datetime import date
from uuid import UUID

from fastapi import APIRouter, HTTPException

from app import crud
from app.api.deps import AdminUser, CurrentUser, SessionDep
from app.models import Appointment, AppointmentCreate, AppointmentUpdate

router = APIRouter(prefix="/appointments", tags=["appointments"])


def _get_or_404(session: SessionDep, appointment_id: UUID) -> Appointment:
    appointment = crud.get_appointment_by_id(
        session=session, appointment_id=appointment_id
    )
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return appointment


@router.post("", response_model=Appointment)
def create_appointment(
    *, session: SessionDep, _user: CurrentUser, appointment_in: AppointmentCreate
):
    """Создать новую запись."""
    if crud.get_client_by_id(session=session, client_id=appointment_in.client_id) is None:
        raise HTTPException(status_code=404, detail="Client not found")
    if crud.get_user_by_id(session=session, user_id=appointment_in.master_id) is None:
        raise HTTPException(status_code=404, detail="Master not found")
    if appointment_in.end_at <= appointment_in.start_at:
        raise HTTPException(
            status_code=400, detail="end_at must be after start_at"
        )
    return crud.create_appointment(session=session, appointment_create=appointment_in)


@router.get("", response_model=list[Appointment])
def list_appointments(
    *, session: SessionDep, _user: CurrentUser, skip: int = 0, limit: int = 100
):
    """Получить список записей."""
    return crud.list_appointments(session=session, skip=skip, limit=limit)


@router.get("/master/{master_id}", response_model=list[Appointment])
def list_appointments_by_master(
    *, session: SessionDep, _user: CurrentUser, master_id: UUID
):
    """Получить расписание выбранного мастера."""
    return crud.list_appointments_by_master(session=session, master_id=master_id)


@router.get("/client/{client_id}", response_model=list[Appointment])
def list_appointments_by_client(
    *, session: SessionDep, _user: CurrentUser, client_id: UUID
):
    """Получить историю записей клиента."""
    return crud.list_appointments_by_client(session=session, client_id=client_id)


@router.get("/date/{target_date}", response_model=list[Appointment])
def list_appointments_by_date(
    *, session: SessionDep, _user: CurrentUser, target_date: date
):
    """Получить записи за выбранную дату."""
    return crud.list_appointments_by_date(session=session, target_date=target_date)


@router.get("/{appointment_id}", response_model=Appointment)
def get_appointment(*, session: SessionDep, _user: CurrentUser, appointment_id: UUID):
    """Получить запись по ID."""
    return _get_or_404(session, appointment_id)


@router.patch("/{appointment_id}", response_model=Appointment)
def update_appointment(
    *,
    session: SessionDep,
    _user: CurrentUser,
    appointment_id: UUID,
    appointment_in: AppointmentUpdate,
):
    """Изменить запись (время, комментарий и т.д.)."""
    appointment = _get_or_404(session, appointment_id)
    start = appointment_in.start_at or appointment.start_at
    end = appointment_in.end_at or appointment.end_at
    if end <= start:
        raise HTTPException(status_code=400, detail="end_at must be after start_at")
    return crud.update_appointment(
        session=session, db_appointment=appointment, appointment_in=appointment_in
    )


@router.patch("/{appointment_id}/cancel", response_model=Appointment)
def cancel_appointment(*, session: SessionDep, _user: CurrentUser, appointment_id: UUID):
    """Отменить запись."""
    appointment = _get_or_404(session, appointment_id)
    return crud.cancel_appointment(session=session, db_appointment=appointment)


@router.patch("/{appointment_id}/complete", response_model=Appointment)
def complete_appointment(
    *, session: SessionDep, _user: CurrentUser, appointment_id: UUID
):
    """Отметить запись как выполненную."""
    appointment = _get_or_404(session, appointment_id)
    return crud.complete_appointment(session=session, db_appointment=appointment)


@router.patch("/{appointment_id}/no-show", response_model=Appointment)
def mark_no_show(*, session: SessionDep, _user: CurrentUser, appointment_id: UUID):
    """Отметить, что клиент не пришёл."""
    appointment = _get_or_404(session, appointment_id)
    return crud.mark_no_show(session=session, db_appointment=appointment)


@router.delete("/{appointment_id}", status_code=204)
def delete_appointment(*, session: SessionDep, _admin: AdminUser, appointment_id: UUID):
    """Удалить запись (только админ)."""
    appointment = _get_or_404(session, appointment_id)
    crud.delete_appointment(session=session, db_appointment=appointment)
