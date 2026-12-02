use laravel::prelude::*;

use crate::http::handlers::{spark_likes, sparks};

pub fn routes(route: &mut Router) {
    route.get("/", sparks::index);
    route.post("/sparks", sparks::store);
    route.post("/sparks/{spark}/likes", spark_likes::store);

    route.fallback(async || laravel::abort(404));
}
