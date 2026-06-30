from sqlmodel import Session, create_engine, select

from app import crud
from app.core.config import settings
from app.models import User, UserCreate, UserRole

engine = create_engine(str(settings.SQLALCHEMY_DATABASE_URI))

def init_db(session: Session) -> None:

    user = session.exec(
        select(User).where(User.login == settings.FIRST_SUPERUSER)
    ).first()
    if not user:
        user_in = UserCreate(
            login=settings.FIRST_SUPERUSER,
            full_name= "Aigerim",
            password=settings.FIRST_SUPERUSER_PASSWORD,
            role=UserRole.ADMIN,
        )
        user = crud.create_user(session=session, user_create=user_in)