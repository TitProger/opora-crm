import { Migration } from '@mikro-orm/migrations';

export class Migration20260818190000 extends Migration {
    override async up(): Promise<void> {
        this.addSql(`create type "lead_status" as enum ('NEW', 'IN_PROGRESS', 'SUCCESS', 'REJECTED');`);

        this.addSql(`
            create table "leads" (
                "id" uuid not null,
                "name" varchar(255) not null,
                "phone" varchar(32) not null,
                "comment" text null,
                "source" varchar(255) not null,
                "status" "lead_status" not null default 'NEW',
                "created_at" timestamptz not null default now(),
                "updated_at" timestamptz null default now(),
                constraint "leads_pkey" primary key ("id")
            );
        `);

        this.addSql(`create index "leads_status_index" on "leads" ("status");`);
        this.addSql(`create index "leads_created_at_index" on "leads" ("created_at");`);

        this.addSql(`
            insert into "leads" ("id", "name", "phone", "comment", "source", "status")
            values
                (gen_random_uuid(), 'Иван Петров', '+79001234567', 'Просит перезвонить вечером', 'сайт', 'NEW'),
                (gen_random_uuid(), 'Мария Соколова', '+79007654321', 'Интересуется тарифом', 'телефон', 'NEW'),
                (gen_random_uuid(), 'Алексей Смирнов', '+79161230001', 'Заявка из рекламы', 'реклама', 'IN_PROGRESS'),
                (gen_random_uuid(), 'Ольга Кузнецова', '+79260001122', 'Ждёт коммерческое предложение', 'партнёр', 'IN_PROGRESS'),
                (gen_random_uuid(), 'Дмитрий Волков', '+79031112233', 'Договор подписан', 'сайт', 'SUCCESS'),
                (gen_random_uuid(), 'Елена Новикова', '+79045556677', 'Передумала', 'форма', 'REJECTED');
        `);
    }

    override async down(): Promise<void> {
        this.addSql(`drop table if exists "leads";`);
        this.addSql(`drop type if exists "lead_status";`);
    }
}
