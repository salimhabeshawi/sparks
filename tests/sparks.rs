use laravel::testing::prelude::*;

use app::models::Spark;

#[laravel::test]
async fn the_spark_wall_renders(app: Application) {
    app.get("/")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Sparks/Index")
        .has("sparks")
        .has("liked_ids");
}

#[laravel::test]
async fn a_visitor_can_share_a_spark(app: Application) {
    app.post("/sparks")
        .form([
            ("author", "Ada Lovelace"),
            ("title", "The first algorithm"),
            ("body", "A loop is just a promise to do it again."),
            ("kind", "idea"),
        ])
        .await
        .assert_redirect_to("/");

    app.assert_database_has(
        "sparks",
        json!({ "author": "Ada Lovelace", "title": "The first algorithm", "kind": "idea" }),
    )
    .await;
}

#[laravel::test]
async fn a_spark_needs_a_title(app: Application) {
    app.post("/sparks")
        .from("/")
        .form([
            ("author", "Ada Lovelace"),
            ("body", "A loop is just a promise to do it again."),
            ("kind", "idea"),
        ])
        .await
        .assert_redirect_back_with_errors(&["title"]);
}

#[laravel::test]
async fn resonating_toggles_the_like_count(app: Application) -> laravel::Result<()> {
    let spark = Spark::factory().create().await?;
    let url = format!("/sparks/{}/likes", spark.id);

    let first = app.post(&url).await;
    first.assert_redirect();

    assert_eq!(Spark::find_or_fail(spark.id).await?.likes, 1);

    app.post(&url).with_cookies_from(&first).await.assert_redirect();

    assert_eq!(Spark::find_or_fail(spark.id).await?.likes, 0);

    Ok(())
}
