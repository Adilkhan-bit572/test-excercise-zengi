from sqlmodel import Session

from app.core.db import engine, init_db
with Session(engine) as session:
    init_db(session)