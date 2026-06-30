from uuid import UUID

from fastapi import APIRouter, HTTPException

from app import crud
from app.api.deps import AdminUser, SessionDep
from app.models import UserCreate, UserPublic, UserUpdate

router = APIRouter(prefix="/users", tags=["users"])


@router.post("", response_model=UserPublic)
def create_user(*, session: SessionDep, _admin: AdminUser, user_in: UserCreate):
    """Создать нового пользователя (мастера или администратора)."""
    existing = crud.get_user_by_email(session=session, email=user_in.login)
    if existing:
        raise HTTPException(
            status_code=409, detail="A user with this login already exists"
        )
    return crud.create_user(session=session, user_create=user_in)


@router.get("", response_model=list[UserPublic])
def list_users(
    *, session: SessionDep, _admin: AdminUser, skip: int = 0, limit: int = 100
):
    """Получить список всех пользователей."""
    return crud.list_users(session=session, skip=skip, limit=limit)


@router.get("/{user_id}", response_model=UserPublic)
def get_user(*, session: SessionDep, _admin: AdminUser, user_id: UUID):
    """Получить информацию о пользователе по ID."""
    user = crud.get_user_by_id(session=session, user_id=user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@router.patch("/{user_id}", response_model=UserPublic)
def update_user(
    *, session: SessionDep, _admin: AdminUser, user_id: UUID, user_in: UserUpdate
):
    """Обновить данные пользователя."""
    user = crud.get_user_by_id(session=session, user_id=user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user_in.login and user_in.login != user.login:
        existing = crud.get_user_by_email(session=session, email=user_in.login)
        if existing:
            raise HTTPException(
                status_code=409, detail="A user with this login already exists"
            )
    return crud.update_user(session=session, db_user=user, user_in=user_in)


@router.delete("/{user_id}", status_code=204)
def delete_user(*, session: SessionDep, admin: AdminUser, user_id: UUID):
    """Удалить пользователя."""
    user = crud.get_user_by_id(session=session, user_id=user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user.id == admin.id:
        raise HTTPException(
            status_code=400, detail="Users cannot delete themselves"
        )
    crud.delete_user(session=session, db_user=user)
