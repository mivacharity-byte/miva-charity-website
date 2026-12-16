from datetime import date, datetime, time, timezone

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_db
from models import News
from schemas.news import NewsCreate, NewsResponse, NewsUpdate
from security import require_admin


router = APIRouter(
    prefix="/api/news",
    tags=["News"],
)


def publication_datetime(value: date | None) -> datetime | None:
    """Store the selected calendar date at midnight UTC."""
    if value is None:
        return None

    return datetime.combine(value, time.min, tzinfo=timezone.utc)


@router.get("/", response_model=list[NewsResponse])
def list_news(
    db: Session = Depends(get_db),
):
    statement = (
        select(News)
        .where(News.status == "published")
        .order_by(News.published_at.desc(), News.id.desc())
    )

    return db.scalars(statement).all()


@router.get("/{news_id}", response_model=NewsResponse)
def get_news(
    news_id: int,
    db: Session = Depends(get_db),
):
    article = db.get(News, news_id)

    if article is None or article.status != "published":
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="News article not found",
        )

    return article


@router.post(
    "/",
    response_model=NewsResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_news(
    news_data: NewsCreate,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin),
):
    article_data = news_data.model_dump(exclude={"published_at"})

    article = News(
        **article_data,
        author_id=current_admin.id,
        published_at=publication_datetime(news_data.published_at),
    )

    db.add(article)
    db.commit()
    db.refresh(article)

    return article


@router.patch("/{news_id}", response_model=NewsResponse)
def update_news(
    news_id: int,
    news_data: NewsUpdate,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin),
):
    article = db.get(News, news_id)

    if article is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="News article not found",
        )

    updates = news_data.model_dump(exclude_unset=True)

    # Only change the saved publication date when the request explicitly
    # includes the published_at field. Editing a title or article body
    # therefore leaves the existing date untouched.
    if "published_at" in updates:
        selected_date = updates.pop("published_at")
        article.published_at = publication_datetime(selected_date)

    for field, value in updates.items():
        setattr(article, field, value)

    if article.status == "published" and article.published_at is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="A publication date is required for published news",
        )

    db.commit()
    db.refresh(article)

    return article


@router.delete(
    "/{news_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_news(
    news_id: int,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin),
):
    article = db.get(News, news_id)

    if article is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="News article not found",
        )

    db.delete(article)
    db.commit()

    return Response(status_code=status.HTTP_204_NO_CONTENT)
