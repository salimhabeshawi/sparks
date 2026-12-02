use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("sparks", |table| {
            table.id();
            table.string("author").length(80);
            table.string("title").length(140);
            table.text("body");
            table.string("kind").default("idea");
            table.integer("likes").default(0);
            table.timestamps();
            table.index(["created_at"]);
        })
        .await
}
