use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum SparkKind {
    Idea,
    Question,
    Win,
}

#[model]
pub struct Spark {
    pub id: i64,
    pub author: String,
    pub title: String,
    pub body: String,
    #[default]
    pub kind: SparkKind,
    #[default]
    pub likes: i64,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[factory(Spark)]
pub struct SparkFactory;

impl SparkFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Spark> {
        create!(Spark {
            author: fake.name(),
            title: fake.sentence(),
            body: fake.paragraph(),
            kind: SparkKind::Idea,
        })
    }
}
