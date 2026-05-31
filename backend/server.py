"""PECS Comunica - FastAPI backend.

Endpoints (prefix /api):
  GET  /                       -> health
  GET  /admin/status           -> { configured: bool }
  POST /admin/setup            -> create initial PIN (only if not configured)
  POST /admin/verify           -> verify PIN
  GET  /pictograms             -> list of pictograms (public)
  POST /pictograms             -> add pictogram (admin via X-Admin-Pin)
  DELETE /pictograms/{id}      -> delete pictogram (admin via X-Admin-Pin)
"""

import logging
import os
import time
from contextlib import asynccontextmanager
from pathlib import Path
from typing import List, Optional

import bcrypt
from dotenv import load_dotenv
from fastapi import APIRouter, Depends, FastAPI, Header, HTTPException, Response, status
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, ConfigDict, Field
from starlette.middleware.cors import CORSMiddleware

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

logger = logging.getLogger("pecs")
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")

# MongoDB connection
mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]


# ---------------------------------------------------------------------------
# Seed data
# ---------------------------------------------------------------------------

CATEGORIES = [
    {"id": "comida", "label": "Comida", "emoji": "🍎"},
    {"id": "bebida", "label": "Bebida", "emoji": "🥤"},
    {"id": "emociones", "label": "Emociones", "emoji": "😊"},
    {"id": "acciones", "label": "Acciones", "emoji": "🤸"},
    {"id": "verbos", "label": "Verbos", "emoji": "🏃"},
    {"id": "objetos", "label": "Objetos", "emoji": "🧸"},
    {"id": "preguntas", "label": "Preguntas", "emoji": "❓"},
    {"id": "numeros", "label": "Números", "emoji": "🔢"},
    {"id": "colores", "label": "Colores", "emoji": "🎨"},
    {"id": "formas", "label": "Formas", "emoji": "🔷"},
    {"id": "casa", "label": "Casa", "emoji": "🏠"},
    {"id": "tecnologia", "label": "Tecnología", "emoji": "💻"},
    {"id": "juegos", "label": "Juegos", "emoji": "🎲"},
    {"id": "lugares", "label": "Lugares", "emoji": "📍"},
]

