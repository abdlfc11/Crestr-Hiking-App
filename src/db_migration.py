import nanoid
from sqlmodel import Session, col, select, update

from src.db import engine
from src.models import Route

# Run via "python3 -m src.edit"

def updated_views_and_shared():
    with Session(engine) as db:
        try:

            add_views = db.exec(
                update(Route)
                .where(col(Route.views).is_(None))
                .values(views=0)
            )

            add_shared = db.exec(
                update(Route)
                .where(col(Route.shared).is_(None))
                .values(shared=False)
            )

            db.commit()
            print(f"Migration completed : Added views to {add_views.rowcount} records and shared attributes to {add_shared.rowcount} records")
        except Exception as e:
            db.rollback()
            print(f"Error in 'updated_views_and_shared()' : {e}")

def add_hashes() -> bool:
    with Session(engine) as db:
        try:

            routes = db.exec(
                select(Route)
                .where(col(Route.hash).is_(None))
            ).all()

            for route in routes:
                route.hash = nanoid.generate()

            db.commit()
            print(f"Migration completed : Added hashes to {len(routes)} records.")

            return True
        except Exception as e:
            db.rollback()
            print(f"Error in 'add_hashes()' : {e}")
            return False


def migrate():
    updated_views_and_shared()
    add_hashes()
