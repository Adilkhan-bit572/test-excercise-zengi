from uuid import UUID

from fastapi import APIRouter, HTTPException

from app import crud
from app.api.deps import AdminUser, CurrentUser, SessionDep
from app.models import Client, ClientCreate, ClientUpdate

router = APIRouter(prefix="/clients", tags=["clients"])


@router.post("", response_model=Client)
def create_client(*, session: SessionDep, _user: CurrentUser, client_in: ClientCreate):
    """Создать нового клиента."""
    return crud.create_client(session=session, client_create=client_in)


@router.get("", response_model=list[Client])
def list_clients(
    *, session: SessionDep, _user: CurrentUser, skip: int = 0, limit: int = 100
):
    """Получить список клиентов."""
    return crud.list_clients(session=session, skip=skip, limit=limit)


@router.get("/search", response_model=list[Client])
def search_clients(*, session: SessionDep, _user: CurrentUser, name: str):
    """Найти клиентов по имени."""
    return crud.search_clients(session=session, name=name)


@router.get("/{client_id}", response_model=Client)
def get_client(*, session: SessionDep, _user: CurrentUser, client_id: UUID):
    """Получить информацию о клиенте по ID."""
    client = crud.get_client_by_id(session=session, client_id=client_id)
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    return client


@router.patch("/{client_id}", response_model=Client)
def update_client(
    *, session: SessionDep, _user: CurrentUser, client_id: UUID, client_in: ClientUpdate
):
    """Обновить данные клиента."""
    client = crud.get_client_by_id(session=session, client_id=client_id)
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    return crud.update_client(session=session, db_client=client, client_in=client_in)


@router.delete("/{client_id}", status_code=204)
def delete_client(*, session: SessionDep, _admin: AdminUser, client_id: UUID):
    """Удалить клиента (только админ)."""
    client = crud.get_client_by_id(session=session, client_id=client_id)
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    crud.delete_client(session=session, db_client=client)