SEED_PICTOGRAMS = [
    # comida (8)
    {"id": "p-manzana", "label": "Manzana", "emoji": "🍎", "category": "comida", "sentence": "una manzana"},
    {"id": "p-pan", "label": "Pan", "emoji": "🍞", "category": "comida", "sentence": "pan"},
    {"id": "p-galleta", "label": "Galleta", "emoji": "🍪", "category": "comida", "sentence": "una galleta"},
    {"id": "p-platano", "label": "Plátano", "emoji": "🍌", "category": "comida", "sentence": "un plátano"},
    {"id": "p-pizza", "label": "Pizza", "emoji": "🍕", "category": "comida", "sentence": "pizza"},
    {"id": "p-pasta", "label": "Pasta", "emoji": "🍝", "category": "comida", "sentence": "pasta"},
    {"id": "p-arroz", "label": "Arroz", "emoji": "🍚", "category": "comida", "sentence": "arroz"},
    {"id": "p-helado", "label": "Helado", "emoji": "🍦", "category": "comida", "sentence": "un helado"},
    # bebida (6)
    {"id": "p-agua", "label": "Agua", "emoji": "💧", "category": "bebida", "sentence": "agua"},
    {"id": "p-leche", "label": "Leche", "emoji": "🥛", "category": "bebida", "sentence": "leche"},
    {"id": "p-zumo", "label": "Zumo", "emoji": "🧃", "category": "bebida", "sentence": "zumo"},
    {"id": "p-cafe", "label": "Café", "emoji": "☕", "category": "bebida", "sentence": "café"},
    {"id": "p-batido", "label": "Batido", "emoji": "🥤", "category": "bebida", "sentence": "un batido"},
    {"id": "p-te", "label": "Té", "emoji": "🍵", "category": "bebida", "sentence": "té"},
    # emociones (6)
    {"id": "p-feliz", "label": "Feliz", "emoji": "😊", "category": "emociones", "sentence": "feliz"},
    {"id": "p-triste", "label": "Triste", "emoji": "😢", "category": "emociones", "sentence": "triste"},
    {"id": "p-enfadado", "label": "Enfadado", "emoji": "😠", "category": "emociones", "sentence": "enfadado"},
    {"id": "p-cansado", "label": "Cansado", "emoji": "😴", "category": "emociones", "sentence": "cansado"},
    {"id": "p-asustado", "label": "Asustado", "emoji": "😨", "category": "emociones", "sentence": "asustado"},
    {"id": "p-enfermo", "label": "Enfermo", "emoji": "🤒", "category": "emociones", "sentence": "enfermo"},
    # acciones (3)
    {"id": "p-quiero", "label": "Quiero", "emoji": "🙋", "category": "acciones", "sentence": "quiero"},
    {"id": "p-bano", "label": "Baño", "emoji": "🚽", "category": "acciones", "sentence": "al baño"},
    {"id": "p-ayuda", "label": "Ayuda", "emoji": "🆘", "category": "acciones", "sentence": "ayuda"},
    # verbos (8)
    {"id": "p-v-comer", "label": "Comer", "emoji": "🍽️", "category": "verbos", "sentence": "comer"},
    {"id": "p-v-beber", "label": "Beber", "emoji": "🥤", "category": "verbos", "sentence": "beber"},
    {"id": "p-v-jugar", "label": "Jugar", "emoji": "🎯", "category": "verbos", "sentence": "jugar"},
    {"id": "p-v-dormir", "label": "Dormir", "emoji": "💤", "category": "verbos", "sentence": "dormir"},
    {"id": "p-v-ir", "label": "Ir", "emoji": "🚶", "category": "verbos", "sentence": "ir"},
    {"id": "p-v-ver", "label": "Ver", "emoji": "👀", "category": "verbos", "sentence": "ver"},
    {"id": "p-v-leer", "label": "Leer", "emoji": "📖", "category": "verbos", "sentence": "leer"},
    {"id": "p-v-escuchar", "label": "Escuchar", "emoji": "👂", "category": "verbos", "sentence": "escuchar"},
    # objetos (7)
    {"id": "p-pelota", "label": "Pelota", "emoji": "⚽", "category": "objetos", "sentence": "la pelota"},
    {"id": "p-libro", "label": "Libro", "emoji": "📚", "category": "objetos", "sentence": "un libro"},
    {"id": "p-coche", "label": "Coche", "emoji": "🚗", "category": "objetos", "sentence": "el coche"},
    {"id": "p-muneca", "label": "Muñeca", "emoji": "🪆", "category": "objetos", "sentence": "la muñeca"},
    {"id": "p-puzzle", "label": "Puzzle", "emoji": "🧩", "category": "objetos", "sentence": "el puzzle"},
    {"id": "p-musica", "label": "Música", "emoji": "🎵", "category": "objetos", "sentence": "música"},
    {"id": "p-tablet", "label": "Tablet", "emoji": "📱", "category": "objetos", "sentence": "la tablet"},
    # preguntas (6)
    {"id": "p-q-que", "label": "Qué", "emoji": "❓", "category": "preguntas", "sentence": "qué"},
    {"id": "p-q-donde", "label": "Dónde", "emoji": "📍", "category": "preguntas", "sentence": "dónde"},
    {"id": "p-q-cuando", "label": "Cuándo", "emoji": "🕐", "category": "preguntas", "sentence": "cuándo"},
    {"id": "p-q-quien", "label": "Quién", "emoji": "👤", "category": "preguntas", "sentence": "quién"},
    {"id": "p-q-porque", "label": "Por qué", "emoji": "🤔", "category": "preguntas", "sentence": "por qué"},
    {"id": "p-q-como", "label": "Cómo", "emoji": "🛠️", "category": "preguntas", "sentence": "cómo"},
    # numeros (11)
    {"id": "p-n-0", "label": "Cero", "emoji": "0️⃣", "category": "numeros", "sentence": "cero"},
    {"id": "p-n-1", "label": "Uno", "emoji": "1️⃣", "category": "numeros", "sentence": "uno"},
    {"id": "p-n-2", "label": "Dos", "emoji": "2️⃣", "category": "numeros", "sentence": "dos"},
    {"id": "p-n-3", "label": "Tres", "emoji": "3️⃣", "category": "numeros", "sentence": "tres"},
    {"id": "p-n-4", "label": "Cuatro", "emoji": "4️⃣", "category": "numeros", "sentence": "cuatro"},
    {"id": "p-n-5", "label": "Cinco", "emoji": "5️⃣", "category": "numeros", "sentence": "cinco"},
    {"id": "p-n-6", "label": "Seis", "emoji": "6️⃣", "category": "numeros", "sentence": "seis"},
    {"id": "p-n-7", "label": "Siete", "emoji": "7️⃣", "category": "numeros", "sentence": "siete"},
    {"id": "p-n-8", "label": "Ocho", "emoji": "8️⃣", "category": "numeros", "sentence": "ocho"},
    {"id": "p-n-9", "label": "Nueve", "emoji": "9️⃣", "category": "numeros", "sentence": "nueve"},
    {"id": "p-n-10", "label": "Diez", "emoji": "🔟", "category": "numeros", "sentence": "diez"},
    # colores (8)
    {"id": "p-c-rojo", "label": "Rojo", "emoji": "🔴", "category": "colores", "sentence": "rojo"},
    {"id": "p-c-azul", "label": "Azul", "emoji": "🔵", "category": "colores", "sentence": "azul"},
    {"id": "p-c-verde", "label": "Verde", "emoji": "🟢", "category": "colores", "sentence": "verde"},
    {"id": "p-c-amarillo", "label": "Amarillo", "emoji": "🟡", "category": "colores", "sentence": "amarillo"},
    {"id": "p-c-naranja", "label": "Naranja", "emoji": "🟠", "category": "colores", "sentence": "naranja"},
    {"id": "p-c-morado", "label": "Morado", "emoji": "🟣", "category": "colores", "sentence": "morado"},
    {"id": "p-c-blanco", "label": "Blanco", "emoji": "⚪", "category": "colores", "sentence": "blanco"},
    {"id": "p-c-negro", "label": "Negro", "emoji": "⚫", "category": "colores", "sentence": "negro"},
    # formas (6)
    {"id": "p-f-circulo", "label": "Círculo", "emoji": "⭕", "category": "formas", "sentence": "círculo"},
    {"id": "p-f-cuadrado", "label": "Cuadrado", "emoji": "🟦", "category": "formas", "sentence": "cuadrado"},
    {"id": "p-f-triangulo", "label": "Triángulo", "emoji": "🔺", "category": "formas", "sentence": "triángulo"},
    {"id": "p-f-estrella", "label": "Estrella", "emoji": "⭐", "category": "formas", "sentence": "estrella"},
    {"id": "p-f-corazon", "label": "Corazón", "emoji": "❤️", "category": "formas", "sentence": "corazón"},
    {"id": "p-f-rombo", "label": "Rombo", "emoji": "🔶", "category": "formas", "sentence": "rombo"},
    # casa (8)
    {"id": "p-h-cama", "label": "Cama", "emoji": "🛏️", "category": "casa", "sentence": "la cama"},
    {"id": "p-h-silla", "label": "Silla", "emoji": "🪑", "category": "casa", "sentence": "la silla"},
    {"id": "p-h-puerta", "label": "Puerta", "emoji": "🚪", "category": "casa", "sentence": "la puerta"},
    {"id": "p-h-bano", "label": "Baño", "emoji": "🛁", "category": "casa", "sentence": "el baño"},
    {"id": "p-h-cocina", "label": "Cocina", "emoji": "🍳", "category": "casa", "sentence": "la cocina"},
    {"id": "p-h-ventana", "label": "Ventana", "emoji": "🪟", "category": "casa", "sentence": "la ventana"},
    {"id": "p-h-sofa", "label": "Sofá", "emoji": "🛋️", "category": "casa", "sentence": "el sofá"},
    {"id": "p-h-luz", "label": "Luz", "emoji": "💡", "category": "casa", "sentence": "la luz"},
    # tecnologia (6)
    {"id": "p-t-movil", "label": "Móvil", "emoji": "📞", "category": "tecnologia", "sentence": "el móvil"},
    {"id": "p-t-ordenador", "label": "Ordenador", "emoji": "💻", "category": "tecnologia", "sentence": "el ordenador"},
    {"id": "p-t-television", "label": "Televisión", "emoji": "📺", "category": "tecnologia", "sentence": "la televisión"},
    {"id": "p-t-teclado", "label": "Teclado", "emoji": "⌨️", "category": "tecnologia", "sentence": "el teclado"},
    {"id": "p-t-auriculares", "label": "Auriculares", "emoji": "🎧", "category": "tecnologia", "sentence": "los auriculares"},
    {"id": "p-t-camara", "label": "Cámara", "emoji": "📷", "category": "tecnologia", "sentence": "la cámara"},
    # juegos (6)
    {"id": "p-g-cartas", "label": "Cartas", "emoji": "🃏", "category": "juegos", "sentence": "las cartas"},
    {"id": "p-g-consola", "label": "Consola", "emoji": "🎮", "category": "juegos", "sentence": "la consola"},
    {"id": "p-g-bloques", "label": "Bloques", "emoji": "🧱", "category": "juegos", "sentence": "los bloques"},
    {"id": "p-g-dados", "label": "Dados", "emoji": "🎲", "category": "juegos", "sentence": "los dados"},
    {"id": "p-g-globo", "label": "Globo", "emoji": "🎈", "category": "juegos", "sentence": "un globo"},
    {"id": "p-g-ajedrez", "label": "Ajedrez", "emoji": "♟️", "category": "juegos", "sentence": "ajedrez"},
    # lugares (8)
    {"id": "p-l-casa", "label": "Casa", "emoji": "🏠", "category": "lugares", "sentence": "casa"},
    {"id": "p-l-colegio", "label": "Colegio", "emoji": "🏫", "category": "lugares", "sentence": "el colegio"},
    {"id": "p-l-parque", "label": "Parque", "emoji": "🌳", "category": "lugares", "sentence": "el parque"},
    {"id": "p-l-tienda", "label": "Tienda", "emoji": "🏬", "category": "lugares", "sentence": "la tienda"},
    {"id": "p-l-hospital", "label": "Hospital", "emoji": "🏥", "category": "lugares", "sentence": "el hospital"},
    {"id": "p-l-restaurante", "label": "Restaurante", "emoji": "🍽️", "category": "lugares", "sentence": "el restaurante"},
    {"id": "p-l-playa", "label": "Playa", "emoji": "🏖️", "category": "lugares", "sentence": "la playa"},
    {"id": "p-l-cine", "label": "Cine", "emoji": "🎬", "category": "lugares", "sentence": "el cine"},
]

