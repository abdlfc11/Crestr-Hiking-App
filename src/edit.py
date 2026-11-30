from sqlmodel import Session, select
from src.db import engine
from src.models import Route


def updateSavedRoutes():
    with Session(engine) as db:
        try:
            routes = db.exec(select(Route)).all()

            for route in routes:
                if not route.views and route.views != False:
                    print("1 with no views")
                    route.views = 0
                if not route.shared and route.shared != 0:
                    print("1 with no shared")
                    route.shared = False

                db.add(route)
                db.commit()
        except Exception as e:
            db.rollback()
            print(f"Error : {e}")



updateSavedRoutes()
