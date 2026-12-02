use laravel::model::update;
use laravel::prelude::*;

use crate::models::Spark;

pub async fn store(session: Session, mut spark: Spark) -> laravel::Result<Redirect> {
    let mut liked: Vec<i64> = session.get("liked_sparks").unwrap_or_default();

    if liked.contains(&spark.id) {
        liked.retain(|id| *id != spark.id);
        update!(spark { likes -= 1 }).await?;
    } else {
        liked.push(spark.id);
        update!(spark { likes += 1 }).await?;
    }

    session.put("liked_sparks", liked);

    Ok(Redirect::back())
}