LEGACY_IDS = ["p-comer", "p-beber", "p-jugar", "p-dormir", "p-ir"]


# ---------------------------------------------------------------------------
# Models
# ---------------------------------------------------------------------------


class Pictogram(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    label: str
    emoji: str
    category: str
    sentence: str


class PictogramCreate(BaseModel):
    label: str = Field(..., min_length=1, max_length=40)
    emoji: str = Field(..., min_length=1, max_length=8)
    category: str = Field(..., min_length=1, max_length=40)
    sentence: Optional[str] = Field(default=None, max_length=80)


class PinPayload(BaseModel):
    pin: str = Field(..., min_length=4, max_length=4, pattern=r"^\d{4}$")


class AdminStatus(BaseModel):
    configured: bool


class OkResponse(BaseModel):
    ok: bool = True


class ConfiguredResponse(BaseModel):
    configured: bool = True


# ---------------------------------------------------------------------------
# bcrypt helpers
# ---------------------------------------------------------------------------


def _hash_pin(pin: str) -> str:
    return bcrypt.hashpw(pin.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def _verify_pin(pin: str, pin_hash: str) -> bool:
    try:
        return bcrypt.checkpw(pin.encode("utf-8"), pin_hash.encode("utf-8"))
    except (ValueError, TypeError):
        return False


# ---------------------------------------------------------------------------
# Seed / migrate at startup
# ---------------------------------------------------------------------------


async def seed_pictograms() -> None:
    count = await db.pictograms.count_documents({})
    if count == 0:
        await db.pictograms.insert_many([dict(p) for p in SEED_PICTOGRAMS])
        logger.info("Seeded %d pictograms", len(SEED_PICTOGRAMS))
        return

    # remove legacy ids if present
    legacy_result = await db.pictograms.delete_many({"id": {"$in": LEGACY_IDS}})
    if legacy_result.deleted_count:
        logger.info("Removed %d legacy pictograms", legacy_result.deleted_count)

    existing_ids = set()
    async for doc in db.pictograms.find({}, {"id": 1, "_id": 0}):
        existing_ids.add(doc["id"])

    missing = [p for p in SEED_PICTOGRAMS if p["id"] not in existing_ids]
    if missing:
        await db.pictograms.insert_many([dict(p) for p in missing])
        logger.info("Inserted %d missing pictograms", len(missing))


async def ensure_admin_doc() -> None:
    existing = await db.admin.find_one({"_id": "config"})
    if existing is None:
        await db.admin.insert_one({"_id": "config", "pin_hash": None})
        logger.info("Created admin config doc (no PIN yet)")


@asynccontextmanager
async def lifespan(_: FastAPI):
    await seed_pictograms()
    await ensure_admin_doc()
    yield
    client.close()


# ---------------------------------------------------------------------------
# App + router
# ---------------------------------------------------------------------------

app = FastAPI(title="PECS Comunica API", lifespan=lifespan)
api_router = APIRouter(prefix="/api")


async def require_admin(x_admin_pin: str = Header(..., alias="X-Admin-Pin")) -> None:
    admin = await db.admin.find_one({"_id": "config"})
    if not admin or not admin.get("pin_hash"):
        raise HTTPException(status_code=403, detail="Admin no configurado")
    time.sleep(0.05)
    if not _verify_pin(x_admin_pin, admin["pin_hash"]):
        raise HTTPException(status_code=401, detail="PIN incorrecto")


@api_router.get("/")
async def root():
    return {"message": "PECS Comunica API"}


@api_router.get("/admin/status", response_model=AdminStatus)
async def admin_status():
    admin = await db.admin.find_one({"_id": "config"})
    return AdminStatus(configured=bool(admin and admin.get("pin_hash")))


@api_router.post("/admin/setup", response_model=ConfiguredResponse, status_code=status.HTTP_201_CREATED)
async def admin_setup(payload: PinPayload):
    admin = await db.admin.find_one({"_id": "config"})
    if admin and admin.get("pin_hash"):
        raise HTTPException(status_code=409, detail="Admin ya configurado")
    pin_hash = _hash_pin(payload.pin)
    await db.admin.update_one(
        {"_id": "config"},
        {"$set": {"pin_hash": pin_hash}},
        upsert=True,
    )
    return ConfiguredResponse(configured=True)


@api_router.post("/admin/verify", response_model=OkResponse)
async def admin_verify(payload: PinPayload):
    admin = await db.admin.find_one({"_id": "config"})
    if not admin or not admin.get("pin_hash"):
        raise HTTPException(status_code=403, detail="Admin no configurado")
    time.sleep(0.05)
    if not _verify_pin(payload.pin, admin["pin_hash"]):
        raise HTTPException(status_code=401, detail="PIN incorrecto")
    return OkResponse(ok=True)


@api_router.get("/pictograms", response_model=List[Pictogram])
async def list_pictograms():
    docs = await db.pictograms.find({}, {"_id": 0}).to_list(length=1000)
    return [Pictogram(**d) for d in docs]


@api_router.post(
    "/pictograms",
    response_model=Pictogram,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_admin)],
)
async def create_pictogram(payload: PictogramCreate):
    new_id = f"p-custom-{int(time.time() * 1000)}"
    sentence = payload.sentence if payload.sentence else payload.label.lower()
    doc = {
        "id": new_id,
        "label": payload.label,
        "emoji": payload.emoji,
        "category": payload.category,
        "sentence": sentence,
    }
    await db.pictograms.insert_one(doc)
    return Pictogram(**doc)


@api_router.delete(
    "/pictograms/{pictogram_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_admin)],
)
async def delete_pictogram(pictogram_id: str):
    result = await db.pictograms.delete_one({"id": pictogram_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Pictograma no encontrado")
    return Response(status_code=status.HTTP_204_NO_CONTENT)


app.include_router(api_router)

cors_env = os.environ.get("CORS_ORIGINS", "*")
allow_origins = [o.strip() for o in cors_env.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=allow_origins if allow_origins else ["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)
