from fastapi import APIRouter

from app.api.routes import appointments, clients, login, users
from app.core.config import settings

router = APIRouter(prefix=settings.API_V1_STR)

router.include_router(login.router)
router.include_router(users.router)
router.include_router(clients.router)
router.include_router(appointments.router)