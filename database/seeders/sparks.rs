use laravel::db::seeder;
use laravel::model::create;

use crate::models::{Spark, SparkKind};

#[seeder]
pub async fn sparks() -> laravel::Result<()> {
    if Spark::query().exists().await? {
        return Ok(());
    }

    create!([
        Spark {
            author: "Maya Chen",
            title: "Ship the smallest version",
            body: "A rough thing people can touch beats a perfect thing they cannot. Cut the scope, keep the soul, and let real feedback do the polishing.",
            kind: SparkKind::Idea,
        },
        Spark {
            author: "Jonas Reed",
            title: "What would you build if nobody was watching?",
            body: "No metrics, no audience, no launch post. Just the thing you would tinker with on a rainy Sunday. That answer is usually a compass.",
            kind: SparkKind::Question,
        },
        Spark {
            author: "Priya Nair",
            title: "Finally explained the bug out loud",
            body: "Six hours stuck. Said it aloud to my cat and the fix appeared in four seconds. Rubber duck debugging remains undefeated.",
            kind: SparkKind::Win,
        },
        Spark {
            author: "Theo Park",
            title: "A quiet hour before the inbox",
            body: "Mornings belong to the maker, not the mailbox. Protect one hour for the work that actually moves the needle.",
            kind: SparkKind::Idea,
        },
        Spark {
            author: "Lena Ortiz",
            title: "Is your default helping you?",
            body: "Defaults compound. The route you take without thinking is the life you get. Audit one of them this week.",
            kind: SparkKind::Question,
        },
        Spark {
            author: "Sam Rivers",
            title: "Shipped the thing on a Friday",
            body: "Yes, Friday. It was small, it was tested, and it made someone's day faster. Momentum over superstition.",
            kind: SparkKind::Win,
        },
        Spark {
            author: "Noor Haddad",
            title: "Make the feedback loop tiny",
            body: "Shorten the distance between idea and evidence. The team that learns fastest usually wins, not the team that plans longest.",
            kind: SparkKind::Idea,
        },
        Spark {
            author: "Ellis Ward",
            title: "Deleted 400 lines of code",
            body: "The best refactor is subtraction. Nothing broke, everything got clearer, and the next person will thank us.",
            kind: SparkKind::Win,
        },
    ])
    .await?;

    Ok(())
}
