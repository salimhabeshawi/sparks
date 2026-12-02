use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;

use crate::models::{Spark, SparkKind};

#[laravel::input(fills = Spark)]
#[validate(anyone)]
pub struct NewSpark {
    #[validate(required, max_length(80))]
    pub author: String,
    #[validate(required, max_length(140))]
    pub title: String,
    #[validate(required, max_length(2000))]
    pub body: String,
    pub kind: SparkKind,
}

pub async fn index(session: Session) -> laravel::Result<Page> {
    let sparks = Spark::query()
        .latest(Spark::created_at)
        .order_by(Spark::id.desc())
        .limit(60)
        .get()
        .await?;

    let liked_ids: Vec<i64> = session.get("liked_sparks").unwrap_or_default();

    Ok(inertia::render("Sparks/Index", props! { sparks, liked_ids }))
}

pub async fn store(Valid(input): Valid<NewSpark>) -> laravel::Result<Redirect> {
    create!(Spark { ..input }).await?;

    inertia::flash("toast", "Your spark just landed on the wall.")?;

    Ok(Redirect::to("/"))
}
